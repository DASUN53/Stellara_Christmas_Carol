import { useEffect, useRef, useState } from 'react';

interface PreloadedVideoState {
  videoSrc: string;
  loadProgress: number;
  isReady: boolean;
  markReady: () => void;
  updateBufferedProgress: (ratio: number) => void;
}

const MIN_LOADING_MS = 2200;

/**
 * Streams the video directly from its hosted URL so iOS Safari and Android
 * Chrome can use native HTTP 206 byte-range requests for reliable frame
 * decoding and scroll scrubbing, while pacing the loading screen smoothly.
 */
export function usePreloadedVideo(src: string): PreloadedVideoState {
  const [bufferedRatio, setBufferedRatio] = useState<number>(0);
  const [displayProgress, setDisplayProgress] = useState<number>(0);
  const [videoLoaded, setVideoLoaded] = useState<boolean>(false);
  const [minTimeElapsed, setMinTimeElapsed] = useState<boolean>(false);
  const startTimeRef = useRef<number>(performance.now());

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMinTimeElapsed(true);
    }, MIN_LOADING_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const elapsed = performance.now() - startTimeRef.current;
      const timeProgress = Math.min(100, Math.round((elapsed / MIN_LOADING_MS) * 100));
      const mediaProgress = videoLoaded
        ? 100
        : Math.max(25, Math.round(bufferedRatio * 100));

      const target = Math.min(timeProgress, mediaProgress);
      setDisplayProgress((prev) => (target > prev ? target : prev));

      if (elapsed < MIN_LOADING_MS || !videoLoaded) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayProgress(100);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [bufferedRatio, videoLoaded]);

  // Safety fallback in case mobile browser defers media events until interaction
  useEffect(() => {
    if (videoLoaded) return;
    const fallback = window.setTimeout(() => {
      setVideoLoaded(true);
    }, 4500);
    return () => window.clearTimeout(fallback);
  }, [videoLoaded]);

  return {
    videoSrc: src,
    loadProgress: displayProgress,
    isReady: videoLoaded && minTimeElapsed,
    markReady: () => setVideoLoaded(true),
    updateBufferedProgress: (ratio: number) =>
      setBufferedRatio((prev) => Math.max(prev, Math.min(1, ratio))),
  };
}
