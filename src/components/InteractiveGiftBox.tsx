import { motion } from 'framer-motion';

interface InteractiveGiftBoxProps {
  progress: number;
  isOpened: boolean;
  onOpenGift: () => void;
}

export default function InteractiveGiftBox({
  progress,
  isOpened,
  onOpenGift,
}: InteractiveGiftBoxProps) {
  // Visible from 0.18 to 0.48
  let opacity = 0;
  if (progress >= 0.18 && progress <= 0.48) {
    if (progress < 0.25) opacity = (progress - 0.18) / 0.07;
    else if (progress <= 0.41) opacity = 1;
    else opacity = 1 - (progress - 0.41) / 0.07;
  }

  const isInteractive = opacity > 0.25 && progress < 0.45;
  const openState = isOpened || progress >= 0.35;

  return (
    <div
      className="gift-stage-layer"
      style={{
        opacity,
        pointerEvents: isInteractive ? 'auto' : 'none',
      }}
      aria-hidden={!isInteractive}
    >
      <div className="gift-prompt-block">
        {!openState ? (
          <p className="gift-prompt-text">
            Every Christmas has a special surprise. This one holds something
            more...
          </p>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="gift-opened-copy"
          >
            <p className="gift-opened-question">
              You thought the magic ended with Christmas?
            </p>
            <p className="gift-opened-sub">Some lights never fade...</p>
          </motion.div>
        )}
      </div>

      {/* Transparent interactive target aligned over the real gift box in the video */}
      <motion.div
        role="button"
        tabIndex={isInteractive ? 0 : -1}
        aria-label="Tap the Christmas gift box to unwrap"
        className="gift-video-hotspot"
        onClick={onOpenGift}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenGift();
          }
        }}
        whileTap={{ scale: 0.97 }}
      >
        <motion.div
          className="gift-box-halo"
          animate={{
            opacity: openState ? 0.95 : [0.35, 0.7, 0.35],
            scale: openState ? 1.35 : [0.96, 1.06, 0.96],
          }}
          transition={{
            duration: openState ? 0.8 : 2.8,
            repeat: openState ? 0 : Infinity,
            ease: 'easeInOut',
          }}
        />

        {!openState && (
          <span className="gift-tap-whisper">Tap the gift to unwrap</span>
        )}
      </motion.div>
    </div>
  );
}
