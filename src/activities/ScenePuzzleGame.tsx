import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { BigButton } from '../components/BigButton';
import { Confetti } from '../components/Confetti';
import { SideGuide } from '../components/SideGuide';
import { Subtitle } from '../components/Subtitle';
import { TopBar } from '../components/TopBar';
import type { FestivalGuideId } from '../content/assets';
import { scenes, type Scene, type SceneThemeId } from '../content/scenes';
import { playLine, playSfx } from '../engine/audio';
import { useProgress } from '../engine/progress';
import { useDrag } from '../engine/useDrag';
import { useIdleHint } from '../engine/useIdleHint';
import styles from './ScenePuzzleGame.module.css';

export type ScenePuzzleConfig = {
  themeId: SceneThemeId;
  guide: FestivalGuideId;
};

/** Two easy, two middle, two harder puzzles — the child picks freely. */
const LEVELS: { rows: number; cols: number; label: string }[] = [
  { rows: 2, cols: 2, label: '4 格' },
  { rows: 2, cols: 2, label: '4 格' },
  { rows: 2, cols: 3, label: '6 格' },
  { rows: 2, cols: 3, label: '6 格' },
  { rows: 3, cols: 3, label: '9 格' },
  { rows: 3, cols: 3, label: '9 格' },
];

const TOP = 120;
const BOTTOM = 170; // subtitle panel + breathing room
const GAP = 18;

type Props = {
  activityId: string;
  config: ScenePuzzleConfig;
  onComplete: () => void;
};

/**
 * 場景拼圖: pictures from the festival film, 4 to 9 pieces, kept 16:9 (never squashed).
 * After each picture a 「搵一搵」 question about the scene teaches one custom.
 */
export function ScenePuzzleGame({ activityId, config, onComplete }: Props) {
  const { state, dispatch } = useProgress();
  const list = scenes[config.themeId];
  const [active, setActive] = useState<number | null>(null);
  const [round, setRound] = useState(0);
  const doneKey = (i: number) => `${activityId}_${i + 1}`;
  const doneCount = list.filter((_, i) => state.completed[doneKey(i)]).length;

  useEffect(() => {
    if (active === null) void playLine('scene_pick');
  }, [active]);

  const finishScene = (i: number) => {
    dispatch({ type: 'COMPLETE_ACTIVITY', activityId: doneKey(i) });
    // the activity itself counts as done once any picture is finished
    if (!state.completed[activityId]) dispatch({ type: 'COMPLETE_ACTIVITY', activityId });
    setActive(null);
  };

  if (active !== null) {
    return (
      <PuzzleRound
        key={`${active}-${round}`}
        themeId={config.themeId}
        guide={config.guide}
        scene={list[active]}
        index={active}
        level={LEVELS[active]}
        onReset={() => setRound((r) => r + 1)}
        onBack={() => setActive(null)}
        onFinished={() => finishScene(active)}
      />
    );
  }

  return (
    <div className={styles.page}>
      <TopBar backTo="theme" themeId={config.themeId} />
      <Subtitle />
      <SideGuide id={config.guide} pose="talk" onClick={() => void playLine('scene_pick')} />
      <div className={styles.pickHeader}>
        <h1 className={styles.title}>場景拼圖（{doneCount}/{list.length}）</h1>
      </div>
      <div className={styles.pickGrid}>
        {list.map((scene, i) => {
          const done = Boolean(state.completed[doneKey(i)]);
          return (
            <motion.button
              key={scene.img}
              type="button"
              className={styles.thumb}
              aria-label={`${scene.label.yue}，${LEVELS[i].label}`}
              onClick={() => {
                playSfx('tap');
                setActive(i);
              }}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.08 * i, type: 'spring', stiffness: 240, damping: 18 }}
            >
              <img src={scene.img} alt="" draggable={false} decoding="async" />
              <span className={[styles.badge, styles[`lv${LEVELS[i].rows * LEVELS[i].cols}`]].join(' ')}>
                {LEVELS[i].label}
              </span>
              {done && <span className={styles.tick}>✓</span>}
            </motion.button>
          );
        })}
      </div>
      {doneCount > 0 && (
        <div className={styles.actions}>
          <BigButton variant="secondary" onClick={onComplete}>
            完成 ✓
          </BigButton>
        </div>
      )}
    </div>
  );
}

