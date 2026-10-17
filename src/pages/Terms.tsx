import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Footer } from '../components/Footer';

export default function Terms() {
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
        <h1 className="privacy-title">Terms of Service</h1>

        <div className="privacy-text">
          <p><strong>Last updated:</strong> February 2026</p>

          <h2>Acceptance</h2>
          <p>By using Mosawiki ("the site"), you agree to these terms. If you do not agree, do not use the site.</p>

          <h2>Use of the Service</h2>
          <p>Mosawiki is a free, non-commercial puzzle game offered for personal entertainment. There are no user accounts. You agree not to:</p>
          <ul>
            <li>Use the site for any unlawful purpose</li>
            <li>Attempt to disrupt, overload or gain unauthorized access to the site or its dependencies</li>
            <li>Scrape, bulk-download or automate requests against the site or the third-party APIs it uses in a way that violates those providers' terms</li>
            <li>Copy or redistribute the site's code without complying with its license (see the GitHub repository)</li>
          </ul>

          <h2>Content</h2>
          <p>Puzzle content is drawn from Wikipedia and its contributors and is available under the <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">Creative Commons Attribution-ShareAlike 4.0</a> license. The Mosawiki name, design and source code are the operator's own work. Wikipedia is a trademark of the Wikimedia Foundation; Mosawiki is not affiliated with or endorsed by the Wikimedia Foundation.</p>

          <h2>Availability and Changes</h2>
          <p>The site is provided as-is and may change, break or be discontinued at any time without notice. Puzzles are generated automatically and may occasionally contain content that is inaccurate, incomplete or inappropriate.</p>

          <h2>Disclaimer of Warranties</h2>
          <p>The site is provided "as is" and "as available" without warranties of any kind, express or implied, including fitness for a particular purpose and non-infringement.</p>

          <h2>Limitation of Liability</h2>
          <p>To the maximum extent permitted by law, the operator is not liable for any indirect, incidental or consequential damages arising from your use of the site. Nothing in these terms excludes liability that cannot be excluded under applicable law.</p>

          <h2>Governing Law</h2>
          <p>These terms are governed by the laws of Romania, without prejudice to mandatory consumer protections in your country of residence.</p>

          <h2>Contact</h2>
          <p>Operator: Paul Trifan. Questions about these terms: <a href="mailto:trifanpaul99@gmail.com">trifanpaul99@gmail.com</a>.</p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
