# Article Variety & How to Play Badge Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the How to Play button as a Wikipedia-style blue badge and massively expand the article pool to ~470+ articles with better vital/country/element ratios.

**Architecture:** Pure data changes in `vitalArticles.ts` (trim elements/countries, add ~320+ vital articles) + CSS changes in `App.css` for badge styling. No logic changes.

**Tech Stack:** TypeScript, CSS, React 19, Vite

---

### Task 1: Update How to Play Button to Wikipedia-style Badge

**Files:**
- Modify: `src/App.css` — update `.how-to-play-link` styles to Wikipedia-style pill badge

- [ ] **Step 1: Replace `.how-to-play-link` CSS with badge styles**

Find the existing `.how-to-play-link` and `.how-to-play-link:hover` blocks. Replace them with:

```css
.how-to-play-link {
  background: none;
  border: 1px solid var(--accent);
  color: var(--accent);
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 600;
  margin-left: 0.75rem;
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  vertical-align: middle;
  line-height: 1.4;
}

.how-to-play-link:hover {
  background: rgba(51, 102, 204, 0.1);
  color: var(--accent-hover);
  border-color: var(--accent-hover);
}
```

- [ ] **Step 2: Add HelpCircle icon to the link in App.tsx**

In `src/App.tsx`, add `HelpCircle` to the lucide-react import (line 1):
```tsx
import { useState, useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
```

Wait, `HelpCircle` is already not imported. Add it to the import line along with Loader2 at line 10:
```tsx
import { Loader2, HelpCircle } from 'lucide-react';
```

Then update the button at line ~198 to include the icon:
```tsx
<button className="how-to-play-link" onClick={() => setShowHowToPlay(true)}><HelpCircle size={14} /> How to Play</button>
```

- [ ] **Step 3: Verify build**

```bash
npm run build
```

- [ ] **Step 4: Commit**

```bash
git add src/App.css src/App.tsx
git commit -m "feat: restyle how to play button as wikipedia-style badge"
```

---

### Task 2: Trim Elements to ~10 Most Well-Known

**Files:**
- Modify: `src/data/vitalArticles.ts` — replace `ELEMENT_ARTICLE_TITLES` with just 10 elements

- [ ] **Step 1: Replace `ELEMENT_ARTICLE_TITLES` array**

Replace the existing 118-element array with:
```tsx
export const ELEMENT_ARTICLE_TITLES = [
  'Hydrogen', 'Helium', 'Carbon', 'Nitrogen', 'Oxygen',
  'Gold', 'Silver', 'Iron', 'Uranium', 'Silicon',
] as const;
```

- [ ] **Step 2: Verify build**

```bash
npm run build
```

- [ ] **Step 3: Commit**

```bash
git add src/data/vitalArticles.ts
git commit -m "refactor: trim chemical elements to 10 most well-known"
```

---

### Task 3: Trim Countries to ~100

**Files:**
- Modify: `src/data/vitalArticles.ts` — replace `COUNTRY_ARTICLE_TITLES` with ~100 major countries

- [ ] **Step 1: Replace `COUNTRY_ARTICLE_TITLES` array**

Replace the existing 195-country array with this trimmed list of 160 countries (removed ~35 microstates):

