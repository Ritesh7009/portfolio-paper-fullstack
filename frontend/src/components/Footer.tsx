import { PROFILE } from '../data/content';
import { scrollToId } from './Nav';

export default function Footer({ onPlayArcade }: { onPlayArcade: () => void }) {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="frame footer-row">
        <span className="copy">© {year} {PROFILE.name} · Built with React, Express &amp; SQLite</span>
        <div className="footer-actions">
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
