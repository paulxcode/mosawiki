import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Footer } from '../components/Footer';

export default function Privacy() {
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
        <h1 className="privacy-title">Privacy Policy</h1>

        <div className="privacy-text">
          <p><strong>Last updated:</strong> February 2026</p>

          <h2>Who we are</h2>
          <p>Mosawiki is an independent, non-commercial daily puzzle operated by Paul Trifan ("we", "us"). Contact: <a href="mailto:trifanpaul99@gmail.com">trifanpaul99@gmail.com</a>.</p>

          <h2>Information We Collect</h2>
          <p>We do not operate a server and we do not maintain any database of user activity. There are no accounts and we do not ask for your name, email or any personal details to play.</p>
          <p>The only data the game stores is kept in your own browser (local storage and one cookie) and never leaves your device:</p>
          <ul>
            <li>Your guess history and revealed words (local storage only)</li>
            <li>Your game progress and completion state for the day (cookie and local storage)</li>
            <li>A cache of today's article so it loads quickly (local storage)</li>
          </ul>
          <p>See the <Link to="/cookies">Cookies &amp; Local Storage</Link> page for the full list. Clearing your browser data removes all of it.</p>

          <h2>How We Use Information</h2>
          <p>We use this locally stored data solely to run the game: restoring your progress and preventing you from replaying the same daily puzzle.</p>

          <h2>Third-Party Services</h2>
          <h3>Wikipedia API</h3>
          <p>Puzzle content is fetched directly from the public Wikipedia API (en.wikipedia.org). Your browser makes these requests, which means Wikipedia's infrastructure receives your IP address and request details in the same way as visiting Wikipedia directly. Content is licensed CC BY-SA 4.0. See the <a href="https://foundation.wikimedia.org/wiki/Policy:Privacy_policy" target="_blank" rel="noopener noreferrer">Wikimedia Privacy Policy</a>.</p>

          <h3>dictionaryapi.dev</h3>
          <p>When you guess a word that is not present in the article, the game checks whether it is a real word using the free dictionaryapi.dev service. That request is sent from your browser and exposes your IP address to that service.</p>

          <h2>Cookies</h2>
          <p>We set one strictly necessary cookie (<strong>mosaic_daily_puzzle</strong>) to remember that you finished or gave up on today's puzzle on this device. We do not use advertising, analytics or tracking cookies, and we do not run any third-party scripts. Full details are on the <Link to="/cookies">Cookies &amp; Local Storage</Link> page.</p>

          <h2>Data Retention and Your Rights</h2>
          <p>All game data is stored locally in your browser and is not accessible to us. You have full control over it: you can review or delete it at any time through your browser settings, which is equivalent to deleting all data we could hold about you. Because we collect no personal data on a server, there is nothing for us to disclose, correct or erase on your behalf.</p>

          <h2>Children's Privacy</h2>
          <p>The service is not directed to children under 13, and we do not knowingly collect personal information from children. Since no personal data is collected, no account or parental consent process is required.</p>

          <h2>Changes to This Policy</h2>
          <p>We may update this policy periodically. Changes will be posted on this page with an updated revision date.</p>

          <h2>Third-Party Links</h2>
          <p>This site links to Wikipedia and other external websites. We are not responsible for the privacy practices of those external sites.</p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
