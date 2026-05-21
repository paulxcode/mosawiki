export const BASE_VITAL_ARTICLE_TITLES = [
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
] as const;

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

export const ELEMENT_ARTICLE_TITLES = [
  'Hydrogen', 'Helium', 'Carbon', 'Nitrogen', 'Oxygen',
  'Gold', 'Silver', 'Iron', 'Uranium', 'Silicon',
] as const;

export const VITAL_ARTICLE_TITLES = [
  ...BASE_VITAL_ARTICLE_TITLES,
  ...COUNTRY_ARTICLE_TITLES,
  ...ELEMENT_ARTICLE_TITLES,
] as const;
