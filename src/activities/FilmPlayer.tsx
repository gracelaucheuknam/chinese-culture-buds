import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { assets } from '../content/assets';
import type { FilmConfig } from '../content/films';
import { filmQuizzes, type SceneThemeId } from '../content/scenes';
import { ChoiceGame } from './ChoiceGame';
import { BigButton } from '../components/BigButton';
import { SceneBackground } from '../components/SceneBackground';
import { SideGuide } from '../components/SideGuide';
import { getTheme } from '../content/themes';
import { Subtitle } from '../components/Subtitle';
import { TopBar } from '../components/TopBar';
import { pauseVoice, playLine, playSfx, resumeVoice, stopNarration } from '../engine/audio';
import { useProgress } from '../engine/progress';
import { navigate } from '../engine/routing';
import styles from './FilmPlayer.module.css';

type Props = {
  themeId: string;
  film: FilmConfig;
  bg?: string;
  onComplete: () => void;
};

type Phase = 'ready' | 'playing' | 'paused' | 'ended' | 'error' | 'quiz';

/** Film music sits under the guide's narration. */
const MUSIC_VOLUME = 0.35;

/**
 * 節日習俗動畫: a continuous, non-interactive short film.
 * The video carries music only; the guide narrates each scene through playLine(),
 * so subtitles stay sharp app text and recordings can be swapped in without re-rendering.
 */
export function FilmPlayer({ themeId, film, bg, onComplete }: Props) {
  const { state } = useProgress();
  const sound = state.settings.sound;
  const videoRef = useRef<HTMLVideoElement>(null);
  const fired = useRef<Set<number>>(new Set());
  const [phase, setPhase] = useState<Phase>('ready');
  const [talking, setTalking] = useState(false);
  const guide = getTheme(themeId)?.guide;

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = MUSIC_VOLUME;
    v.muted = !sound;
  }, [sound]);

  useEffect(() => () => stopNarration(), []);

  /** Speak each scene's line once, when the film reaches it. */
  const onTime = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    film.cues.forEach((cue, i) => {
      if (!fired.current.has(i) && v.currentTime >= cue.at && v.currentTime < cue.at + 3) {
        fired.current.add(i);
        setTalking(true);
        void playLine(cue.line).then(() => setTalking(false));
      }
    });
  }, [film.cues]);

  const play = () => {
    const v = videoRef.current;
    if (!v) return;
    playSfx('tap');
    if (phase === 'ended') {
      stopNarration();
      fired.current.clear();
      v.currentTime = 0;
    }
    if (phase === 'paused') resumeVoice();
    void v
      .play()
      .then(() => setPhase('playing'))
      .catch(() => setPhase('error'));
  };

  const pause = () => {
    const v = videoRef.current;
    if (!v || phase !== 'playing') return;
    v.pause();
    pauseVoice();
    setPhase('paused');
  };

  const quiz = filmQuizzes[themeId as SceneThemeId];
  const showPlay = phase === 'ready' || phase === 'paused';

  // 動畫問答: picture questions about what the child just watched
  if (phase === 'quiz' && quiz) {
    return (
      <div className="scene-host" style={{ position: 'relative', width: '100%', height: '100%', isolation: 'isolate' }}>
        <SceneBackground src={bg} wash={0.55} />
        <ChoiceGame config={quiz} onComplete={onComplete} />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <SceneBackground src={bg} wash={0.6} />
      <TopBar backTo="theme" themeId={themeId} />
      {guide && <SideGuide id={guide} pose={phase === 'ended' ? 'cheer' : talking ? 'talk' : 'idle'} />}

      <div className={styles.stage}>
        <div className={styles.frame} onClick={phase === 'playing' ? pause : undefined}>
          <video
            ref={videoRef}
            className={styles.video}
            src={film.file}
            poster={film.poster}
            playsInline
            preload="auto"
            onTimeUpdate={onTime}
            onEnded={() => setPhase('ended')}
            onError={() => setPhase('error')}
          />

          <AnimatePresence>
            {showPlay && (
              <motion.button
                type="button"
                className={styles.playBtn}
                aria-label={phase === 'paused' ? '繼續播放' : '播放動畫'}
                onClick={(e) => {
                  e.stopPropagation();
                  play();
                }}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: [1, 1.08, 1], opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ scale: { duration: 1.4, repeat: Infinity }, opacity: { duration: 0.2 } }}
              >
                <img src={assets.ui.iconPlay} alt="" draggable={false} />
              </motion.button>
            )}
          </AnimatePresence>

          {phase === 'ended' && (
            <motion.div
              className={styles.endPanel}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {quiz ? (
                <BigButton
                  onClick={() => {
                    playSfx('tap');
                    stopNarration();
                    setPhase('quiz');
                  }}
                >
                  玩問答
                </BigButton>
              ) : (
                <BigButton onClick={onComplete}>完成 ✓</BigButton>
              )}
              <BigButton variant="secondary" onClick={play}>
                再睇一次
              </BigButton>
            </motion.div>
          )}

          {phase === 'error' && (
            <div className={styles.endPanel}>
              <p className={styles.note}>動畫準備緊，遲啲再嚟睇！</p>
              <BigButton variant="secondary" onClick={() => navigate({ name: 'theme', themeId })}>
                返回
              </BigButton>
            </div>
          )}
        </div>
      </div>

      <Subtitle />
    </div>
  );
}
