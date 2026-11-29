import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { BigButton } from '../components/BigButton';
import { Confetti } from '../components/Confetti';
import { SceneBackground } from '../components/SceneBackground';
import { SideGuide } from '../components/SideGuide';
import { Subtitle } from '../components/Subtitle';
import { TopBar } from '../components/TopBar';
import { assets } from '../content/assets';
import { playLine, playSfx } from '../engine/audio';
import { useIdleHint } from '../engine/useIdleHint';
import styles from './ZongziGame.module.css';

type Filling = 'yolk' | 'redbean' | 'mungbean';
type Item = 'leaf' | 'rice' | Filling;
/** One picture per step — the newest step replaces the one before it. */
type Step = 'empty' | 'leaf' | 'rice' | 'filled' | 'tied' | 'steam' | 'done';

const z = assets.dragonboat.zongzi;
const base = `${import.meta.env.BASE_URL}assets/dragonboat/zongzi/`;
const COOKED: Record<Filling, string> = {
  yolk: `${base}zongzi_cooked_yolk.webp`,
  redbean: `${base}zongzi_cooked_redbean.webp`,
  mungbean: `${base}zongzi_cooked_mungbean.webp`,
};
const TOPPING: Record<Filling, string> = {
  yolk: z.fillingYolk,
  redbean: `${base}pile_redbean.webp`,
  mungbean: `${base}pile_mungbean.webp`,
};

const RACK: Array<{ id: Item; img: string; label: string }> = [
  { id: 'leaf', img: z.leaf, label: '🍃 竹葉' },
  { id: 'rice', img: z.rice, label: '🍚 糯米' },
  { id: 'yolk', img: z.fillingYolk, label: '🥚 蛋黃' },
  { id: 'redbean', img: z.fillingRedbean, label: '🔴 紅豆' },
  { id: 'mungbean', img: z.fillingMungbean, label: '🟢 綠豆' },
];

const isFilling = (i: Item): i is Filling => i === 'yolk' || i === 'redbean' || i === 'mungbean';

type Props = { onComplete: () => void };

/**
 * 包糭子小廚師: leaf → rice → one filling → tie → steam.
 * 咚咚 stands big on the left and says each step (tap him to hear it again).
 */
export function ZongziGame({ onComplete }: Props) {
  const [step, setStep] = useState<Step>('empty');
  const [filling, setFilling] = useState<Filling | null>(null);
  const [pose, setPose] = useState<'talk' | 'tilt' | 'cheer'>('talk');
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const instruction =
    step === 'empty'
      ? 'db_zongzi_intro'
      : step === 'leaf'
        ? 'db_zongzi_hint_rice'
        : step === 'rice'
          ? 'db_zongzi_hint_filling'
          : step === 'filled'
            ? 'db_zongzi_tie'
            : step === 'done'
              ? 'db_zongzi_done'
              : null;

  useEffect(() => {
    if (instruction) void playLine(instruction);
  }, [instruction]);

  useIdleHint({
    enabled: step === 'empty' || step === 'leaf' || step === 'rice' || step === 'filled',
    onIdle: () => instruction && void playLine(instruction),
  });

  const expected: Item | 'filling' | 'string' | null =
    step === 'empty' ? 'leaf' : step === 'leaf' ? 'rice' : step === 'rice' ? 'filling' : step === 'filled' ? 'string' : null;

  const add = (item: Item) => {
    const ok =
      (item === 'leaf' && step === 'empty') ||
      (item === 'rice' && step === 'leaf') ||
      (isFilling(item) && step === 'rice');
    if (!ok) {
      playSfx('tap');
      setPose('tilt');
      if (instruction) void playLine(instruction);
      later(() => setPose('talk'), 900);
      return;
    }
    playSfx('snap');
    if (item === 'leaf') setStep('leaf');
    else if (item === 'rice') setStep('rice');
    else {
      setFilling(item);
      setStep('filled');
    }
  };

  const tie = () => {
    if (step !== 'filled') return;
    playSfx('success');
    setStep('tied');
    later(() => setStep('steam'), 1300);
    later(() => {
      setStep('done');
      setPose('cheer');
      playSfx('cheer');
    }, 4600);
  };

  const reset = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setFilling(null);
    setPose('talk');
    setStep('empty');
  };

  const making = step === 'empty' || step === 'leaf' || step === 'rice' || step === 'filled';

  return (
    <div className={styles.page}>
      <SceneBackground src={assets.dragonboat.story.bgVillage} wash={0.45} />
      <TopBar backTo="theme" themeId="dragonboat" />
      <Subtitle />
      <Confetti active={step === 'done'} />
      <SideGuide id="dongdong" pose={pose} onClick={() => instruction && void playLine(instruction)} />

      <div className={styles.main}>
        <h1 className={styles.title}>
          {step === 'steam' ? '蒸緊…♨️' : step === 'done' ? '粽蒸好啦！' : '包糭子小廚師'}
        </h1>

        <div className={styles.work}>
          <div className={styles.station}>
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                className={styles.stationInner}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {making && <img className={styles.bowl} src={z.bowl} alt="" draggable={false} />}
                {step === 'leaf' && <img className={styles.onBowl} src={z.leaf} alt="" draggable={false} />}
                {(step === 'rice' || step === 'filled') && (
                  <img className={styles.onBowl} src={z.stepRice} alt="" draggable={false} />
                )}
                {step === 'filled' && filling && (
                  <img
                    className={[styles.topping, filling === 'yolk' ? styles.toppingYolk : ''].join(' ')}
                    src={TOPPING[filling]}
                    alt=""
                    draggable={false}
                  />
                )}
                {step === 'tied' && <img className={styles.big} src={z.zongziDone} alt="" draggable={false} />}
                {step === 'steam' && (
                  <div className={styles.steamWrap}>
                    <img className={styles.big} src={z.steamer} alt="" draggable={false} />
                    <div className={styles.smoke} aria-hidden>
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                )}
                {step === 'done' && filling && (
                  <img className={styles.big} src={COOKED[filling]} alt="" draggable={false} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {making && (
            <div className={styles.rack}>
              {RACK.map((r) => {
                const glow = expected === r.id || (expected === 'filling' && isFilling(r.id));
                return (
                  <motion.button
                    key={r.id}
                    type="button"
                    className={[styles.item, glow ? styles.glow : ''].join(' ')}
                    onClick={() => add(r.id)}
                    whileTap={{ scale: 0.94 }}
                  >
                    <img src={r.img} alt="" draggable={false} />
                    <span>{r.label}</span>
                  </motion.button>
                );
              })}
              <motion.button
                type="button"
                className={[styles.item, expected === 'string' ? styles.glow : '', step !== 'filled' ? styles.dim : ''].join(' ')}
                onClick={tie}
                whileTap={{ scale: 0.94 }}
              >
                <img src={z.string} alt="" draggable={false} />
                <span>🧵 綁繩</span>
              </motion.button>
            </div>
          )}
        </div>

        <div className={styles.actions}>
          {step === 'done' && (
            <>
              <BigButton onClick={onComplete}>完成 ✔</BigButton>
              <BigButton variant="secondary" onClick={reset}>
                再包一隻
              </BigButton>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
