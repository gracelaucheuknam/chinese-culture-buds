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
import styles from './LanternGame.module.css';

const LANTERN_SHAPE = {
  round: assets.midautumn.lantern.shapeRound,
  rabbit: assets.midautumn.lantern.shapeRabbit,
  star: assets.midautumn.lantern.shapeStar,
} as const;

const LANTERN_STICKER = {
  rabbit: assets.midautumn.lantern.stickerRabbit,
  mooncake: assets.midautumn.lantern.stickerMooncake,
  pomelo: assets.midautumn.lantern.stickerPomelo,
  star: assets.midautumn.lantern.stickerStar,
  moon: assets.midautumn.lantern.stickerMoon,
  osmanthus: assets.midautumn.lantern.stickerOsmanthus,
} as const;

type ShapeId = keyof typeof LANTERN_SHAPE;
type StickerId = keyof typeof LANTERN_STICKER;
type Step = 'shape' | 'decorate' | 'lit';

const SHAPES: Array<{ id: ShapeId; label: string }> = [
  { id: 'round', label: '⭕ 圓形' },
  { id: 'rabbit', label: '🐰 白兔' },
  { id: 'star', label: '⭐ 星星' },
];

const STICKERS: Array<{ id: StickerId; label: string }> = [
  { id: 'rabbit', label: '玉兔' },
  { id: 'mooncake', label: '月餅' },
  { id: 'pomelo', label: '柚子' },
  { id: 'star', label: '星星' },
  { id: 'moon', label: '月亮' },
  { id: 'osmanthus', label: '桂花' },
];

const MIN_STICKERS = 1;
const MAX_STICKERS = 12;

type Placed = { key: number; id: StickerId; x: number; y: number };
type Drag = { id: StickerId; key: number | null; px: number; py: number };

type Props = { onComplete: () => void };

/**
 * 我的閃亮燈籠: pick a lantern, drag decorations anywhere onto it, then light it up.
 * 胖胖 stands big on the left and reads each instruction (tap him to hear it again).
 */