type RoundProps = {
  themeId: SceneThemeId;
  guide: FestivalGuideId;
  scene: Scene;
  index: number;
  level: { rows: number; cols: number; label: string };
  onReset: () => void;
  onBack: () => void;
  onFinished: () => void;
};

function shuffle<T>(arr: T[]): T[] {
  const next = [...arr];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function PuzzleRound({ themeId, guide, scene, level, onReset, onBack, onFinished }: RoundProps) {
  const { rows, cols } = level;
  const [phase, setPhase] = useState<'puzzle' | 'find' | 'found'>('puzzle');
  const [snapped, setSnapped] = useState(0);
  const [misses, setMisses] = useState(0);
  const [tapMark, setTapMark] = useState<{ x: number; y: number; ok: boolean } | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  /* Geometry: frame in the middle, pieces waiting in a tray on each side. */
  const geo = useMemo(() => {
    const sideW = Math.min(window.innerWidth * 0.26, 340);
    const availW = Math.min(window.innerWidth - sideW - 24, 1400);
    const availH = Math.max(300, window.innerHeight - TOP - BOTTOM);
    const F = Math.floor(Math.min((availW - 2 * GAP) / (1 + 2 / cols), (availH * 16) / 9));
    const FH = Math.round((F * 9) / 16);
    const pw = F / cols;
    const ph = FH / rows;
    const boardW = F + 2 * (pw + GAP);
    return { F, FH, pw, ph, boardW, boardH: availH, fx: pw + GAP, fy: (availH - FH) / 2 };
  }, [rows, cols]);

  const ids = useMemo(() => {
    const out: string[] = [];
    for (let r = 0; r < rows; r += 1) for (let c = 0; c < cols; c += 1) out.push(`${r}-${c}`);
    return out;
  }, [rows, cols]);

  const initial = useMemo(() => {
    const order = shuffle(ids);
    const leftCount = Math.ceil(order.length / 2);
    const pos: Record<string, { x: number; y: number }> = {};
    const place = (col: string[], x: number) => {
      const k = col.length;
      const step = k > 1 ? Math.min(geo.ph + 10, (geo.boardH - geo.ph) / (k - 1)) : 0;
      const start = (geo.boardH - (geo.ph + step * (k - 1))) / 2;
      col.forEach((id, i) => {
        pos[id] = { x, y: start + i * step };
      });
    };
    place(order.slice(0, leftCount), 0);
    place(order.slice(leftCount), geo.boardW - geo.pw);
    return pos;
  }, [ids, geo]);

  const targets = useMemo(
    () =>
      ids.map((id) => {
        const [r, c] = id.split('-').map(Number);
        return {
          id,
          center: { x: geo.fx + c * geo.pw + geo.pw / 2, y: geo.fy + r * geo.ph + geo.ph / 2 },
          width: Math.max(geo.pw, 150),
        };
      }),
    [ids, geo],
  );

  const onSnap = useCallback(() => {
    playSfx('snap');
    setSnapped((n) => n + 1);
  }, []);
  const onMiss = useCallback(() => void playLine('scene_retry'), []);

  const { bindDrag } = useDrag({
    initial,
    targets,
    itemSize: { width: geo.pw, height: geo.ph },
    matchTarget: (a, b) => a === b,
    onSnap,
    onMiss,
  });

  useEffect(() => {
    void playLine('scene_puzzle_intro');
  }, []);

  useEffect(() => {
    if (phase !== 'puzzle' || snapped < ids.length) return;
    playSfx('cheer');
    void playLine('scene_done');
    later(() => {
      setPhase('find');
      void playLine(scene.findLine);
    }, 1800);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapped, ids.length, phase]);

  useIdleHint({
    enabled: phase !== 'found',
    onIdle: () => void playLine(phase === 'find' ? scene.findLine : 'scene_puzzle_intro'),
  });

  const onFindTap = (e: MouseEvent<HTMLDivElement>) => {
    if (phase !== 'find') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    // spots are measured in % of width; convert y to the same scale (16:9)
    const hit = scene.spots.some(([sx, sy, r]) => Math.hypot(x - sx, ((y - sy) * 9) / 16) <= r + 3);
    setTapMark({ x, y, ok: hit });
    if (hit) {
      playSfx('success');
      setPhase('found');
      void playLine(scene.factLine);
    } else {
      playSfx('tap');
      setMisses((m) => m + 1);
      void playLine('scene_find_retry');
      later(() => setTapMark(null), 700);
    }
  };

  const showWhole = phase !== 'puzzle';

  return (
    <div className={styles.page}>
      <TopBar backTo="theme" themeId={themeId} />
      <Subtitle />
      <Confetti active={phase === 'found'} />
      <SideGuide
        id={guide}
        pose={phase === 'found' ? 'cheer' : 'talk'}
        onClick={() => void playLine(phase === 'puzzle' ? 'scene_puzzle_intro' : phase === 'find' ? scene.findLine : scene.factLine)}
      />
      <div className={styles.playHeader}>
        <h1 className={styles.title}>
          {showWhole ? '搵一搵' : `${scene.label.yue}（${level.label}）`}
        </h1>
        <div className={styles.headActions}>
          <AnimatePresence mode="wait">
            {phase === 'found' ? (
              <motion.div key="next" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <BigButton onClick={onFinished}>揀下一幅</BigButton>
              </motion.div>
            ) : phase === 'puzzle' ? (
              <motion.div key="reset" className={styles.row}>
                <BigButton variant="ghost" onClick={onBack}>
                  換一幅
                </BigButton>
                <BigButton variant="ghost" onClick={onReset}>
                  重新拼
                </BigButton>
              </motion.div>
            ) : (
              <motion.div key="listen">
                <BigButton variant="secondary" onClick={() => void playLine(scene.findLine)}>
                  再聽一次
                </BigButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className={`${styles.board} drag-surface`} style={{ width: geo.boardW, height: geo.boardH }}>
        <div
          className={[styles.frame, showWhole ? styles.frameWhole : ''].join(' ')}
          style={{ left: geo.fx, top: geo.fy, width: geo.F, height: geo.FH }}
          onClick={onFindTap}
        >
          <img className={showWhole ? styles.whole : styles.ghost} src={scene.img} alt="" draggable={false} />
          {!showWhole &&
            ids.map((id) => {
              const [r, c] = id.split('-').map(Number);
              return (
                <div
                  key={`slot-${id}`}
                  className={styles.slot}
                  style={{ left: c * geo.pw, top: r * geo.ph, width: geo.pw, height: geo.ph }}
                />
              );
            })}
          {/* after two misses, gently glow where to look */}
          {phase === 'find' && misses >= 2 &&
            scene.spots.map(([sx, sy, r], i) => (
              <span
                key={i}
                className={styles.hint}
                style={{ left: `${sx}%`, top: `${sy}%`, width: `${r * 2}%`, aspectRatio: '1' }}
              />
            ))}
          {phase === 'found' &&
            scene.spots.map(([sx, sy, r], i) => (
              <motion.span
                key={i}
                className={styles.ring}
                style={{ left: `${sx}%`, top: `${sy}%`, width: `${r * 2}%`, aspectRatio: '1', x: '-50%', y: '-50%' }}
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: [1, 1.12, 1], opacity: 1 }}
                transition={{ duration: 0.8, repeat: 2 }}
              />
            ))}
          {tapMark && !tapMark.ok && (
            <span className={styles.miss} style={{ left: `${tapMark.x}%`, top: `${tapMark.y}%` }} />
          )}
        </div>

        {!showWhole &&
          ids.map((id) => {
            const [r, c] = id.split('-').map(Number);
            const bind = bindDrag(id);
            return (
              <div
                key={id}
                className={styles.piece}
                {...bind}
                style={{
                  ...bind.style,
                  backgroundImage: `url("${scene.img}")`,
                  backgroundSize: `${geo.F}px ${geo.FH}px`,
                  backgroundPosition: `${-c * geo.pw}px ${-r * geo.ph}px`,
                }}
              />
            );
          })}
      </div>

    </div>
  );
}
