interface ScrollProgressIndicatorProps {
  progress: number;
}

export default function ScrollProgressIndicator({
  progress,
}: ScrollProgressIndicatorProps) {
  const clamped = Math.min(1, Math.max(0, progress));

  return (
    <div className="scroll-thread" aria-hidden="true">
      <div className="scroll-thread-track">
        <div
          className="scroll-thread-fill"
          style={{ height: `${clamped * 100}%` }}
        />
        <div
          className="scroll-thread-star"
          style={{ top: `${clamped * 100}%` }}
        />
      </div>
    </div>
  );
}
