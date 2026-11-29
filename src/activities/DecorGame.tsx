import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { BigButton } from '../components/BigButton';
import { Confetti } from '../components/Confetti';
import { SceneBackground } from '../components/SceneBackground';
import { SideGuide } from '../components/SideGuide';
import { Subtitle } from '../components/Subtitle';
import { TopBar } from '../components/TopBar';
import { assets } from '../content/assets';
import { playLine, playSfx } from '../engine/audio';
import { useIdleHint } from '../engine/useIdleHint';
import styles from './DecorGame.module.css';

type Kind = 'faichun' | 'lantern' | 'firecracker';

const KINDS: Record<Kind, { img: string; label: string; size: number; fact: string }> = {
  faichun: { img: assets.newyear.props.faiChun, label: '揮春', size: 14, fact: 'ny_decor_fact_faichun' },
  lantern: { img: assets.newyear.props.lanternRed, label: '🏮 燈籠', size: 18, fact: 'ny_decor_fact_lantern' },
  firecracker: { img: assets.newyear.props.firecracker, label: '🧨 炮仗', size: 16, fact: 'ny_decor_fact_firecracker' },
};

/** Where each decoration belongs on the door picture (x%, y% of the picture). */
const SLOTS: Array<{ id: string; kind: Kind; x: number; y: number }> = [
  { id: 'fc1', kind: 'faichun', x: 45, y: 48 },
  { id: 'fc2', kind: 'faichun', x: 55.5, y: 48 },
  { id: 'lt0', kind: 'lantern', x: 50, y: 13 },
  { id: 'lt1', kind: 'lantern', x: 21, y: 38 },
  { id: 'lt2', kind: 'lantern', x: 79, y: 38 },
  { id: 'fk1', kind: 'firecracker', x: 31, y: 56 },
  { id: 'fk2', kind: 'firecracker', x: 69, y: 56 },
];

const DOOR = `${import.meta.env.BASE_URL}assets/newyear/story/door_decor.webp`;

type Drag = { kind: Kind; px: number; py: number };
type Props = { onComplete: () => void };

/**
 * 貼揮春: decorate the front door for New Year. Each decoration has its own places
 * (揮春 on the door, 燈籠 up high, 炮仗 beside the door); faint outlines show where.
 */
export function DecorGame({ onComplete }: Props) {
  const [filled, setFilled] = useState<Record<string, true>>({});
  const [drag, setDrag] = useState<Drag | null>(null);
  const [told, setTold] = useState<Partial<Record<Kind, true>>>({});
  const [wrongSlot, setWrongSlot] = useState<string | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const done = SLOTS.every((s) => filled[s.id]);

  useEffect(() => {
    void playLine('ny_decor_intro');
  }, []);

  useEffect(() => {
    if (!done) return;
    playSfx('cheer');
    void playLine('ny_decor_done');
  }, [done]);

  useIdleHint({ enabled: !done && !drag, onIdle: () => void playLine('ny_decor_intro') });

  const left = (k: Kind) => SLOTS.filter((s) => s.kind === k && !filled[s.id]).length;

  const start = (e: RPointerEvent<HTMLElement>, kind: Kind) => {
    if (done || left(kind) === 0) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    playSfx('tap');
    setDrag({ kind, px: e.clientX, py: e.clientY });
  };
  const move = (e: RPointerEvent<HTMLElement>) => drag && setDrag({ ...drag, px: e.clientX, py: e.clientY });
  const end = (e: RPointerEvent<HTMLElement>) => {
    if (!drag) return;
    const box = frameRef.current?.getBoundingClientRect();
    setDrag(null);
    if (!box) return;
    const x = ((e.clientX - box.left) / box.width) * 100;
    const y = ((e.clientY - box.top) / box.height) * 100;
    // nearest empty slot within reach (y scaled to the 4:3 picture)
    let best: (typeof SLOTS)[number] | null = null;
    let bestD = Infinity;
    for (const s of SLOTS) {
      if (filled[s.id]) continue;
      const d = Math.hypot(x - s.x, (y - s.y) * 0.75);
      if (d < bestD) {
        best = s;
        bestD = d;
      }
    }
    if (!best || bestD > 13) return;
    if (best.kind !== drag.kind) {
      playSfx('tap');
      setWrongSlot(best.id);
      void playLine(`ny_decor_wrong_${drag.kind}`);
      window.setTimeout(() => setWrongSlot(null), 700);
      return;
    }
    playSfx('snap');
    setFilled((f) => ({ ...f, [best!.id]: true }));
    if (!told[drag.kind]) {
      setTold((t) => ({ ...t, [drag.kind]: true }));
      void playLine(KINDS[drag.kind].fact);
    }
  };

  return (
    <div className={styles.page}>
      <SceneBackground src={assets.newyear.story.bgHome} wash={0.55} />
      <TopBar backTo="theme" themeId="newyear" />
      <Subtitle />
      <Confetti active={done} />
      <SideGuide id="caicai" pose={done ? 'cheer' : 'talk'} onClick={() => void playLine('ny_decor_intro')} />

      <div className={styles.main}>
        <h1 className={styles.title}>{done ? '新年快樂！🎉' : '貼揮春，裝飾門口'}</h1>
        <div className={styles.work}>
          <div ref={frameRef} className={styles.frame}>
            <img className={styles.door} src={DOOR} alt="" draggable={false} />
            {SLOTS.map((s) => {
              const k = KINDS[s.kind];
              return (
                <div
                  key={s.id}
                  className={styles.slot}
                  style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${k.size}%` }}
                >
                  {filled[s.id] ? (
                    <motion.img
                      src={k.img}
                      alt=""
                      draggable={false}
                      className={styles.placed}
                      initial={{ scale: 0.3, rotate: -10 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 14 }}
                    />
                  ) : (
                    <img
                      src={k.img}
                      alt=""
                      draggable={false}
                      className={[
                        styles.ghost,
                        drag?.kind === s.kind ? styles.ghostActive : '',
                        wrongSlot === s.id ? styles.ghostWrong : '',
                      ].join(' ')}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {!done && (
            <div className={styles.tray}>
              {(Object.keys(KINDS) as Kind[]).map((kind) => {
                const n = left(kind);
                return (
                  <div
                    key={kind}
                    role="button"
                    aria-label={KINDS[kind].label}
                    className={[styles.item, n === 0 ? styles.itemDone : ''].join(' ')}
                    onPointerDown={(e) => start(e, kind)}
                    onPointerMove={move}
                    onPointerUp={end}
                    onPointerCancel={end}
                  >
                    <img src={KINDS[kind].img} alt="" draggable={false} />
                    <span>{n === 0 ? '✓' : `${KINDS[kind].label}`}</span>
                    {n > 0 && <b className={styles.count}>×{n}</b>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div className={styles.actions}>
          <AnimatePresence>
            {done && (
              <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                <BigButton onClick={onComplete}>完成 ✔</BigButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {drag && (
        <img
          className={styles.dragGhost}
          src={KINDS[drag.kind].img}
          alt=""
          style={{ left: drag.px, top: drag.py }}
          draggable={false}
        />
      )}
    </div>
  );
}