export function LanternGame({ onComplete }: Props) {
  const [step, setStep] = useState<Step>('shape');
  const [shape, setShape] = useState<ShapeId | null>(null);
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [lightHintPlayed, setLightHintPlayed] = useState(false);
  const lanternRef = useRef<HTMLDivElement>(null);
  const nextKey = useRef(1);

  const instruction =
    step === 'shape' ? 'ma_lantern_shape' : step === 'decorate' ? 'ma_lantern_intro' : 'ma_lantern_done';

  useEffect(() => {
    void playLine(instruction);
  }, [instruction]);

  useEffect(() => {
    if (step === 'decorate' && placed.length >= MIN_STICKERS && !lightHintPlayed) {
      setLightHintPlayed(true);
      void playLine('ma_lantern_light');
    }
  }, [placed.length, step, lightHintPlayed]);

  useIdleHint({
    enabled: step !== 'lit' && !drag,
    onIdle: () => void playLine(instruction),
  });

  /* ---- dragging (from the palette, or moving a placed decoration) ---- */

  const startDrag = (e: RPointerEvent<HTMLElement>, id: StickerId, key: number | null) => {
    if (step !== 'decorate') return;
    if (key === null && placed.length >= MAX_STICKERS) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    playSfx('tap');
    setDrag({ id, key, px: e.clientX, py: e.clientY });
  };

  const moveDrag = (e: RPointerEvent<HTMLElement>) => {
    if (!drag) return;
    setDrag({ ...drag, px: e.clientX, py: e.clientY });
  };

  const endDrag = (e: RPointerEvent<HTMLElement>) => {
    if (!drag) return;
    const box = lanternRef.current?.getBoundingClientRect();
    const x = box ? ((e.clientX - box.left) / box.width) * 100 : -1;
    const y = box ? ((e.clientY - box.top) / box.height) * 100 : -1;
    // generous "on the lantern" area for small hands
    const onLantern = x > 6 && x < 94 && y > 10 && y < 92;
    if (onLantern) {
      playSfx('snap');
      if (drag.key === null) {
        setPlaced((p) => [...p, { key: nextKey.current++, id: drag.id, x, y }]);
      } else {
        setPlaced((p) => p.map((s) => (s.key === drag.key ? { ...s, x, y } : s)));
      }
    } else if (drag.key !== null) {
      // dragged off the lantern: take it away
      setPlaced((p) => p.filter((s) => s.key !== drag.key));
    }
    setDrag(null);
  };

  const lightUp = () => {
    playSfx('cheer');
    setStep('lit');
  };

  const isLit = step === 'lit';

  return (
    <div className={[styles.page, isLit ? styles.night : ''].join(' ')}>
      <SceneBackground src={isLit ? assets.midautumn.story.bgMoon : assets.midautumn.story.bgCourtyard} wash={isLit ? 0.15 : 0.35} />
      <TopBar backTo="theme" themeId="midautumn" />
      <Subtitle />
      <Confetti active={isLit} />
      <SideGuide id="puff" pose={isLit ? 'cheer' : drag ? 'idle' : 'talk'} onClick={() => void playLine(instruction)} />

      <div className={styles.main}>
        <h1 className={styles.title}>
          {step === 'shape' ? '揀一個燈籠' : step === 'decorate' ? '將裝飾拖落燈籠度' : '好光好靚呀！'}
        </h1>

        {step === 'shape' && (
          <div className={styles.shapes}>
            {SHAPES.map((s) => (
              <motion.button
                key={s.id}
                type="button"
                className={styles.shapeCard}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  playSfx('tap');
                  setShape(s.id);
                  setStep('decorate');
                }}
              >
                <img src={LANTERN_SHAPE[s.id]} alt="" draggable={false} decoding="async" />
                <span>{s.label}</span>
              </motion.button>
            ))}
          </div>
        )}

        {step !== 'shape' && shape && (
          <div className={styles.workArea}>
            <div ref={lanternRef} className={[styles.lanternWrap, isLit ? styles.lit : ''].join(' ')}>
              <img className={styles.lantern} src={LANTERN_SHAPE[shape]} alt="" draggable={false} />
              {placed.map((s) => (
                <motion.img
                  key={s.key}
                  src={LANTERN_STICKER[s.id]}
                  alt=""
                  draggable={false}
                  className={styles.placed}
                  style={{
                    left: `${s.x}%`,
                    top: `${s.y}%`,
                    x: '-50%',
                    y: '-50%',
                    opacity: drag?.key === s.key ? 0.25 : 1,
                  }}
                  initial={{ scale: 0.4 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 16 }}
                  onPointerDown={(e) => startDrag(e, s.id, s.key)}
                  onPointerMove={moveDrag}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                />
              ))}
            </div>

            {step === 'decorate' && (
              <div className={styles.side}>
              <div className={styles.palette} aria-label="裝飾">
                {STICKERS.map((s) => (
                  <div
                    key={s.id}
                    className={styles.stickerBtn}
                    onPointerDown={(e) => startDrag(e, s.id, null)}
                    onPointerMove={moveDrag}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                    role="button"
                    aria-label={s.label}
                  >
                    <img src={LANTERN_STICKER[s.id]} alt="" draggable={false} />
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
              <AnimatePresence>
                {placed.length >= MIN_STICKERS && (
                  <motion.div key="light" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                    <BigButton onClick={lightUp}>💡 點亮燈籠</BigButton>
                  </motion.div>
                )}
              </AnimatePresence>
              </div>
            )}
          </div>
        )}

        <div className={[styles.actions, isLit ? '' : styles.actionsEmpty].join(' ')}>
          <AnimatePresence>
            {isLit && (
              <motion.div key="done" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                <BigButton onClick={onComplete}>完成 ✔</BigButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {drag && (
        <img
          className={styles.dragGhost}
          src={LANTERN_STICKER[drag.id]}
          alt=""
          style={{ left: drag.px, top: drag.py }}
          draggable={false}
        />
      )}
    </div>
  );
}
