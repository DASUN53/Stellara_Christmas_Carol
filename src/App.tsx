import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePreloadedVideo } from './hooks/usePreloadedVideo';
import { useAmbientMusic } from './hooks/useAmbientMusic';
import LoadingScreen from './components/LoadingScreen';
import StarlightCanvas from './components/StarlightCanvas';
import ChristmasGreeting from './components/ChristmasGreeting';
import InteractiveGiftBox from './components/InteractiveGiftBox';
import AfterglowAndReveal from './components/AfterglowAndReveal';
import CarolProgramScene from './components/CarolProgramScene';
import MusicToggle from './components/MusicToggle';
import ScrollProgressIndicator from './components/ScrollProgressIndicator';
import './App.css';

gsap.registerPlugin(ScrollTrigger);

const VIDEO_PATH = '/videos/christmas-carol.mp4#t=0.01';

/**
 * Maps overall scroll progress (0..1) to video progress (0..1)
 * so the tree, gift-opening, and Carol stage align with STELLARA's acts.
 */
function mapScrollToVideoProgress(p: number): number {
  if (p <= 0.45) {
    // 0.00..0.45 scroll -> 0.00..0.68 video (tree -> gift focus -> lid opening)
    return (p / 0.45) * 0.68;
  }
  if (p <= 0.77) {
    // 0.45..0.77 scroll -> 0.68..0.78 video (golden portal / galaxy transition)
    return 0.68 + ((p - 0.45) / 0.32) * 0.1;
  }
  // 0.77..1.00 scroll -> 0.78..1.00 video (full Carol concert stage)
  return 0.78 + ((p - 0.77) / 0.23) * 0.22;
}

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ambientVideoRef = useRef<HTMLVideoElement | null>(null);
  const scrollProgressRef = useRef<number>(0);
  const targetProgressRef = useRef<number>(0);
  const smoothedProgressRef = useRef<number>(0);
  const giftOpenedRef = useRef<boolean>(false);
  const unlockedMobileScrubRef = useRef<boolean>(false);

  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [giftOpened, setGiftOpened] = useState<boolean>(false);
  const [burstSignal, setBurstSignal] = useState<number>(0);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth > 640 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 641px)');
    const onChange = () => setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const {
    videoSrc,
    loadProgress,
    isReady,
    markReady,
    updateBufferedProgress,
  } = usePreloadedVideo(VIDEO_PATH);
  const { isPlaying: musicPlaying, toggleMusic } = useAmbientMusic(isReady);

  // Silently unlock iOS AVPlayer scrubbing on first touch without letting video auto-play
  useEffect(() => {
    const unlockVideo = () => {
      if (unlockedMobileScrubRef.current) return;
      const vid = videoRef.current;
      if (!vid) return;
      unlockedMobileScrubRef.current = true;

      const p = vid.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          vid.pause();
          if (vid.duration && !Number.isNaN(vid.duration)) {
            const mapped = mapScrollToVideoProgress(smoothedProgressRef.current);
            vid.currentTime = Math.max(
              0.01,
              mapped * Math.max(0.01, vid.duration - 0.04)
            );
          }
        }).catch(() => {
          // Ignore if blocked; currentTime seeking still runs
        });
      }
    };

    window.addEventListener('touchstart', unlockVideo, { once: true, passive: true });
    window.addEventListener('pointerdown', unlockVideo, { once: true, passive: true });
    return () => {
      window.removeEventListener('touchstart', unlockVideo);
      window.removeEventListener('pointerdown', unlockVideo);
    };
  }, []);

  // GSAP ScrollTrigger + delta-time rAF unified smoothing for video & overlays
  useEffect(() => {
    if (!isReady || !containerRef.current) return;

    let rafId = 0;
    let lastFrameTime = performance.now();
    let lastStateProgress = -1;
    let lastVideoTime = -1;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          targetProgressRef.current = self.progress;
        },
      });
      ScrollTrigger.refresh();
    }, containerRef);

    const syncLoop = (now: number) => {
      const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
      lastFrameTime = now;

      // Frame-rate independent exponential smoothing (silky on 60Hz, 90Hz, 120Hz)
      const alpha = 1 - Math.exp(-11 * dt);
      const targetP = targetProgressRef.current;
      const currentP = smoothedProgressRef.current;
      const diffP = targetP - currentP;

      const nextP = Math.abs(diffP) < 0.0002 ? targetP : currentP + diffP * alpha;
      smoothedProgressRef.current = nextP;
      scrollProgressRef.current = nextP;

      if (Math.abs(nextP - lastStateProgress) > 0.003) {
        lastStateProgress = nextP;
        setScrollProgress(nextP);

        if (nextP >= 0.35 && !giftOpenedRef.current) {
          giftOpenedRef.current = true;
          setGiftOpened(true);
          setBurstSignal((prev) => prev + 1);
        } else if (nextP < 0.2 && giftOpenedRef.current) {
          giftOpenedRef.current = false;
          setGiftOpened(false);
        }
      }

      const vid = videoRef.current;
      const ambient = ambientVideoRef.current;

      if (vid && vid.readyState >= 2 && vid.duration && !Number.isNaN(vid.duration)) {
        if (!vid.paused) vid.pause();
        if (ambient && !ambient.paused) ambient.pause();

        const mapped = mapScrollToVideoProgress(nextP);
        const targetVideoTime = Math.max(
          0.01,
          mapped * Math.max(0.01, vid.duration - 0.04)
        );
        const delta = targetVideoTime - lastVideoTime;
        const isReversing = delta < 0;
        const seekThreshold = isReversing ? 0.032 : 0.016;

        // Avoid overwhelming mobile decoders; use fastSeek on large reverse/forward jumps (Safari)
        if (!vid.seeking && Math.abs(delta) > seekThreshold) {
          if (Math.abs(delta) > 0.28 && typeof vid.fastSeek === 'function') {
            vid.fastSeek(targetVideoTime);
          } else {
            vid.currentTime = targetVideoTime;
          }
          if (ambient && ambient.readyState >= 2 && !ambient.seeking) {
            ambient.currentTime = targetVideoTime;
          }
          lastVideoTime = targetVideoTime;
        }
      }

      rafId = requestAnimationFrame(syncLoop);
    };

    rafId = requestAnimationFrame(syncLoop);

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [isReady]);

  const videoReadyCalledRef = useRef<boolean>(false);

  const handleVideoProgress = () => {
    const vid = videoRef.current;
    if (!vid || !vid.duration || Number.isNaN(vid.duration)) return;
    if (vid.buffered.length > 0) {
      const bufferedEnd = vid.buffered.end(vid.buffered.length - 1);
      updateBufferedProgress(bufferedEnd / vid.duration);
    }
  };

  const handleVideoReady = () => {
    const vid = videoRef.current;
    if (vid && !videoReadyCalledRef.current) {
      videoReadyCalledRef.current = true;
      // Nudge currentTime slightly above 0 so iOS/Android paints frame 0 without triggering autoplay UI
      if (vid.currentTime === 0) {
        vid.currentTime = 0.01;
      }
      vid.pause();
    }
    markReady();
  };

  const handleOpenGift = () => {
    if (!giftOpenedRef.current) {
      giftOpenedRef.current = true;
      setGiftOpened(true);
      setBurstSignal((prev) => prev + 1);
    }
    // Smoothly advance into the gift-opening & galaxy transition
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({
      top: maxScroll * 0.48,
      behavior: 'smooth',
    });
  };

  // Video opacity dims smoothly during pure galaxy act while remaining vivid for tree, gift & concert stage
  const videoLayerOpacity =
    scrollProgress < 0.44
      ? 1
      : scrollProgress < 0.62
        ? Math.max(0.22, 1 - ((scrollProgress - 0.44) / 0.18) * 0.78)
        : scrollProgress < 0.78
          ? 0.22 + ((scrollProgress - 0.62) / 0.16) * 0.73
          : 0.95;

  return (
    <main className="app-shell">
      <LoadingScreen isVisible={!isReady} progress={loadProgress} />

      <div ref={containerRef} className="cinematic-scroll-track">
        <div className="cinematic-pinned-stage">
          {/* Synchronized Ambient Backdrop for wide screens only */}
          {videoSrc && isDesktop && (
            <video
              ref={ambientVideoRef}
              className="ambient-backdrop-video"
              src={videoSrc}
              muted
              playsInline
              controls={false}
              disablePictureInPicture
              disableRemotePlayback
              preload="auto"
              style={{ opacity: videoLayerOpacity }}
              aria-hidden="true"
            />
          )}
          <div className="ambient-backdrop-scrim" aria-hidden="true" />

          {/* Main Portrait Video Stage */}
          <div
            className="hero-video-frame"
            style={{ opacity: videoLayerOpacity }}
          >
            {videoSrc && (
              <video
                ref={videoRef}
                className="hero-video"
                src={videoSrc}
                muted
                playsInline
                controls={false}
                disablePictureInPicture
                disableRemotePlayback
                tabIndex={-1}
                aria-hidden="true"
                preload="auto"
                onProgress={handleVideoProgress}
                onLoadedMetadata={handleVideoReady}
                onLoadedData={handleVideoReady}
                onCanPlay={handleVideoReady}
                onCanPlayThrough={handleVideoReady}
              />
            )}
          </div>

          {/* Midnight Blue & Champagne Gold Vignette */}
          <div className="midnight-vignette" aria-hidden="true" />

          {/* Snowfall, Twinkling Stars & Golden Burst Particles */}
          <StarlightCanvas
            scrollProgressRef={scrollProgressRef}
            burstSignal={burstSignal}
          />

          {/* Act 1: Christmas Greeting */}
          <ChristmasGreeting progress={scrollProgress} />

          {/* Act 2: Interactive Dark Navy & Gold Gift Box */}
          <InteractiveGiftBox
            progress={scrollProgress}
            isOpened={giftOpened}
            onOpenGift={handleOpenGift}
          />

          {/* Act 3 & 4: Galaxy Afterglow & STELLARA Theme Reveal */}
          <AfterglowAndReveal progress={scrollProgress} />

          {/* Act 5 (Final): STELLARA Coming Soon */}
          <CarolProgramScene progress={scrollProgress} />

          {/* Optional Ambient Music Toggle (Off by default) */}
          <MusicToggle isPlaying={musicPlaying} onToggle={toggleMusic} />

          {/* Minimal Vertical Starlight Thread */}
          <ScrollProgressIndicator progress={scrollProgress} />
        </div>
      </div>
    </main>
  );
}
