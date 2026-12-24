import type { GameGuide } from '../gameGuides';

export const PART6_GUIDES: Record<string, GameGuide> = {
  'hidden-word-hunter': {
    overview: [
      'Hidden Word Hunter modernizes the timeless word-search puzzle into a crisp, zero-lag 10×10 interactive grid powered by a dynamic multi-directional placement engine. Every round conceals seven themed English vocabulary words oriented horizontally, vertically, backward, or cleanly along 45-degree diagonals inside a dense canopy of decoy letters.',
      'Four distinct thematic decks—Cosmos, Science, Nature, and Tech—keep every board engaging and educational, shuffling fresh words and fresh letter coordinates every single time you tap Fresh Board so no two grids ever look alike.',
      'Designed specifically for effortless input on both smartphones and desktop browsers, Hidden Word Hunter supports smooth drag-sweeping across letters AND precise two-tap selection (tap the first letter, then tap the final letter), eliminating accidental diagonal slips completely.',
    ],
    howToPlay: [
      'Choose your preferred vocabulary theme—Cosmos, Science, Nature, or Tech—from the top control bar.',
      'Review the seven target words displayed in the pill badges directly above the 10×10 letter matrix.',
      'Scan the grid to spot any target word running left-to-right, right-to-left, top-to-bottom, bottom-to-top, or diagonally.',
      'Press and drag cleanly from the word’s first letter to its last letter—or simply tap the first letter and then tap the last letter.',
      'Found words highlight permanently in glowing emerald and strike through in the word bank. Locate all seven hidden words to clear the board and collect Brain XP.',
    ],
    controls: [
      { input: 'Press & Drag Across Letters', action: 'Highlights a straight horizontal, vertical, or 45-degree diagonal word selection.' },
      { input: 'Tap First Letter → Tap Last Letter', action: 'Precision two-tap alternative ideal for smaller mobile screens.' },
      { input: 'Theme Selector Buttons', action: 'Generates a fresh 10×10 puzzle drawn from Cosmos, Science, Nature, or Tech vocabularies.' },
      { input: 'Reveal First Letter Button', action: 'Outlines the starting square of one remaining unfound word in glowing amber.' },
      { input: 'Fresh Board Button', action: 'Rebuilds a brand-new randomized layout within your active theme.' },
    ],
    strategies: [
      'Hunt for rare anchor letters first! Letters like Q, Z, X, K, Y, and V stand out immediately against common vowels (E, A, O, R, S, T). If you are hunting for QUASAR, ENZYME, or GALAXY, scan purely for the Q, Z, or X.',
      'Look for double-letter pairs such as LL in VALLEY, MM in SUMMIT, or FF in BUFFER. Your visual cortex detects identical adjacent glyphs dramatically faster than scanning whole words.',
      'Scan row by row systematically when only one or two words remain. Hold the first two letters of the missing word (e.g., "OR" for ORBIT) in mind and sweep left to right across each row.',
      'Always check diagonals around every candidate starting letter—diagonal words often hide right in plain sight in the center of the 10×10 grid.',
      'Remember that words can share overlapping letters! An already-green emerald letter from a found word can still serve as a crossroads for a perpendicular or diagonal hidden word.',
    ],
    about: [
      'Hidden Word Hunter actively exercises selective visual scanning, orthographic pattern recognition, and sustained attention. Navigating cluttered letter fields trains your eyes to suppress irrelevant noise while rapidly locking onto structured letter sequences.',
      'Every grid validates clean straight-line geometry in both forward and reverse directions, so dragging from the last letter back to the first letter registers smoothly without forcing rigid directional habits.',
    ],
    faqs: [
      {
        question: 'Can hidden words overlap and share a common letter on the board?',
        answer: 'Yes. Just like classic printed word searches, intersecting words frequently cross over a shared letter.',
      },
      {
        question: 'Does it matter whether I drag from the start of a word or from the end backward?',
        answer: 'No. Hidden Word Hunter checks both forward and reverse spellings along your highlighted line so either direction completes the word cleanly.',
      },
      {
        question: 'Can I select words without dragging on a small smartphone screen?',
        answer: 'Yes! Tap the first letter of the word to set an anchor, then simply tap the final letter of that word to lock it in automatically.',
      },
      {
        question: 'Are the puzzles fixed or newly generated each time?',
        answer: 'Every grid is dynamically generated on demand with newly picked words, random directions, and fresh filler letters.',
      },
      {
        question: 'What does the Reveal First Letter hint highlight?',
        answer: 'It highlights the exact starting tile of one unfound word in amber so you can trace outward from that anchor to discover the full word yourself.',
      },
    ],
  },

  'anagram-word-twist': {
    overview: [
      'Anagram Word Twist tests verbal agility and rapid lexical recall by scrambling crisp, meaningful English words into shuffled glowing letter tiles. Your objective is to reconstruct the original word cleanly before the timer runs out—or at your own relaxed pace in Endless mode.',
      'With a hand-curated forty-word scientific, logical, and everyday vocabulary bank spanning five to eight letters—including words like NEURON, PARADOX, SOLSTICE, ECLIPSE, and COMPASS—every round pairs a clean scrambled puzzle with an optional plain-English clue, a single-letter Reveal helper, and instant tile reshuffling.',
      'In 75s Blitz mode, every solved anagram awards +5 bonus seconds back onto your countdown clock and builds a streak multiplier, turning vocabulary mastery into an exhilarating flow state.',
    ],
    howToPlay: [
      'Select 75s Blitz (timed high-score sprint) or Endless Relaxed (untimed practice) and tap Start Word Twist.',
      'Inspect the scrambled cyan letter tiles across the bottom row and spot familiar English prefixes, suffixes, or root combinations.',
      'Tap tiles in order—or simply type letters directly on your physical keyboard—to fill the dashed purple answer slots above.',
      'Tap any filled slot (or press Backspace) to pull a letter back out if you want to rearrange your guess.',
      'When all slots are filled with the exact word, the board flashes green, adds bonus time in Blitz mode, and deals your next anagram automatically.',
    ],
    controls: [
      { input: 'Tap Letter Tiles / Keyboard A–Z', action: 'Moves the matching available letter into the next empty answer slot.' },
      { input: 'Tap Filled Slot / Backspace', action: 'Removes a placed letter back into the scrambled pool.' },
      { input: 'Shuffle Button', action: 'Re-randomizes the remaining tiles to give your brain a fresh visual angle.' },
      { input: 'Clue & Reveal Letter Buttons', action: 'Shows the word’s definition hint or locks the next exact letter into place.' },
      { input: 'Skip Button', action: 'Moves immediately to a fresh word without waiting out the clock.' },
    ],
    strategies: [
      'Tap the Shuffle button early whenever a scrambled cluster looks completely unrecognizable! A single visual rearrangement often breaks mental fixation and makes the hidden word pop out instantaneously.',
      'Spot high-frequency consonant blends and suffixes first: look for -ION, -ING, -ER, -AL, -IC, -UM, or blends like PR-, ST-, GR-, TR-, and CH-. Mentally snapping two or three letters into one chunk shrinks a 7-letter puzzle into a simple 4-chunk scramble.',
      'Separate vowels from consonants in your mind. Counting the vowels (A, E, I, O, U) immediately tells you how many syllables the word likely has.',
      'Use the Clue button strategically in 75s Blitz mode—spending a small point adjustment to grab the definition clue is far better than burning 15 seconds staring at a tough 8-letter anagram.',
      'Desktop players can fly through rounds dramatically faster by typing directly on the keyboard rather than clicking individual tiles.',
    ],
    about: [
      'Anagram solving activates orthographic flexibility, mental lexicon retrieval, and working-memory manipulation. Because your mind must hold letter inventories while testing phonetic combinations silently, anagram drills are a premier exercise for verbal fluency.',
      'Our scramble function explicitly guarantees that every generated tile order differs from the true answer, and keyboard listeners intelligently consume only unused tiles so duplicate letters behave predictably every time.',
    ],
    faqs: [
      {
        question: 'Can I type answers directly using my computer keyboard?',
        answer: 'Yes! Typing any available letter places it immediately into the next answer slot, and Backspace removes the rightmost letter.',
      },
      {
        question: 'What happens when I fill all slots with the wrong word?',
        answer: 'The answer tray flashes red briefly, clears your attempt back to the pool so you can retry immediately, and resets your active streak counter.',
      },
      {
        question: 'How does the Reveal Letter hint behave if I already typed a wrong letter?',
        answer: 'Reveal Letter automatically preserves any correct prefix you already entered, clears misplaced trailing letters, and snaps the next verified letter into position.',
      },
      {
        question: 'Does solving a word add extra time in 75s Blitz mode?',
        answer: 'Yes. Every solved word injects +5 bonus seconds back into your countdown timer (capped at 75 seconds) to reward fast streaks.',
      },
      {
        question: 'What if I prefer solving anagrams calmly without a countdown clock?',
        answer: 'Switch to Endless Relaxed mode in the top toolbar to practice unlimited words with zero time pressure while still earning Brain XP.',
      },
    ],
  },

  'color-clash-reflex': {
    overview: [
      'Color Clash Reflex brings the famous Stroop interference phenomenon into a crisp, high-speed 45-second cognitive reflex drill. When the word "BLUE" flashes across the screen painted in bright RED ink, your brain’s automatic reading reflex collides head-on with your visual color perception—creating a vivid split-second mental traffic jam.',
      'In Classic Ink mode (4 colors: Red, Blue, Green, Yellow), your mission is to ignore the printed letters completely and tap the ink color as fast as possible. When you are ready for an elite executive-function challenge, switch to Rule-Shift Pro (5 colors adding Purple), where the prompt badge dynamically alternates between MATCH THE INK COLOR and MATCH THE WRITTEN WORD!',
      'Every unbroken six-hit streak boosts your score multiplier up to 4x, while rushed mistakes reset your streak and trim 2 seconds off the clock, rewarding crisp self-control over frantic clicking.',
    ],
    howToPlay: [
      'Choose Classic Ink (4 Colors) or Rule-Shift Pro (5 Colors with alternating rules) and tap Start Reflex Test.',
      'Check the glowing rule pill directly above the giant word ("MATCH THE INK COLOR" or "MATCH THE WRITTEN WORD").',
      'Tap the matching color button below—or press keyboard number keys 1 through 5—as rapidly and accurately as you can.',
      'Build consecutive hits to climb from 1x up to a 4x point multiplier across the 45-second sprint.',
      'Finish the countdown to review your total score, hits, and precision accuracy percentage.',
    ],
    controls: [
      { input: 'Color Buttons / Keys 1–5', action: 'Submits your chosen color response instantly.' },
      { input: 'Classic Ink Mode Button', action: 'Starts a 45-second pure ink-color Stroop sprint across 4 primary hues.' },
      { input: 'Rule-Shift Pro Mode Button', action: 'Starts a 45-second 5-color drill that dynamically switches between Ink and Word rules.' },
      { input: 'Run Again Button', action: 'Resets the 45-second timer immediately after your session summary.' },
      { input: 'Sound Toggle (Top Bar)', action: 'Mutes or enables crisp hit/miss audio feedback.' },
    ],
    strategies: [
      'Soften your visual focus slightly during Classic Ink mode! Looking slightly above or through the middle of the giant word lets your eyes register the color blob immediately before your language centers finish reading the word.',
      'Avoid whispering the printed word silently in your head. If you subvocalize anything, whisper ONLY the ink hue.',
      'In Rule-Shift Pro mode, train your eyes to glance at the colored pill badge FIRST (cyan = INK, amber = WORD) before ever looking at the giant letters underneath. Anchoring to the pill’s color prevents rule-switch blunders.',
      'Find a sustainable cadence instead of smashing keys impulsively—each error costs both 2 seconds on the clock AND your active streak multiplier.',
      'On desktop, memorize the fixed key positions (1 = Red, 2 = Blue, 3 = Green, 4 = Yellow, 5 = Purple) so your fingers react cleanly without glancing down at the labels.',
    ],
    about: [
      'First documented by psychologist John Ridley Stroop in 1935, the color-word interference task remains a cornerstone benchmark for inhibitory control, selective attention, and cognitive flexibility—specifically the prefrontal cortex’s ability to override ingrained automatic habits.',
      'Color Clash Reflex intentionally weights prompts toward a 75% incongruent mismatch rate so players consistently experience genuine interference rather than overly easy congruent matches.',
    ],
    faqs: [
      {
        question: 'Why does Color Clash Reflex feel noticeably harder than reading normal text?',
        answer: 'Because skilled readers process written words automatically faster than naming colors. Suppressing that automatic reading reflex requires active executive control from the brain.',
      },
      {
        question: 'What is the difference between Classic Ink and Rule-Shift Pro?',
        answer: 'Classic Ink uses 4 colors and always asks for the font ink color, while Rule-Shift Pro expands to 5 colors and unpredictably alternates between asking for the ink color and asking for the written word.',
      },
      {
        question: 'Are the color buttons fixed in the same order every round?',
        answer: 'Yes. Keeping button positions and keys 1–5 consistent allows you to measure pure Stroop interference speed rather than hunting around a shuffled keyboard.',
      },
      {
        question: 'Does a wrong tap end the game immediately?',
        answer: 'No. A mistake resets your active streak multiplier and deducts 2 seconds from the remaining timer, letting you recover immediately.',
      },
      {
        question: 'Can I play Color Clash Reflex comfortably on mobile?',
        answer: 'Yes. Large color-bordered tap targets with circular color swatches are spaced cleanly for fast two-thumb tapping on phones.',
      },
    ],
  },

  'chroma-odd-spotter': {
    overview: [
      'Chroma Odd Spotter sharpens visual discrimination and rapid peripheral scanning as you hunt for a single subtle outlier hidden inside an expanding matrix of identical tiles. Starting gently on an instant-read 2×2 square, each accurate tap boosts your level, adds +2 seconds to the countdown clock, and expands the board through 3×3, 4×4, 5×5, and dense 6×6 grids.',
      'In Color Shade Mode, every tile shares the exact same hue while one single square shifts slightly in lightness—starting with a bold contrast at Level 1 and tightening down to razor-thin professional color-grading precision beyond Level 12.',
      'For players who want a distinct perceptual workout—or for complete colorblind accessibility—Shape Outlier Mode swaps shade differences for crisp geometric glyph contrasts (such as ◆ vs ◇, ★ vs ✦, or ⬢ vs ⬡) inside the same high-speed expanding arena.',
    ],
    howToPlay: [
      'Select Color Shade Mode or Shape Outlier Mode from the top control bar and tap Start Spotting.',
      'Scan the square grid to locate the single tile that differs slightly in brightness (Color mode) or geometric silhouette (Shape mode).',
      'Tap or click that outlier tile immediately to advance one level, score escalating points, and gain +2 bonus seconds on the clock.',
      'Avoid reckless guessing: tapping a normal tile highlights it in red and subtracts 3 seconds from your remaining time.',
      'Push your level as high as possible before the 45-second timer hits zero—at timeout, the final hidden outlier highlights in white so you never leave wondering where it hid.',
    ],
    controls: [
      { input: 'Tap / Click Outlier Tile', action: 'Clears the active grid, adds +2 seconds, and advances to the next level.' },
      { input: 'Color Shade Mode Button', action: 'Starts a 45-second run testing fine luminance and shade sensitivity.' },
      { input: 'Shape Outlier Mode Button', action: 'Starts a 45-second run testing rapid geometric symbol discrimination.' },
      { input: 'Play Again Button', action: 'Resets to Level 1 with a fresh 45-second clock.' },
      { input: 'Fullscreen Toggle', action: 'Maximizes tile size and removes visual glare around the grid.' },
    ],
    strategies: [
      'Avoid staring intensely at one single tile in Color Shade Mode! Instead, pull your gaze back slightly to view the entire square as one unified patch—your peripheral vision is actually more sensitive to subtle brightness edges than your tight central focus.',
      'Tilt or brighten your screen slightly if playing on a dim phone indoors; clean screen brightness makes subtle HSL luminance deltas dramatically easier to detect past Level 12.',
      'In Shape Outlier Mode on 5×5 and 6×6 grids, scan quadrant by quadrant (top-left, top-right, bottom-left, bottom-right) rather than looping randomly over the same center tiles.',
      'Maintain a steady rhythm—because every hit refunds +2 seconds (up to 45s), accurate mid-speed clears keep your timer full while erratic misclicks bleed 3 seconds each.',
      'Alternate between Color Shade Mode and Shape Outlier Mode during the same session to train both chromatic sensitivity and fine contour recognition.',
    ],
    about: [
      'Visual outlier detection challenges pre-attentive pop-out perception and rapid saccadic eye scanning—skills relied upon by graphic designers, photographers, quality inspectors, and competitive gamers.',
      'Colors are procedurally generated in perceptual HSL space with smooth level-scaled luminance decay, ensuring an approachable ramp early on followed by an authentic pro-level threshold in higher rounds.',
    ],
    faqs: [
      {
        question: 'How large does the grid grow in Chroma Odd Spotter?',
        answer: 'The board scales cleanly from 2×2 (Levels 1–2) to 3×3 (Levels 3–5), 4×4 (Levels 6–10), 5×5 (Levels 11–16), and a full 6×6 grid (Level 17 and beyond).',
      },
      {
        question: 'Is Chroma Odd Spotter playable for colorblind users?',
        answer: 'Yes! Switch to Shape Outlier Mode in the top bar to play using high-contrast geometric symbol pairs instead of subtle color shade shifts.',
      },
      {
        question: 'What happens if I run out of time before finding the outlier?',
        answer: 'When the clock hits zero, the final outlier tile is highlighted clearly with a bright white border so you can see exactly where it was hidden.',
      },
      {
        question: 'Does the color shift ever become completely invisible (0% difference)?',
        answer: 'No. The luminance delta narrows steadily as your level rises but enforces a minimum visible contrast floor so every board remains genuinely solvable.',
      },
      {
        question: 'Why does a wrong tap cost 3 seconds instead of ending the game?',
        answer: 'A 3-second penalty discourages random rapid tapping while still giving skilled players a chance to recover and keep pushing their streak.',
      },
    ],
  },

  'torch-labyrinth-escape': {
    overview: [
      'Torch Labyrinth Escape plunges you into procedurally generated neon labyrinths where every floor is freshly carved by a recursive-backtracking maze algorithm—guaranteeing one hundred percent connectivity with zero unsolvable traps and infinite replayability.',
      'In signature Torchlight Mode, a warm golden cone of light illuminates only the corridors immediately surrounding your explorer, while distant passages fade into atmospheric darkness (leaving faint traces of halls you have already visited). Prefer a pure birds-eye strategy puzzle? Toggle Full Map Mode at any moment to view the entire labyrinth cleanly.',
      'Starting on an approachable 7×7 maze on Floor 1 and expanding steadily up to sprawling 15×15 labyrinths on deeper floors, the game supports desktop Arrow/WASD controls, touchscreen swipe gestures, an ergonomic on-screen D-Pad, and a live BFS shortest-path Flare Hint whenever a dark fork stumps you.',
    ],
    howToPlay: [
      'Begin at the top-left entrance of the labyrinth as the glowing golden orb.',
      'Move step by step through open corridors using Arrow keys, WASD keys, swiping directly on the maze, or tapping the on-screen D-Pad buttons.',
      'Toggle between Torchlight Mode (limited visibility fog-of-war for bonus points) and Full Map Mode anytime from the top bar.',
      'Explore forks and remember visited hallways to navigate steadily toward the glowing green Exit Portal in the bottom-right corner.',
      'Reach the green portal to score Brain XP and descend immediately into the next larger labyrinth floor.',
    ],
    controls: [
      { input: 'Arrow Keys / W, A, S, D', action: 'Moves your explorer one cell Up, Down, Left, or Right through open passages.' },
      { input: 'Swipe on Maze / On-Screen D-Pad', action: 'Smooth mobile-friendly directional movement without accidental scrolling.' },
      { input: 'Torchlight / Full Map Toggle', action: 'Switches between atmospheric limited-vision fog-of-war and full maze visibility.' },
      { input: 'Flare Hint Button', action: 'Calculates the shortest BFS path from your exact position and lights the next 5 optimal steps in cyan.' },
      { input: 'New Maze Button', action: 'Carves a brand-new procedural labyrinth at your current floor size.' },
    ],
    strategies: [
      'Use the classic Right-Hand Wall Follower rule whenever Torchlight darkness feels disorienting! Because every generated floor is a "perfect" simply-connected maze with no isolated islands, keeping one imaginary hand constantly touching the right-hand wall is mathematically guaranteed to lead you to the exit.',
      'Watch the faint slate shading of previously visited corridors! When you backtrack out of a dead end in Torchlight Mode, those dimly lit footprints immediately remind you not to re-enter that branch.',
      'Remember that the Exit Portal ALWAYS sits in the bottom-right corner—when choosing between two unexplored forks, biasing downward and rightward often cuts steps dramatically.',
      'In Full Map Mode, trace backwards from the green bottom-right portal toward your golden orb—working backward often reveals long dead-end traps much faster than tracing forward.',
      'Use Flare Hint sparingly if you get turned around on 13×13 or 15×15 floors; it dynamically reroutes from wherever you stand rather than forcing you back to the start.',
    ],
    about: [
      'Torch Labyrinth Escape trains spatial orientation, cognitive mapping, and landmark memory. Navigating limited-visibility environments forces the brain’s hippocampal spatial system to stitch local visual glimpses into a coherent global mental map.',
      'Every floor is built instantaneously via an iterative depth-first recursive backtracker paired with an exact breadth-first search (BFS) pathfinder for hints, ensuring zero recursion-depth crashes and silky-smooth performance on every device.',
    ],
    faqs: [
      {
        question: 'Is every procedurally generated maze guaranteed to have a path to the exit?',
        answer: 'Yes. The recursive-backtracking spanning-tree algorithm connects every single cell in the grid, guaranteeing a clean, unobstructed path from top-left to bottom-right every time.',
      },
      {
        question: 'Does playing in Torchlight Mode award more points than Full Map Mode?',
        answer: 'Yes. Completing a floor with Torchlight Mode enabled awards an extra fog-of-war completion bonus on top of your floor and step efficiency score.',
      },
      {
        question: 'How big do the mazes get as I progress to higher floors?',
        answer: 'Mazes expand progressively every two floors—from 7×7 on Floors 1–2 up through 9×9, 11×11, 13×13, and full 15×15 labyrinths on Floor 9 and onward.',
      },
      {
        question: 'What does the Flare Hint button show?',
        answer: 'Flare Hint runs an instant shortest-path solver from your current coordinates and illuminates the next 5 optimal tiles in glowing cyan, even through Torchlight darkness.',
      },
      {
        question: 'Can I play Torch Labyrinth Escape smoothly with one thumb on a phone?',
        answer: 'Yes. You can either swipe directly across the maze board or tap the responsive on-screen directional D-Pad underneath the grid.',
      },
    ],
  },
};