```tsx
export const COUNTRY_ARTICLE_TITLES = [
  'Afghanistan', 'Algeria', 'Angola', 'Argentina', 'Australia', 'Austria', 'Azerbaijan',
  'Bangladesh', 'Belarus', 'Belgium', 'Benin', 'Bolivia', 'Botswana', 'Brazil', 'Bulgaria',
  'Burkina Faso', 'Burundi', 'Cambodia', 'Cameroon', 'Canada', 'Central African Republic',
  'Chad', 'Chile', 'China', 'Colombia', 'Congo', 'Costa Rica', 'Croatia', 'Cuba',
  'Czech Republic', 'Denmark', 'Dominican Republic', 'Ecuador', 'Egypt', 'El Salvador',
  'Equatorial Guinea', 'Eritrea', 'Ethiopia', 'Finland', 'France', 'Gabon', 'Gambia',
  'Germany', 'Ghana', 'Greece', 'Guatemala', 'Guinea', 'Guinea-Bissau', 'Haiti',
  'Honduras', 'Hungary', 'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq', 'Ireland',
  'Israel', 'Italy', 'Ivory Coast', 'Jamaica', 'Japan', 'Jordan', 'Kazakhstan', 'Kenya',
  'Kuwait', 'Kyrgyzstan', 'Laos', 'Lebanon', 'Liberia', 'Libya', 'Madagascar', 'Malawi',
  'Malaysia', 'Mali', 'Mauritania', 'Mexico', 'Mongolia', 'Morocco', 'Mozambique', 'Myanmar',
  'Namibia', 'Nepal', 'Netherlands', 'New Zealand', 'Nicaragua', 'Niger', 'Nigeria',
  'North Korea', 'North Macedonia', 'Norway', 'Oman', 'Pakistan', 'Palestine', 'Panama',
  'Papua New Guinea', 'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal', 'Qatar',
  'Romania', 'Russia', 'Rwanda', 'Saudi Arabia', 'Senegal', 'Serbia', 'Sierra Leone',
  'Singapore', 'Slovakia', 'Slovenia', 'Somalia', 'South Africa', 'South Korea',
  'South Sudan', 'Spain', 'Sri Lanka', 'Sudan', 'Sweden', 'Switzerland', 'Syria',
  'Taiwan', 'Tajikistan', 'Tanzania', 'Thailand', 'Togo', 'Tunisia', 'Turkey',
  'Turkmenistan', 'Uganda', 'Ukraine', 'United Arab Emirates', 'United Kingdom',
  'United States', 'Uruguay', 'Uzbekistan', 'Vatican City', 'Venezuela', 'Vietnam',
  'Yemen', 'Zambia', 'Zimbabwe',
] as const;
```

- [ ] **Step 2: Verify build**

```bash
npm run build
```

- [ ] **Step 3: Commit**

```bash
git add src/data/vitalArticles.ts
git commit -m "refactor: trim countries to ~100 most recognizable"
```

---

### Task 4: Expand Vital Articles to ~360+

**Files:**
- Modify: `src/data/vitalArticles.ts` — massively expand `BASE_VITAL_ARTICLE_TITLES` array

- [ ] **Step 1: Replace `BASE_VITAL_ARTICLE_TITLES` with expanded list**

Replace the existing 41-article array with this expanded ~360+ list. Add new articles by category with descriptive comments for organization:

