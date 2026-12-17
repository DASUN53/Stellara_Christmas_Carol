import { useCallback, useEffect, useRef, useState } from 'react';

const AUDIO_SRC = '/audio/christmas-afterglow.m4a';

/**
 * Plays the background Christmas music when the webpage opens
 * (with automatic first-gesture fallback if the browser blocks autoplay),
 * pauses automatically when the user leaves the tab/app, and can be
 * toggled anytime via the sound button.
 */
export function useAmbientMusic(isReady: boolean) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const shouldPlayRef = useRef<boolean>(true);
  const isReadyRef = useRef<boolean>(isReady);

  useEffect(() => {
    isReadyRef.current = isReady;
  }, [isReady]);

  const attemptPlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !shouldPlayRef.current || !isReadyRef.current) return;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (shouldPlayRef.current && !document.hidden) {
            setIsPlaying(true);
          } else {
            audio.pause();
            setIsPlaying(false);
          }
        })
        .catch(() => {
          setIsPlaying(false);
        });
    } else {
      setIsPlaying(true);
    }
  }, []);

  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0.65;
    audioRef.current = audio;

    // If browser blocked autoplay, start on the first user gesture after 100% load
    const handleFirstGesture = (e: Event) => {
      if ((e.target as HTMLElement | null)?.closest('.music-toggle')) return;
      if (
        isReadyRef.current &&
        shouldPlayRef.current &&
        audio.paused &&
        !document.hidden
      ) {
        attemptPlay();
      }
    };

    // Pause when leaving/minimizing the webpage; resume on return if not muted
    const handleVisibilityChange = () => {
      if (document.hidden) {
        audio.pause();
        setIsPlaying(false);
      } else if (shouldPlayRef.current && isReadyRef.current) {
        attemptPlay();
      }
    };

    const handlePageHide = () => {
      audio.pause();
      setIsPlaying(false);
    };

    window.addEventListener('touchstart', handleFirstGesture, { passive: true });
    window.addEventListener('touchend', handleFirstGesture, { passive: true });
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('click', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      window.removeEventListener('touchstart', handleFirstGesture);
      window.removeEventListener('touchend', handleFirstGesture);
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('click', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, [attemptPlay]);

  // Automatically start music once loading reaches 100% (isReady = true)
  useEffect(() => {
    if (isReady && shouldPlayRef.current && !document.hidden) {
      attemptPlay();
    }
  }, [isReady, attemptPlay]);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      shouldPlayRef.current = false;
      audio.pause();
      setIsPlaying(false);
    } else {
      shouldPlayRef.current = true;
      attemptPlay();
    }
  }, [isPlaying, attemptPlay]);

  return { isPlaying, toggleMusic };
}
