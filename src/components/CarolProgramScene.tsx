import { Sparkles } from 'lucide-react';
import { EVENT_CONFIG } from '../data/eventConfig';

interface CarolProgramSceneProps {
  progress: number;
}

export default function CarolProgramScene({
  progress,
}: CarolProgramSceneProps) {
  // Final act: fades in at 0.77 and remains visible through 1.00
  let opacity = 0;
  if (progress >= 0.77) {
    opacity = Math.min(1, (progress - 0.77) / 0.06);
  }

  return (
    <div
      className="program-scene-layer"
      style={{
        opacity,
        pointerEvents: 'none',
      }}
      aria-hidden={opacity <= 0.1}
    >
      {/* Golden Concert Spotlights */}
      <div className="concert-spotlights" aria-hidden="true">
        <span className="spotlight spotlight--left" />
        <span className="spotlight spotlight--center" />
        <span className="spotlight spotlight--right" />
      </div>

      <div className="program-open-content">
        <div className="program-brand-mini">
          <span className="program-brand-title">STELLARA</span>
          <span className="program-brand-sub">A CHRISTMAS AFTERGLOW</span>
        </div>

        <div className="coming-soon-line">
          <Sparkles size={22} strokeWidth={1.7} />
          <span className="coming-soon-stacked">
            <span>Coming</span>
            <span>Soon</span>
          </span>
          <Sparkles size={22} strokeWidth={1.7} />
        </div>

        <div className="see-you-january">
          <span className="see-you-line" aria-hidden="true" />
          <span className="see-you-text">See You in January</span>
          <span className="see-you-line" aria-hidden="true" />
        </div>
      </div>

      <div className="program-organizer program-organizer--bottom">
        <p className="program-movement">{EVENT_CONFIG.organizedBy}</p>
        <p className="program-university">{EVENT_CONFIG.universityName}</p>
      </div>
    </div>
  );
}