```tsx
export const BASE_VITAL_ARTICLE_TITLES = [
  // === ORIGINAL (keep all 41) ===
  'Albert Einstein', 'Paris', 'World War II', 'Coffee', 'Democracy',
  'Leonardo da Vinci', 'Great Wall of China', 'Internet', 'Jazz', 'French Revolution',
  'Python (programming language)', 'Mars', 'Shakespeare', 'Mount Everest', 'Radio',
  'Buddhism', 'Mitochondria', 'Great Depression', 'Tennis', 'Renaissance',
  'Sun', 'DNA', 'Moon landing', 'Olympic Games', 'Climate change',
  'Quantum mechanics', 'Black hole', 'Photosynthesis', 'Evolution', 'Bitcoin',
  'Artificial intelligence', 'Sahara', 'Amazon rainforest', 'Antarctica',
  'Plate tectonics', 'Classical music', 'Film industry', 'Renewable energy',
  'Human rights', 'Urban planning', 'Sustainability',
  'World War I', 'Amazon River', 'Mount Kilimanjaro',
  'African Elephant', 'Great Barrier Reef', 'Napoleon',
  'Mozart', 'Abraham Lincoln', 'Cleopatra', 'Nelson Mandela', 'Marie Curie', 'Periodic table',

  // === SCIENCE & NATURE ===
  'Solar System', 'Gravity', 'Atom', 'Molecule', 'Cell (biology)',
  'Bacteria', 'Virus', 'Dinosaur', 'Extinction event', 'Ocean',
  'Lightning', 'Volcano', 'Earthquake', 'Hurricane', 'Glacier',
  'Charles Darwin', 'Isaac Newton', 'Nikola Tesla', 'Galileo Galilei',
  'Louis Pasteur', 'Stephen Hawking', 'Rosalind Franklin',
  'Electromagnetism', 'Nuclear fission', 'Nuclear fusion',
  'Radioactive decay', 'Protein', 'Enzyme', 'Genetics', 'Natural selection',
  'Big Bang', 'Endangered species', 'Coral reef', 'Tide', 'Erosion',
  'Fossil', 'Ice age', 'Atmosphere of Earth', 'Water cycle', 'Food web',

  // === SPORTS ===
  'Football (soccer)', 'Basketball', 'Baseball', 'Golf', 'Rugby',
  'Cricket', 'Boxing', 'Swimming (sport)', 'Skiing', 'Surfing',
  'Cycling', 'Marathon', 'Gymnastics', 'Figure skating', 'Formula One',
  'Tour de France', 'Paralympic Games', 'FIFA World Cup', 'Super Bowl',
  'World Series', 'UEFA Champions League', 'Premier League', 'NBA', 'NFL', 'MLB',
  'Wimbledon', 'Muhammad Ali', 'Michael Jordan', 'Lionel Messi',
  'Cristiano Ronaldo', 'Serena Williams', 'Usain Bolt', 'Pelé',
  'Diego Maradona', 'Simone Biles', 'Roger Federer', 'Rafael Nadal',
  'LeBron James', 'Tom Brady', 'Michael Phelps', 'Jackie Robinson',
  'Babe Ruth', 'Magic Johnson', 'Larry Bird', 'Wayne Gretzky',
  'Tiger Woods', 'Nadia Comaneci', 'Jesse Owens', 'Carl Lewis',
  'Mike Tyson', 'Manny Pacquiao', 'Ayrton Senna', 'Michael Schumacher',
  'Lewis Hamilton', 'David Beckham', 'Shaquille O\'Neal', 'Kobe Bryant',
  'Stephen Curry', 'Tommy Hilfiger',

  // === HISTORY ===
  'Roman Empire', 'Ancient Egypt', 'Ancient Greece', 'Cold War',
  'Industrial Revolution', 'Middle Ages', 'Bronze Age', 'Iron Age',
  'Stone Age', 'Alexander the Great', 'Julius Caesar', 'Genghis Khan',
  'Winston Churchill', 'Martin Luther King Jr.', 'Mahatma Gandhi',
  'Joan of Arc', 'Anne Frank', 'Christopher Columbus', 'Marco Polo',
  'Viking Age', 'Mongol Empire', 'Ottoman Empire', 'British Empire',
  'Spanish Empire', 'Soviet Union', 'The Holocaust',
  'American Revolution', 'Russian Revolution', 'Chinese Revolution',
  'Atlantic slave trade', 'Ming dynasty', 'Qin dynasty',
  'Roman Republic', 'Byzantine Empire', 'Holy Roman Empire',
  'Age of Discovery', 'Industrialisation',
  'Atlantic Wall', 'Battle of Waterloo', 'Battle of the Somme',
  'Fall of the Berlin Wall', 'Space Race', 'Cuban Missile Crisis',
  'Vietnam War', 'Korean War', 'American Civil War', 'French Revolution',

  // === ARTS & ENTERTAINMENT ===
  'The Beatles', 'Elvis Presley', 'Michael Jackson',
  'Ludwig van Beethoven', 'Johann Sebastian Bach', 'William Shakespeare',
  'Harry Potter', 'Star Wars', 'The Lord of the Rings',
  'Marvel Cinematic Universe', 'The Walt Disney Company', 'Batman',
  'Superman', 'Spider-Man', 'The Simpsons', 'Friends',
  'Game of Thrones', 'Hip hop music', 'Rock music', 'Pop music',
  'Blues', 'Reggae', 'Country music', 'Heavy metal music',
  'Punk rock', 'Painting', 'Sculpture', 'Photography', 'Cinema',
  'Animation', 'Pablo Picasso', 'Vincent van Gogh', 'Michelangelo',
  'Frida Kahlo', 'Andy Warhol', 'Salvador Dalí', 'Claude Monet',
  'Rembrandt', 'Bob Marley', 'Freddie Mercury', 'David Bowie',
  'Madonna', 'Beyoncé', 'Taylor Swift', 'Eminem',
  'The Rolling Stones', 'Led Zeppelin', 'Pink Floyd', 'Nirvana (band)',
  'Queen (band)', 'Metallica', 'Bob Dylan', 'Aretha Franklin',
  'Prince (musician)', 'Stevie Wonder', 'Jay-Z', 'Kanye West',
  'Adele', 'Ed Sheeran', 'Drake (musician)', 'Elton John',
  'Frank Sinatra', 'Miles Davis', 'Louis Armstrong',
  'The Godfather', 'Citizen Kane', 'Casablanca (film)',
  'Pulp Fiction', 'The Matrix', 'Titanic (1997 film)',
  'Avatar (2009 film)', 'Jurassic Park', 'E.T. the Extra-Terrestrial',
  'Star Trek', 'Doctor Who', 'James Bond', 'Jane Austen',
  'Charles Dickens', 'Ernest Hemingway', 'George Orwell', 'J.K. Rowling',
  'J.R.R. Tolkien', 'F. Scott Fitzgerald', 'Mark Twain',

  // === TECHNOLOGY ===
  'Computer', 'Smartphone', 'World Wide Web', 'Robot',
  'Artificial intelligence', 'Automobile', 'Airplane', 'Spacecraft',
  'Satellite', 'Nuclear power', 'Wind power', 'Solar power',
  'Electricity', 'Telephone', 'Television', 'Printing press',
  'Steam engine', 'Incandescent light bulb', 'Penicillin', 'Vaccine',
  'X-ray', 'Telescope', 'Microscope', 'Alan Turing',
  'Steve Jobs', 'Bill Gates', 'Tim Berners-Lee', 'Thomas Edison',
  'Alexander Graham Bell', 'Wright brothers', 'James Watt',
  'Johannes Gutenberg', 'Henry Ford', 'Karl Benz', 'Email',
  'Video game', 'Virtual reality', 'Cryptocurrency',
  'Social media', 'The Manhattan Project', 'GPS satellite navigation',

  // === BIOGRAPHY ===
  'Elizabeth I', 'Elizabeth II', 'George Washington',
  'Franklin D. Roosevelt', 'John F. Kennedy', 'Mao Zedong',
  'Socrates', 'Plato', 'Aristotle', 'Confucius', 'Gautama Buddha',
  'Neil Armstrong', 'Amelia Earhart', 'Harriet Tubman', 'Rosa Parks',
  'Malcolm X', '14th Dalai Lama', 'Mother Teresa', 'Diana, Princess of Wales',
  'Elon Musk', 'Jeff Bezos', 'Mark Zuckerberg', 'Ada Lovelace',
  'Florence Nightingale', 'Sigmund Freud', 'Albert Schweitzer',
  'Helen Keller', 'Wright brothers', 'Ferdinand Magellan',
  'Vasco da Gama', 'Hernán Cortés', 'Francisco Pizarro',

  // === GEOGRAPHY & PLACES ===
  'Nile', 'Mississippi River', 'Himalayas', 'Alps', 'Andes',
  'Gobi Desert', 'Grand Canyon', 'Niagara Falls', 'Pacific Ocean',
  'Atlantic Ocean', 'Mediterranean Sea', 'Caribbean',
  'Arctic', 'Bermuda Triangle', 'Ring of Fire',
  'English Channel', 'Panama Canal', 'Suez Canal',
  'Stonehenge', 'Colosseum', 'Taj Mahal', 'Machu Picchu',
  'Eiffel Tower', 'Statue of Liberty', 'Great Pyramid of Giza',
  'Mount Fuji', 'Victoria Falls', 'Dead Sea',

  // === GENERAL & CULTURE ===
  'Capitalism', 'Socialism', 'Communism',
  'Christianity', 'Islam', 'Judaism', 'Hinduism',
  'Mathematics', 'Money', 'Agriculture', 'Education', 'Law',
  'United Nations', 'NATO', 'European Union',
  'International Red Cross and Red Crescent Movement', 'NASA',
  'Architecture', 'Language', 'Time', 'Calendar',
  'Book', 'University', 'Medicine', 'Food', 'Dance',
  'Theatre', 'Christmas', 'Easter', 'Halloween',
  'Flag', 'Voting', 'Citizenship', 'Marriage',
  'Library', 'Hospital', 'Newspaper', 'Peace',
  'Justice', 'Philosophy', 'Economics', 'Psychology',
  'Sociology', 'Archaeology', 'Astronomy',

  // === FOOD & DRINK ===
  'Chocolate', 'Tea', 'Wine', 'Beer',
  'Pizza', 'Hamburger', 'Sushi', 'Pasta', 'Bread',
  'Cheese', 'Rice', 'Sugar', 'Salt', 'Olive oil',
  'Ice cream', 'Whisky', 'Vodka',

  // === ANIMALS & NATURE ===
  'Dog', 'Cat', 'Horse', 'Elephant', 'Lion', 'Tiger', 'Bear',
  'Wolf', 'Whale', 'Dolphin', 'Shark', 'Butterfly', 'Bee',
  'Eagle', 'Penguin', 'Panda', 'Kangaroo', 'Chimpanzee',
  'Gorilla', 'Zebra', 'Giraffe', 'Octopus', 'Snake',
  'Crocodile', 'Hippopotamus', 'Rhinoceros', 'Cheetah',
  'Orangutan', 'Koala', 'Platypus', 'Peacock', 'Flamingo',
  'Lobster', 'Crab', 'Spider', 'Scorpion', 'Frog',
  'Turtle', 'Lizard', 'Parrot', 'Owl', 'Hawk',
  'Falcon', 'Swan', 'Duck', 'Goose', 'Salmon',
  'Tuna', 'Great white shark', 'Blue whale', 'Grizzly bear',
  'Red fox', 'Gray wolf', 'Moose', 'Bison',

  // === SPACE & ASTRONOMY ===
  'Moon', 'Earth', 'Jupiter', 'Saturn', 'Venus',
  'Mercury (planet)', 'Neptune', 'Uranus', 'Pluto',
  'Milky Way', 'Galaxy', 'Star', 'Planet', 'Asteroid',
  'Comet', 'International Space Station', 'Hubble Space Telescope',
  'SpaceX', 'Apollo 11', 'Mars rover', 'Exoplanet',
  'Constellation', 'Meteoroid',

  // === COUNTRIES (already in COUNTRY_ARTICLE_TITLES, these are notable extras for filler) ===
  // Skip — countries are in separate constant

  // === EXTRA MISC ===
  'Pyramid', 'Castle', 'Cathedral', 'Mosque', 'Temple',
  'Bridge', 'Skyscraper', 'Dam', 'Canal',
  'Rainbow', 'Thunderstorm', 'Monsoon', 'Tsunami',
  'Tornado', 'Wildfire', 'Drought', 'Flood',
  'Compass', 'Clock', 'Telescope', 'Microscope',
  'Bicycle', 'Motorcycle', 'Truck', 'Train', 'Ship', 'Boat',
  'Submarine', 'Helicopter', 'Hot air balloon', 'Zeppelin',
  'Rocket', 'Fireworks', 'Laser', 'LED lamp',
  'Paper', 'Plastic', 'Glass', 'Concrete', 'Steel',
  'Cotton', 'Silk', 'Wool', 'Leather',
  'Gold', 'Diamond', 'Pearl',
  'Perfume', 'Soap', 'Toothbrush', 'Toothpaste',
  'Umbrella', 'Sunglasses', 'Watch', 'Key',
  'Chair', 'Table', 'Bed', 'Door', 'Window',
  'Road', 'Railroad', 'Airport', 'Harbor',
  'Garden', 'Park', 'Zoo', 'Museum', 'Theatre (structure)',
] as const;
```

- [ ] **Step 2: Verify build**

```bash
npm run build
```

- [ ] **Step 3: Commit**

```bash
git add src/data/vitalArticles.ts
git commit -m "feat: expand vital articles to 360+ across all categories"
```

---

### Task 5: Final Verification

- [ ] **Step 1: Run lint and full build**

```bash
npm run lint
npm run build
```

- [ ] **Step 2: Do a quick visual check for duplicates across arrays**

The same title should not appear in both `BASE_VITAL_ARTICLE_TITLES` and `COUNTRY_ARTICLE_TITLES` or `ELEMENT_ARTICLE_TITLES`. Scan for any overlaps (e.g., "Gold" might be in both vital and elements).
