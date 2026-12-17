import { useEffect, useRef, useState } from 'react';
import { IconPlayerPauseFilled, IconPlayerPlayFilled } from '@tabler/icons-react';
import { formatAudioTime } from '../audioTime.js';
import styles from './BirdAudioPlayer.module.css';

export function BirdAudioPlayer({ audio, birdName }) {
  const audioRef = useRef(null);
  const fallbackRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(Number.NaN);

  useEffect(() => {
    const element = audioRef.current;
    return () => element?.pause();
  }, []);

  useEffect(() => {
    if (failed && document.activeElement === document.body) fallbackRef.current?.focus();
  }, [failed]);

  if (!audio?.file) return null;

  const hasDuration = Number.isFinite(duration) && duration > 0;
  const progress = hasDuration ? Math.min(currentTime / duration, 1) : 0;

  const togglePlayback = () => {
    const element = audioRef.current;
    if (!element) return;
    if (element.paused) {
      element.play().catch((error) => {
        if (error?.name !== 'AbortError') setFailed(true);
      });
    } else {
      element.pause();
    }
  };

  const handleSeek = (event) => {
    const element = audioRef.current;
    if (!element || !hasDuration) return;
    element.currentTime = Number(event.target.value);
    setCurrentTime(element.currentTime);
  };

  const readDuration = (event) => setDuration(event.currentTarget.duration);

  return (
    <section aria-label={`Audio de ${birdName}`}>
      <h4>Registro sonoro</h4>
      {failed ? (
        <p ref={fallbackRef} tabIndex={-1} className={styles.fallback} role="status">Audio no disponible</p>
      ) : (
        <div className={styles.player}>
          <div className={styles.controls}>
            <button
              type="button"
              className={styles.toggle}
              onClick={togglePlayback}
              aria-label={isPlaying ? 'Pausar registro' : 'Reproducir registro'}
            >
              {isPlaying
                ? <IconPlayerPauseFilled aria-hidden="true" size={20} />
                : <IconPlayerPlayFilled aria-hidden="true" size={20} />}
            </button>
            <input
              type="range"
              className={styles.seek}
              min="0"
              max={hasDuration ? duration : 0}
              step="1"
              value={hasDuration ? Math.min(currentTime, duration) : 0}
              onChange={handleSeek}
              disabled={!hasDuration}
              aria-label="Posición del audio"
              aria-valuetext={`${formatAudioTime(currentTime)} de ${formatAudioTime(duration)}`}
              style={{ '--progress': `${progress * 100}%` }}
            />
            <span className={styles.time}>
              {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
            </span>
          </div>
          {audio.author && <p className={styles.author}>Autor del registro: {audio.author}</p>}
          <audio
            ref={audioRef}
            preload="metadata"
            src={audio.file}
            onLoadedMetadata={readDuration}
            onDurationChange={readDuration}
            onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            onError={() => setFailed(true)}
          />
        </div>
      )}
    </section>
  );
}
