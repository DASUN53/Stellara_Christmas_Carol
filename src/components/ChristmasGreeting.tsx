import { motion } from 'framer-motion';
import { ChevronDown, Snowflake } from 'lucide-react';

interface ChristmasGreetingProps {
  progress: number;
}

export default function ChristmasGreeting({
  progress,
}: ChristmasGreetingProps) {
  const opacity = Math.max(0, 1 - progress / 0.16);

  return (
    <div
      className="greeting-layer"
      style={{
        opacity,
        transform: `translateY(${progress * -32}px)`,
        pointerEvents: opacity > 0.1 ? 'auto' : 'none',
      }}
      aria-hidden={opacity <= 0.05}
    >
      {/* Top night-sky lockup — sits cleanly above the tree star */}
      <div className="greeting-top">
        <div className="greeting-ornament-row" aria-hidden="true">
          <span className="greeting-hairline" />
          <Snowflake size={14} strokeWidth={1.6} className="greeting-flake" />
          <span className="greeting-hairline" />
        </div>

        <h1 className="greeting-title" aria-label="Merry Christmas">
          <span className="greeting-merry">Merry</span>
          <span className="greeting-christmas-script">Christmas</span>
        </h1>

        <Snowflake
          size={12}
          strokeWidth={1.6}
          className="greeting-flake greeting-flake--bottom"
          aria-hidden="true"
        />
      </div>

      {/* Bottom poetic wish + horizontal scroll pill */}
      <div className="greeting-bottom">
        <p className="greeting-wish">
          May your days be filled with love,
          <br />
          light and happiness.
        </p>

        <Snowflake
          size={12}
          strokeWidth={1.6}
          className="greeting-flake"
          aria-hidden="true"
        />

        <p className="greeting-mystery">Something magical awaits...</p>

        <motion.div
          className="scroll-guidance"
          animate={{ y: [0, 4, 0] }}
          transition={{
            duration: 2.4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <span className="scroll-guidance-text">Scroll to begin</span>
          <ChevronDown
            size={15}
            strokeWidth={1.7}
            className="scroll-guidance-icon"
          />
        </motion.div>
      </div>
    </div>
  );
}
