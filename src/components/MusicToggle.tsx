import { Volume2, VolumeX } from 'lucide-react';

interface MusicToggleProps {
  isPlaying: boolean;
  onToggle: () => void;
}

export default function MusicToggle({ isPlaying, onToggle }: MusicToggleProps) {
  return (
    <button
      type="button"
      className={`music-toggle ${isPlaying ? 'music-toggle--active' : ''}`}
      onClick={onToggle}
      aria-label={isPlaying ? 'Mute ambient music' : 'Play ambient music'}
      title={isPlaying ? 'Mute ambient music' : 'Play ambient music'}
    >
      {isPlaying ? (
        <Volume2 size={18} strokeWidth={1.7} />
      ) : (
        <VolumeX size={18} strokeWidth={1.7} />
      )}
    </button>
  );
}
