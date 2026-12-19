import { scrollToId } from './Nav';

export default function Footer({ onPlayPong }: { onPlayPong: () => void }) {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="frame footer-row">
        <span className="copy">© {year} Ritesh Choubey</span>
        <div className="footer-actions">
          <button type="button" className="btn" onClick={onPlayPong} aria-haspopup="dialog">
            Paper arcade ●
          </button>
          <a
            href="#home"
            className="btn"
            onClick={(e) => {
              e.preventDefault();
              scrollToId('home');
            }}
          >
            Back to the cover ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
