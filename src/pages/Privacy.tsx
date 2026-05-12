import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Privacy() {
  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <h1 className="logo">MOSAIC</h1>
        </div>
      </header>

      <main className="main-content privacy-content">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link to="/" className="back-link">
            <ArrowLeft size={18} />
            Back to Game
          </Link>

          <h1 className="privacy-title">Privacy Policy</h1>
          
          <div className="privacy-text">
            <p><strong>Last updated:</strong> May 2025</p>

            <h2>Information We Collect</h2>
            <p>We collect information you provide directly, including:</p>
            <ul>
              <li>Guessed words (stored locally in your browser only)</li>
              <li>Game progress and statistics (stored locally)</li>
              <li>The Wikipedia articles you interact with (from public Wikipedia API)</li>
            </ul>
            <p><strong>We do not collect personal data.</strong> All game data is stored locally on your device.</p>

            <h2>How We Use Information</h2>
            <p>We use information solely to:</p>
            <ul>
              <li>Provide the game functionality</li>
              <li>Display relevant advertisements</li>
              <li>Analyze site usage to improve the service</li>
            </ul>

            <h2>Third-Party Services</h2>
            <h3>Google AdSense</h3>
            <p>We display advertisements through Google AdSense. Google may collect information about your visits to this and other websites to provide relevant advertisements. You can opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">Google Ads Settings</a>.</p>

            <h3>Wikipedia API</h3>
            <p>Our content is sourced from Wikipedia, operated by the Wikimedia Foundation.</p>

            <h2>Cookies</h2>
            <p>We do not use cookies. However, third-party advertisers (Google AdSense) may use cookies to deliver targeted advertisements. You can manage cookie preferences through your browser settings.</p>

            <h2>Data Retention</h2>
            <p>All game data (guessed words, progress) is stored locally in your browser. We do not maintain any server-side database of user activity. Clearing your browser data will remove all local game progress.</p>

            <h2>Your Rights</h2>
            <p>You have the right to:</p>
            <ul>
              <li>Access information stored locally in your browser</li>
              <li>Delete local game data by clearing your browser cache</li>
              <li>Opt out of personalized advertising via Google Ads Settings</li>
            </ul>

            <h2>Contact Us</h2>
            <p>For privacy concerns or questions about this policy:</p>
            <p><strong>Email:</strong> <a href="mailto:trifanpaul99@gmail.com">trifanpaul99@gmail.com</a></p>

            <h2>Changes to This Policy</h2>
            <p>We may update this privacy policy periodically. Changes will be posted on this page with an updated revision date.</p>

            <h2>Third-Party Links</h2>
            <p>This site contains links to Wikipedia and other external websites. We are not responsible for the privacy practices of these external sites.</p>

            <h2>Children's Privacy</h2>
            <p>Our service is not directed to children under 13. We do not knowingly collect information from children under 13.</p>
          </div>
        </motion.div>
      </main>

      <footer className="footer">
        <p>Article content from <a href="https://www.wikipedia.org/" target="_blank" rel="noopener noreferrer">Wikipedia</a> CC BY-SA 4.0</p>
        <div className="footer-links">
          <Link to="/privacy">Privacy Policy</Link>
          <a href="mailto:trifanpaul99@gmail.com">Contact</a>
          <a href="https://github.com/paulxcode/mosawiki" target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
      </footer>
    </div>
  );
}