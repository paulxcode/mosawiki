# Improved Clue Generation Design

## Overview
Move the three clue generators from `src/utils/gameLogic.ts` into a dedicated `src/data/clues.ts` file and improve accuracy — especially the subdomain label.

## New File: src/data/clues.ts
Contains exported functions `buildTimelineClue`, `buildSubdomainClue`, `buildFactChipsClue` and their helpers. `gameLogic.ts` imports from this file.

## Subdomain Improvements
Replace the simplistic category → label mapping with a three-tier approach:

1. **Exact title match** — curated subdomain for specific well-known titles:
   - `"Paris"` → `"European capital"`
   - `"Basketball"` → `"Sport / Team game"`
   - `"Albert Einstein"` → `"Theoretical physicist"`
   - `"World War II"` → `"Global conflict"`
   - `"The Beatles"` → `"Rock band / Music"`
   - `"Mars"` → `"Planet / Solar system"`
   - `"Democracy"` → `"Political system"`
   - `"Dog"` → `"Domestic animal"`
   - `"Solar System"` → `"Celestial bodies"`
   - `"Great Wall of China"` → `"Historical landmark"`
   - `"Internet"` → `"Global network / Technology"`
   - etc. for ~100+ well-known articles

2. **Pattern match** — keywords in the title trigger a subdomain:
   - Contains "River" → `"Waterway / Geography"`
   - Contains "War" → `"Conflict / History"`
   - Contains "Empire" → `"Historical empire"`
   - Contains "Music" → `"Music genre / Culture"`
   - Contains "Mountain" → `"Landform / Geography"`
   - Contains "Revolution" → `"Historical upheaval"`
   - Contains "Ocean" → `"Ocean / Geography"`
   - Contains "Painting" → `"Visual art"`
   - Contains "Football" or "Basketball" etc. → `"Sport"`
   - Contains "DNA" or "Cell" or "Atom" → `"Science / Biology"`
   - Contains "Capitalism" or "Socialism" → `"Political ideology"`
   - Contains "Festival" or "Holiday" → `"Cultural event"`

3. **Category fallback** — same as current if no match:
   - geography → `"Place / region"`
   - science → `"Scientific concept"`
   - history → `"Historical topic"`
   - arts → `"Arts / culture"`
   - technology → `"Technology"`
   - politics → `"Political topic"`
   - biography → `"Person"`
   - general → `"General topic"`

## Timeline Improvements
- Extract years with their surrounding context (5-10 words before and after the year)
- Format as `• 1879: Born in the German Empire`
- Filter out years that are likely non-historical (e.g., part of page numbers, image sizes, coordinates)
- Add fallback patterns for centuries (`19th century`) and decades (`1990s`)

## Fact Chips Improvements
- Add a noise stoplist: `important`, `various`, `including`, `however`, `therefore`, `several`, `according`, `following`, `different`, `related`, `significant`, `numerous`, `various`, `particularly`, `typically`, `approximately`, `essentially`
- Prefer proper nouns (check original capitalization in article text)
- Prefer 5-10 character words (not too short, not too long)
- Still filter words that appear in the article title
- Keep existing frequency filter (appears 2+ times)
- Keep existing fallback if nothing matches

## File Dependency
- `gameLogic.ts` imports `buildTimelineClue`, `buildSubdomainClue`, `buildFactChipsClue` from `data/clues.ts`
- `data/clues.ts` imports `COUNTRY_ARTICLE_TITLES`, `ELEMENT_ARTICLE_TITLES` from `data/vitalArticles.ts`
- `data/clues.ts` imports `COMMON_WORDS` from `gameLogic.ts` (moved to clues.ts or kept shared)

## Files to Modify
- Create: `src/data/clues.ts` — all clue generators + subdomain map + timeline/fact improvements
- Modify: `src/utils/gameLogic.ts` — remove clue functions, import from clues.ts
