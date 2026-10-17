import { Link } from 'react-router-dom';
import { PRIVACY_ENABLED } from '../utils/config';

export function Footer() {
  return (
    <footer className="footer">
      <p>
        Article content from <a href="https://www.wikipedia.org/" target="_blank" rel="noopener noreferrer">Wikipedia</a>, available under CC BY-SA 4.0
      </p>
      <div className="footer-links">
        {PRIVACY_ENABLED && <Link to="/privacy">Privacy Policy</Link>}
        {PRIVACY_ENABLED && <Link to="/terms">Terms</Link>}
        {PRIVACY_ENABLED && <Link to="/cookies">Cookies</Link>}
        <a href="mailto:trifanpaul99@gmail.com">Contact</a>
        <a href="https://github.com/paulxcode/mosawiki" target="_blank" rel="noopener noreferrer">GitHub</a>
      </div>
    </footer>
  );
}
