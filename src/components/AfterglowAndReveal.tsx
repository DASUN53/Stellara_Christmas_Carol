import { motion } from 'framer-motion';

interface AfterglowAndRevealProps {
  progress: number;
}

const TITLE_LETTERS = 'STELLARA'.split('');

function getRangeOpacity(
  p: number,
  inStart: number,
  inEnd: number,
  outStart: number,
  outEnd: number
): number {
  if (p <= inStart || p >= outEnd) return 0;
  if (p < inEnd) return (p - inStart) / (inEnd - inStart);
  if (p <= outStart) return 1;
  return 1 - (p - outStart) / (outEnd - outStart);
}

export default function AfterglowAndReveal({
  progress,
}: AfterglowAndRevealProps) {
  // Galaxy background layer active from 0.43 through final stage blend
  const galaxyOpacity =
    progress < 0.42
      ? 0
      : progress < 0.54
        ? (progress - 0.42) / 0.12
        : progress < 0.77
          ? 0.92
          : 0.42;

  // Act 3: Christmas Afterglow (0.46 -> 0.63)
  const afterglowOpacity = getRangeOpacity(progress, 0.45, 0.5, 0.59, 0.64);

  // Act 4: Main Theme Reveal STELLARA (0.64 -> 0.78)
  const revealOpacity = getRangeOpacity(progress, 0.63, 0.68, 0.74, 0.79);
  const revealActive = progress >= 0.64;

  // Sweep position across the title
  const sweepProgress = Math.min(
    1,
    Math.max(0, (progress - 0.65) / 0.08)
  );

  return (
    <>
      {/* Deep Midnight-Blue Galaxy & Nebula Environment */}
      <div
        className="galaxy-environment"
        style={{ opacity: galaxyOpacity }}
        aria-hidden="true"
      >
        <div className="nebula-cloud nebula-cloud--one" />
        <div className="nebula-cloud nebula-cloud--two" />
        <div className="nebula-core-glow" />
      </div>

      {/* Act 3: Christmas Afterglow */}
      <div
        className="afterglow-layer"
        style={{
          opacity: afterglowOpacity,
          transform: `translateY(${(1 - afterglowOpacity) * 18}px)`,
        }}
        aria-hidden={afterglowOpacity < 0.1}
      >
        <span className="section-eyebrow">The Afterglow</span>
        <h2 className="afterglow-headline">
          Christmas is not just a day.
          <br />
          It is a feeling that stays.
        </h2>
        <p className="afterglow-body">
          Long after the ornaments are packed away and December fades into a new
          year, the warmth of shared laughter, quiet candlelight, and love
          continues to shine within us.
        </p>
      </div>

      {/* Act 4: Main Theme Reveal — STELLARA */}
      <div
        className="stellara-reveal-layer"
        style={{ opacity: revealOpacity }}
        aria-hidden={revealOpacity < 0.1}
      >
        {/* Gathering Stars Ring */}
        <div
          className="gathering-stars-ring"
          style={{
            transform: `scale(${1.35 - sweepProgress * 0.35})`,
            opacity: revealOpacity * 0.85,
          }}
          aria-hidden="true"
        />

        {/* Golden Light Sweep */}
        <div
          className="golden-light-sweep"
          style={{
            transform: `translateX(${(sweepProgress * 2 - 1) * 120}%)`,
            opacity: sweepProgress > 0.05 && sweepProgress < 0.95 ? 0.75 : 0,
          }}
          aria-hidden="true"
        />

        <div className="stellara-title-lockup">
          <div className="stellara-letters" aria-label="STELLARA">
            {TITLE_LETTERS.map((char, idx) => (
              <motion.span
                key={`${char}-${idx}`}
                className="stellara-letter"
                initial={false}
                animate={
                  revealActive
                    ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                    : { opacity: 0, y: 16, filter: 'blur(6px)' }
                }
                transition={{
                  duration: 0.55,
                  delay: revealActive ? idx * 0.055 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {char}
              </motion.span>
            ))}
          </div>

          <p className="stellara-subtitle">A CHRISTMAS AFTERGLOW</p>
          <p className="stellara-tagline">The Magic of Christmas Never Fades.</p>
          <p className="stellara-meaning">
            Even after Christmas ends, its love, light and joy continue to shine
            within us.
          </p>
        </div>
      </div>
    </>
  );
}
