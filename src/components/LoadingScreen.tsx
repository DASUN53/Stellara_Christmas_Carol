import { AnimatePresence, motion } from 'framer-motion';

interface LoadingScreenProps {
  isVisible: boolean;
  progress: number;
}

export default function LoadingScreen({
  isVisible,
  progress,
}: LoadingScreenProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="loading-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
          aria-live="polite"
        >
          <div className="loading-glow" />
          <motion.div
            className="loading-content"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="loading-star-wrap" aria-hidden="true">
              <svg
                className="loading-star"
                viewBox="0 0 64 64"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M32 4L37.4 24.6L58 30L37.4 35.4L32 56L26.6 35.4L6 30L26.6 24.6L32 4Z"
                  fill="url(#stellaraStarGrad)"
                />
                <defs>
                  <linearGradient
                    id="stellaraStarGrad"
                    x1="32"
                    y1="4"
                    x2="32"
                    y2="56"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#F8F4EA" />
                    <stop offset="0.5" stopColor="#E6D18D" />
                    <stop offset="1" stopColor="#B99B59" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            <p className="loading-title">STELLARA</p>
            <p className="loading-label">Preparing the Christmas afterglow</p>
            <div className="loading-bar-track">
              <div
                className="loading-bar-fill"
                style={{ width: `${Math.max(8, progress)}%` }}
              />
            </div>
            <span className="loading-percent">{progress}%</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
