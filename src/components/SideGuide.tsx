import { motion, type TargetAndTransition } from 'framer-motion';
import { useState } from 'react';
import { guideInfo, guidePoseSrc, type FestivalGuideId } from '../content/assets';
import type { GuidePose } from './Guide';
import styles from './SideGuide.module.css';

const poseAnim: Record<GuidePose, TargetAndTransition> = {
  idle: { y: [0, -6, 0], rotate: 0, transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' } },
  talk: { y: [0, -8, 0], transition: { duration: 0.6, repeat: Infinity } },
  welcome: { y: [0, -14, 0, -8, 0], rotate: [0, -3, 3, 0], transition: { duration: 1, repeat: Infinity } },
  cheer: { y: [0, -26, 0], scale: [1, 1.04, 1], transition: { duration: 0.6, repeat: 2 } },
  hint: { rotate: [0, -5, -2, -5], transition: { duration: 1.2, repeat: Infinity } },
  tilt: { rotate: [0, -5, -2, -5], transition: { duration: 1.2, repeat: Infinity } },
};

type Props = {
  id: FestivalGuideId;
  pose?: GuidePose;
  /** Tap the guide to hear the instruction again. */
  onClick?: () => void;
};

/**
 * The festival guide, big, standing at the left edge during a game.
 * Games keep their content to the right of `var(--side-guide-w)`.
 */
export function SideGuide({ id, pose = 'idle', onClick }: Props) {
  const [missing, setMissing] = useState(false);
  const src = guidePoseSrc(missing ? guideInfo[id].fallback : id, pose);
  return (
    <button type="button" className={styles.wrap} onClick={onClick} aria-label="再講一次">
      <motion.img
        key={src}
        className={styles.img}
        src={src}
        alt=""
        draggable={false}
        decoding="async"
        onError={() => setMissing(true)}
        animate={poseAnim[pose]}
        style={{ originY: 1 }}
      />
    </button>
  );
}
