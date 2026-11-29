import { useEffect, useState } from 'react';
import { assets } from '../content/assets';
import { onSubtitle } from '../engine/audio';
import { useProgress } from '../engine/progress';
import styles from './Subtitle.module.css';

type Props = {
  /** Override live audio subtitle with a fixed string. */
  text?: string | null;
  /** Lift above bottom chrome (story controls, etc.). */
  offsetBottom?: number;
};

/** Reserved height so page actions stay above the panel. */
const SUBTITLE_RESERVE_PX = 132;
let reserveCount = 0;

export function Subtitle({ text, offsetBottom = 16 }: Props) {
  const { state } = useProgress();
  const [live, setLive] = useState<string | null>(null);

  useEffect(() => onSubtitle(setLive), []);

  const content = text !== undefined ? text : live;
  const enabled = state.settings.subtitles;
  const visible = enabled && Boolean(content);

  useEffect(() => {
    const root = document.documentElement;
    // Always reserve space while subtitles are enabled so buttons never sit under the panel.
    // Count mounted panels: during a screen change the old screen unmounts after the new one
    // mounts, and must not clear the space the new screen still needs.
    if (enabled) reserveCount += 1;
    const apply = () => {
      root.style.setProperty('--subtitle-clearance', reserveCount > 0 ? `${SUBTITLE_RESERVE_PX}px` : '0px');
      root.classList.toggle('has-subtitle', reserveCount > 0);
    };
    apply();
    return () => {
      if (enabled) reserveCount = Math.max(0, reserveCount - 1);
      apply();
    };
  }, [enabled]);

  return (
    <div
      className={[
        styles.bar,
        state.settings.whiteboardMode ? styles.whiteboard : '',
        visible ? '' : styles.hidden,
      ]
        .filter(Boolean)
        .join(' ')}
      role="status"
      aria-live="polite"
      style={{
        backgroundImage: `url(${assets.ui.panel})`,
        bottom: offsetBottom,
      }}
    >
      <span className={styles.text}>{content}</span>
    </div>
  );
}
