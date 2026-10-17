import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Footer } from '../components/Footer';

export default function Cookies() {
  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <h1 className="logo">MOSAWIKI</h1>
        </div>
        <Link to="/" className="back-link">
          <ArrowLeft size={18} />
          Back to Game
        </Link>
      </header>

      <main className="main-content privacy-content">
        <h1 className="privacy-title">Cookies &amp; Local Storage</h1>

        <div className="privacy-text">
          <p><strong>Last updated:</strong> February 2026</p>

          <p>Mosawiki uses a small amount of first-party browser storage to make the daily puzzle work. There are no analytics, advertising or third-party cookies, and nothing is used to profile or track you across sites.</p>

          <h2>Cookie we set</h2>
          <ul>
            <li><strong>mosaic_daily_puzzle</strong> — necessary. Stores today's date and whether you completed or gave up on today's puzzle so it is not shown again on this device. Lifetime: 7 days. Set by this site (first-party), <code>SameSite=Lax</code>, path <code>/</code>.</li>
          </ul>

          <h2>Local storage we use</h2>
          <ul>
            <li><strong>mosaic_article_&lt;title&gt;_&lt;date&gt;</strong> — caches today's Wikipedia article so it loads instantly and stays the same all day. Removed automatically when it is no longer today's.</li>
            <li><strong>mosaic_titles_cache</strong> — the shuffled list of candidate titles for today.</li>
            <li><strong>mosaic_titles_date</strong> — the date the title list belongs to.</li>
          </ul>

          <h2>Categories</h2>
          <p>All of the above are <strong>strictly necessary / functional</strong>: they exist only to run the game. Because no non-essential cookies are set, there is no cookie consent banner to dismiss.</p>

          <h2>Third parties</h2>
          <p>The game fetches content directly from the Wikipedia API and looks up word validity from dictionaryapi.dev. These requests do not set cookies on this site and are not used for advertising or profiling. See the <Link to="/privacy">Privacy Policy</Link> for details.</p>

          <h2>How to clear this data</h2>
          <p>You can delete the cookie and local storage at any time through your browser's site-data settings. Clearing them removes your saved progress for the current day; the game will simply start fresh.</p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
