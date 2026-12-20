import { PROFILE } from '../data/content';
import { scrollToId } from './Nav';

export default function Footer({
  onPlayArcade,
  onOpenPalette,
  motionOff,
  onToggleMotion,
}: {
  onPlayArcade: () => void;
  onOpenPalette: () => void;
  motionOff: boolean;
  onToggleMotion: () => void;
}) {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="frame footer-row">
        <span className="copy">{`© ${year} ${PROFILE.name} · Built with React, Express & SQLite`}</span>
        <div className="footer-actions">
          <button type="button" className="btn" onClick={onOpenPalette}>
            ⌘K Menu
          </button>
          <button
            type="button"
            className="btn"
            onClick={onToggleMotion}
            aria-pressed={motionOff}
          >
            Motion: {motionOff ? 'Reduced' : 'Full'}
          </button>
          <a href={PROFILE.resumePath} download="Ritesh_Choubey_Resume.pdf" className="btn">
            Resume PDF ↓
          </a>
          <button type="button" className="btn" onClick={onPlayArcade} aria-haspopup="dialog">
            Play Arcade ↗
          </button>
          <a
            href="#home"
            className="btn"
            onClick={(e) => {
              e.preventDefault();
              scrollToId('home');
            }}
          >
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
