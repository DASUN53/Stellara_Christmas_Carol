import { useEffect, useRef, useState } from 'react';

interface PreloadedVideoState {
  videoSrc: string | null;
  loadProgress: number;
  isReady: boolean;
  markReady: () => void;
}

const MIN_LOADING_MS = 2600;

/**
 * Preloads the video into an in-memory Blob URL so frame-by-frame
 * scroll scrubbing has zero network buffering lag, while pacing the
 * loading screen gracefully.
 */
export function usePreloadedVideo(src: string): PreloadedVideoState {
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [actualProgress, setActualProgress] = useState<number>(0);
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
      const timeCap = Math.min(100, Math.round((elapsed / MIN_LOADING_MS) * 100));
      const target = Math.min(actualProgress, timeCap);

      setDisplayProgress((prev) => (target > prev ? target : prev));

      if (elapsed < MIN_LOADING_MS || actualProgress < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayProgress(100);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [actualProgress]);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    const controller = new AbortController();

    async function preload() {
      try {
        const response = await fetch(src, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const contentLength = Number(response.headers.get('content-length')) || 0;

        if (!response.body || !contentLength) {
          const blob = await response.blob();
          if (!active) return;
          objectUrl = URL.createObjectURL(blob);
          setActualProgress(100);
          setVideoSrc(objectUrl);
          return;
        }

        const reader = response.body.getReader();
        const chunks: BlobPart[] = [];
        let received = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (!active) return;
          if (value) {
            chunks.push(value);
            received += value.length;
            setActualProgress(
              Math.min(99, Math.round((received / contentLength) * 100))
            );
          }
        }

        const blob = new Blob(chunks, { type: 'video/mp4' });
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setActualProgress(100);
        setVideoSrc(objectUrl);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        if (active) {
          setActualProgress(100);
          setVideoSrc(src);
        }
      }
    }

    preload();

    return () => {
      active = false;
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [src]);

  useEffect(() => {
    if (!videoSrc || videoLoaded) return;
    const fallback = window.setTimeout(() => {
      setVideoLoaded(true);
    }, 1500);
    return () => window.clearTimeout(fallback);
  }, [videoSrc, videoLoaded]);

  return {
    videoSrc,
    loadProgress: displayProgress,
    isReady: videoLoaded && minTimeElapsed,
    markReady: () => setVideoLoaded(true),
  };
}
