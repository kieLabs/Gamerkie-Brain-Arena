import type { GameGuide } from '../gameGuides';

export const PART7_GUIDES: Record<string, GameGuide> = {
  'binary-grid-logic': {
    overview: [
      'Binary Grid Logic is an endlessly replayable deductive grid puzzle rooted in classic Takuzu and Binairo logic. Every board asks you to populate every empty cell with either a crisp cyan 0 or a bright amber 1 while obeying three clean mathematical constraints: no three identical digits may appear consecutively in any row or column, every row and column must hold an equal balance of zeros and ones, and no two completed rows or completed columns may ever be identical.',
      'Designed with a unique-seeded procedural backtracking generator, Binary Grid Logic delivers truly unlimited non-repeating levels starting at approachable 4×4 warm-ups (Levels 1–3), expanding into tactical 6×6 matrices (Levels 4–15), and scaling up to deep 8×8 master boards from Level 16 onward.',
      'Real-time rule diagnostics highlight broken triples, overfilled rows, or duplicate lines in soft crimson the instant a contradiction appears, helping you learn clean binary deduction rapidly on both smartphones and desktop browsers.',
    ],
    howToPlay: [
      'Inspect the locked starter digits outlined in slate grey—these fixed anchors cannot be altered.',
      'Tap or click any unlocked dark cell to cycle smoothly between Empty → 0 → 1 → Empty.',
      'Prevent any horizontal or vertical triplet of 000 or 111 anywhere across the grid.',
      'Balance every row and column so each contains exactly half zeros and half ones (two of each on 4×4, three on 6×6, and four on 8×8).',
      'Ensure that no two finished rows match each other exactly, and no two finished columns match each other exactly. Complete the board cleanly to unlock the next unique level.',
    ],
    controls: [
      { input: 'Tap / Click Unlocked Cell', action: 'Cycles the selected square through Empty, 0, and 1.' },
      { input: 'Reveal Cell Button', action: 'Fills one unsolved or incorrect square directly from the verified board solution.' },
      { input: 'Reset Grid Button', action: 'Clears all your placed digits on the current level while preserving starter clues.' },
      { input: 'Prev / Next Level Buttons', action: 'Steps smoothly backward or forward through unlimited unique seeded levels.' },
      { input: 'Fullscreen Toggle', action: 'Expands the binary grid cleanly for comfortable tapping on mobile devices.' },
    ],
    strategies: [
      'Scan immediately for adjacent pairs (00 or 11). Whenever two matching digits sit side by side, both squares flanking that pair MUST hold the opposite digit to block a forbidden triple.',
      'Look for sandwich gaps like 1 _ 1 or 0 _ 0. The single empty cell trapped between two identical digits MUST always take the opposite digit immediately.',
      'Count remaining quotas frequently on 6×6 and 8×8 grids: as soon as a row already holds three 1s on a 6×6 board, every remaining blank in that row is guaranteed to be a 0.',
      'Use the uniqueness rule on tough endgames: if Row 2 is complete (say, 101001) and Row 5 already matches four of its digits with only two blanks left, fill those two blanks in the opposite order of Row 2 so you never create identical rows.',
      'Work systematically from rows with the fewest blanks to rows with the most blanks, letting each forced digit trigger cascading deductions down perpendicular columns.',
    ],
    about: [
      'Binary Grid Logic trains pure Boolean elimination, parity balancing, and pattern comparison without requiring any arithmetic computation. Because every rule is binary and deterministic, players sharpen rapid logical chaining and error spotting.',
      'Each level number feeds a deterministic seeded backtracking generator that guarantees a valid, non-repeating binary Latin-balanced solution every time, ensuring you never hit stale recycled boards even past Level 500.',
    ],
    faqs: [
      {
        question: 'Can the exact same Binary Grid Logic board ever repeat on a later level?',
        answer: 'No. Every level number generates a fresh board from its own unique seed across millions of valid binary grid configurations, scaling smoothly from 4×4 to 6×6 and 8×8.',
      },
      {
        question: 'Can two rows have the exact same digits if they are far apart on the grid?',
        answer: 'No. Even if two rows sit at opposite ends of the board, no two completed rows—and no two completed columns—are allowed to be identical.',
      },
      {
        question: 'Are diagonal triples like three 1s in a diagonal line forbidden?',
        answer: 'No. The no-three-in-a-row rule applies strictly horizontally across rows and vertically down columns—diagonal streaks are completely allowed.',
      },
      {
        question: 'What happens if a puzzle has another mathematically valid solution besides the generator’s original grid?',
        answer: 'The live validator checks all three global Binary Grid rules directly, so any completely valid balanced grid wins the level immediately.',
      },
      {
        question: 'How do I clear a digit I placed by mistake?',
        answer: 'Simply tap the tile again to cycle from 1 back to Empty, or use Reset Grid to clear the entire level back to its locked starter clues.',
      },
    ],
  },

  'inequality-grid-logic': {
    overview: [
      'Inequality Grid Logic brings the celebrated Japanese Futoshiki deduction challenge into an ultra-clean, unlimited-level browser arena. Like a miniature Latin square, every row and every column must hold each digit from 1 through N exactly once—1 to 4 on early 4×4 boards, 1 to 5 on intermediate 5×5 boards, and 1 to 6 on advanced 6×6 matrices.',
      'Between neighboring squares sit glowing amber inequality chevrons (<, >, ∧, and ∨) telling you which adjacent square holds the larger value and which holds the smaller value. Even when very few starting numbers appear on the grid, chaining two or three inequalities together unlocks surprising logical breakthroughs.',
      'Every level is procedurally synthesized from a fresh seeded Latin-square permutation with unique clue layouts, live red conflict alerts for duplicate digits or violated signs, full keyboard entry, and instant Reveal Cell guidance.',
    ],
    howToPlay: [
      'Tap any unlocked dark cell to select it (cyan border). Locked starter digits appear in blue and remain fixed.',
      'Use the numbered keypad below the grid—or keys 1 through 6 on your keyboard—to place a digit into the selected cell.',
      'Satisfy Latin uniqueness: every row and every column must contain each digit from 1 to N without any repeats.',
      'Obey every amber comparison sign between touching cells: < means left is smaller than right, > means left is larger than right, ∧ means top is smaller than bottom, and ∨ means top is larger than bottom.',
      'Eliminate every red conflict highlight and complete all squares to advance smoothly to the next unique level.',
    ],
    controls: [
      { input: 'Tap / Click Unlocked Cell', action: 'Selects that square for digit entry.' },
      { input: 'Keypad Buttons / Keys 1–6', action: 'Enters the chosen digit directly into the active cell.' },
      { input: 'Clear / Backspace / 0', action: 'Erases the digit inside the currently focused cell.' },
      { input: 'Reveal Cell Button', action: 'Fills one unsolved square using the verified solution.' },
      { input: 'Prev / Next Level Buttons', action: 'Navigates freely across unlimited uniquely generated levels.' },
    ],
    strategies: [
      'Hunt immediately for inequality chains! On a 4×4 grid, a chain like A < B < C < D forces the exact values 1, 2, 3, 4 on the spot. Even a 3-cell chain A < B < C on a 4×4 board guarantees A cannot be 3 or 4, and C cannot be 1 or 2.',
      'Check extreme boundary cells next: any square with a sign pointing toward it as the smaller side (like _ < X) can NEVER hold the maximum digit N, while any square on the larger side (like X > _) can NEVER hold 1.',
      'Look for "valley" cells where two or more signs point inward toward a single square—those cells are strong candidates for 1 or 2. Conversely, "peak" cells pointing outward on multiple sides are prime spots for N or N − 1.',
      'Combine starter givens with adjacent signs immediately: if a locked 2 sits right next to a < sign (2 < _), that neighbor is instantly restricted to 3 or higher; if a locked 2 sits next to > (2 > _), that neighbor MUST be 1!',
      'Whenever only one cell remains empty in a row or column, fill it immediately by process of elimination before tackling open chains.',
    ],
    about: [
      'Inequality Grid Logic exercises relational reasoning, transitive ordering, and multi-constraint elimination. Translating relative comparison symbols (<, >) into narrow numeric ranges trains flexible algebraic intuition that benefits both students and analytical professionals.',
      'Because each level derives its Latin square, clue mask, and inequality placements deterministically from its level number, players enjoy an inexhaustible progression of unique puzzles with zero lag or external data loads.',
    ],
    faqs: [
      {
        question: 'What do the vertical ∧ and ∨ arrows between rows mean?',
        answer: 'Think of the narrow tip pointing toward the smaller number: ∧ points upward, meaning the top cell is smaller than the bottom cell; ∨ points downward, meaning the bottom cell is smaller than the top cell.',
      },
      {
        question: 'When do grid sizes increase in Inequality Grid Logic?',
        answer: 'Levels 1–5 play on 4×4 boards (digits 1–4), Levels 6–16 expand to 5×5 boards (digits 1–5), and Level 17 onward challenges you on full 6×6 boards (digits 1–6).',
      },
      {
        question: 'Will the same puzzle ever repeat as I climb levels?',
        answer: 'No. Every level generates a distinct seeded Latin square and fresh inequality layout so each stage presents a brand-new logical challenge.',
      },
      {
        question: 'Why did two cells turn red when neither row has a duplicate number?',
        answer: 'Red highlights trigger both for duplicate row/column digits AND whenever two adjacent digits violate the amber <, >, ∧, or ∨ inequality symbol sitting between them.',
      },
      {
        question: 'Can I play Inequality Grid Logic with a desktop keyboard?',
        answer: 'Yes. Click any unlocked cell, type digits 1–6 directly, and press Backspace or Delete to clear.',
      },
    ],
  },

  'crown-zone-logic': {
    overview: [
      'Crown Zone Logic is an addictive spatial-exclusion puzzle inspired by modern Queens and Star Battle grid challenges. Each vibrant board is divided into organically shaped colored territories. Your task is to place exactly one golden crown (♛) inside every row, every column, and every colored zone—while obeying one strict royal spacing rule: no two crowns may ever touch each other horizontally, vertically, or diagonally.',
      'Scaling organically from welcoming 5×5 kingdoms (Levels 1–5) through 6×6 (Levels 6–14), 7×7 (Levels 15–26), and grand 8×8 realms (Level 27+), every single level uses a seeded non-touching placement solver paired with organic region growth so every kingdom is 100% unique and guaranteed solvable.',
      'A sleek three-state tap cycle (Empty → × exclusion mark → ♛ Crown) lets you systematically rule out impossible squares with zero clutter, backed by live conflict warnings and a smart single-crown Hint button.',
    ],
    howToPlay: [
      'Inspect the colored zones separated by crisp white borders across the N×N board.',
      'Tap any square once to place a helpful × exclusion mark (meaning no crown can sit here). Tap a second time to place a golden Crown (♛), and tap a third time to clear the square back to empty.',
      'Place exactly ONE crown in every horizontal row and ONE crown in every vertical column.',
      'Place exactly ONE crown inside every distinct colored territory.',
      'Keep every crown separated from every other crown—no two crowns may occupy adjacent squares, not even diagonally across a corner. Place all N conflict-free crowns to clear the level!',
    ],
    controls: [
      { input: '1st Tap on Cell', action: 'Places an × mark to cross out impossible cells cleanly.' },
      { input: '2nd Tap on Cell', action: 'Places a golden Crown (♛) on that square.' },
      { input: '3rd Tap on Cell', action: 'Clears the square back to blank.' },
      { input: 'Place 1 Crown Button', action: 'Automatically places one verified crown in an unsolved zone.' },
      { input: 'Prev / Next & Clear Board', action: 'Navigates unlimited unique levels or clears all marks on the active kingdom.' },
    ],
    strategies: [
      'Start with the smallest colored zones! Any single-square zone immediately receives a crown, and any 2-square or 3-square straight zone sitting entirely inside a single row or column instantly eliminates ALL OTHER squares in that same row or column!',
      'Mark × around every placed crown immediately—cross out its entire row, its entire column, its remaining colored zone squares, AND all four diagonal corner neighbors touching it.',
      'Look for "forced overlap" traps: if a 2-cell zone has both squares diagonally touching square X in another zone, then regardless of which of those two cells holds the crown, square X can NEVER hold a crown—mark X with an × right away!',
      'Scan narrow L-shaped or 2-row zones on 7×7 and 8×8 boards: if two distinct colored zones live entirely inside Rows 1 and 2, then those two zones claim both Row 1 and Row 2 completely—meaning no third zone can place its crown in Row 1 or Row 2.',
      'Use × marks liberally before guessing! Clean exclusion marking turns daunting 8×8 boards into effortless domino chains.',
    ],
    about: [
      'Crown Zone Logic develops set-partition logic, spatial neighborhood awareness, and multi-rule constraint satisfaction—combining the elegance of N-Queens geometry with irregular topological zones.',
      'Every level first solves a randomized king-separated permutation across all N rows and columns and then expands connected cellular territories outward from each crown seed, ensuring 100% guaranteed solvability and virtually infinite unique layouts.',
    ],
    faqs: [
      {
        question: 'Can two crowns share the same diagonal line if they are far apart?',
        answer: 'Yes! Unlike classic chess Queens, crowns in Crown Zone Logic only block their 8 immediate surrounding squares (horizontal, vertical, and immediate diagonal neighbors). Two crowns on the same long diagonal are completely legal as long as they do not touch directly.',
      },
      {
        question: 'Do I have to place × marks on every empty square to finish the level?',
        answer: 'No. The × marks are optional visual deduction helpers. Victory triggers the instant all N valid crowns are placed with zero conflicts.',
      },
      {
        question: 'Why did two crowns highlight in red?',
        answer: 'Red highlights alert you whenever two crowns violate a rule—sharing a row, sharing a column, sitting in the same colored zone, or touching each other diagonally or orthogonally.',
      },
      {
        question: 'How big can the kingdom grid grow across levels?',
        answer: 'Kingdoms start at 5×5 (Levels 1–5), expand to 6×6 (Levels 6–14), grow to 7×7 (Levels 15–26), and reach 8×8 from Level 27 onward across unlimited unique maps.',
      },
      {
        question: 'What if I find a valid crown arrangement different from the generator’s original placement?',
        answer: 'The live validator verifies all global row, column, zone, and no-touch rules directly—so any mathematically valid solution wins immediately.',
      },
    ],
  },

  'neon-crate-push': {
    overview: [
      'Neon Crate Push delivers infinite procedural warehouse-pushing strategy inspired by classic Sokoban mechanics—engineered from the ground up so you NEVER run out of fresh rooms and NEVER encounter an impossible trap. Inside each neon grid chamber, your glowing cyan drone must push every amber energy crate onto a green dashed docking pad.',
      'Unlike static Sokoban packs that stall out after 10 or 20 handmade rooms, Neon Crate Push constructs every single level dynamically using a verified reverse-pull generator: starting from all crates docked cleanly on their targets, the engine simulates valid backward pull sequences through connected hallways to scramble the room into a unique, 100% solvable puzzle.',
      'Scaling smoothly from tight 6×6 two-crate vaults up to intricate 8×8 four-crate puzzles, every level features unlimited step-by-step Undo, instant room restarts, Arrow/WASD keyboard movement, mobile swipe gestures, and an ergonomic on-screen D-Pad.',
    ],
    howToPlay: [
      'Guide your glowing cyan explorer orb through the warehouse using Arrow keys, WASD keys, swipe gestures on the board, or the D-Pad buttons below.',
      'Walk directly into an amber crate to push it one square forward—remember you can only PUSH crates, never pull them, and you can push only one crate at a time.',
      'Watch crates turn bright emerald green the moment they slide onto a green dashed docking pad.',
      'Avoid pushing crates into solid corners where no docking pad sits, as crates trapped against two perpendicular walls cannot be pushed back out.',
      'Use Undo (or key Z) to step back anytime, and dock every crate on the map to clear the level and advance to the next unique warehouse.',
    ],
    controls: [
      { input: 'Arrow Keys / W, A, S, D', action: 'Moves your drone and pushes adjacent amber crates through open lanes.' },
      { input: 'Swipe on Grid / On-Screen D-Pad', action: 'Responsive one-thumb directional controls for phones and tablets.' },
      { input: 'Undo Button / Key Z', action: 'Rewinds up to 60 recent moves cleanly whenever a crate hits a deadlock.' },
      { input: 'Restart Room Button', action: 'Resets the current warehouse back to 0 moves for a cleaner optimal run.' },
      { input: 'Prev / Next Level Buttons', action: 'Moves backward or forward across unlimited unique procedural warehouses.' },
    ],
    strategies: [
      'Always inspect corner deadlocks before making your first move! Unless a corner square holds a green docking pad, pushing a crate into a two-wall corner permanently traps it—plan routes that keep open maneuvering space behind every crate.',
      'Never push two crates side-by-side flat against the same solid wall unless both squares are target pads—two adjacent crates pressed flush against a wall lock each other into an unmovable 2×2 block.',
      'Plan the docking order backwards! If one green pad sits deep inside a narrow alcove or corner, dock that deepest pad FIRST so later crates do not block its entrance.',
      'Leave clear corridors around central pillars so your cyan drone can circle around to the opposite side of any crate before pushing it into its final slot.',
      'Take advantage of Undo (Z) aggressively whenever you spot a cleaner pushing order—fewer total moves earn a higher efficiency score and bonus Brain XP.',
    ],
    about: [
      'Warehouse pushing puzzles are renowned in artificial intelligence and cognitive science as PSPACE-complete spatial planning challenges. Solving Neon Crate Push strengthens multi-step look-ahead, deadlock anticipation, and reversible-versus-irreversible move evaluation.',
      'Because our seeded reverse-pull engine checks floor connectivity before placing obstacles and verifies non-trivial scramble distances on every level, every generated chamber from Level 1 to Level 10,000 is uniquely shaped and mathematically guaranteed solvable.',
    ],
    faqs: [
      {
        question: 'Can my drone pull a crate backward if I push it too far?',
        answer: 'No—crates can only be pushed forward. If you accidentally push a crate against a wall, simply tap Undo (or press Z) to step backward immediately.',
      },
      {
        question: 'Can I push two crates at the same time in a line?',
        answer: 'No. Your drone can only push a single crate into an empty floor tile or docking pad directly behind it.',
      },
      {
        question: 'Are all unlimited levels guaranteed to be solvable?',
        answer: 'Yes. Every room is generated backward from a completed goal configuration using legal reverse-pull steps, mathematically proving that a valid forward pushing sequence exists.',
      },
      {
        question: 'How do room sizes and crate counts scale across levels?',
        answer: 'Levels 1–4 feature 2 crates on 6×6 rooms, Levels 5–14 scale up to 3 crates across 6×6 and 7×7 rooms, and Level 15 onward challenges you with 4 crates across spacious 8×8 rooms.',
      },
      {
        question: 'Does any specific crate have to go on a specific green pad?',
        answer: 'No. All crates and docking pads are interchangeable—any arrangement where every amber crate covers a green pad wins the level.',
      },
    ],
  },

  'schulte-focus-grid': {
    overview: [
      'Schulte Focus Grid transforms the classic neuro-cognitive Schulte Table into an escalating unlimited-level attention and peripheral-vision trainer. On every level, a uniquely shuffled matrix of consecutive numbers appears on screen with a highlighted golden anchor tile in the exact center of the board.',
      'Beginning smoothly on rapid 3×3 grids (Levels 1–2) and expanding through 4×4 (Levels 3–6), classic 5×5 tables (Levels 7–14), and elite 6×6 matrices (Level 15+), every single board features a freshly seeded arrangement plus rotating Reverse Focus drills every third level from Level 4 onward—asking you to scan backward from N² down to 1!',
      'A crisp tenth-of-a-second live stopwatch measures your visual search speed against a dynamic Par target time, rewarding clean mistake-free focus runs with top Brain Scores and XP.',
    ],
    howToPlay: [
      'Check the top banner to see whether the active level is Ascending (tap 1 up to N²) or a Reverse Focus Drill (tap N² down to 1).',
      'Fix your gaze softly on the amber-bordered center square rather than darting your eyes wildly across corners.',
      'Use your peripheral vision to spot the next target number displayed beside "Find Next" in the top HUD and tap it cleanly.',
      'Your stopwatch begins automatically on your very first tap—work smoothly without hitting wrong tiles.',
      'Clear the final number to view your exact split time against Par and launch immediately into the next uniquely shuffled level.',
    ],
    controls: [
      { input: 'Tap / Click Number Tile', action: 'Clears the active target number and advances immediately to the next number in sequence.' },
      { input: 'Retry Button', action: 'Resets the timer and mistakes counter so you can beat your Par time on the exact same grid.' },
      { input: 'Prev / Next Level Buttons', action: 'Navigates freely across unlimited uniquely shuffled Schulte grids.' },
      { input: 'Fullscreen Toggle', action: 'Centers the grid at ideal eye-level spacing for authentic peripheral-vision training.' },
      { input: 'Audio Toggle (Top Bar)', action: 'Switches subtle tap feedback chimes on or off.' },
    ],
    strategies: [
      'Resist the urge to scan left-to-right like reading a paragraph! Authentic Schulte Table training works best when you lock your eyes gently on the central amber square and let your peripheral vision expand outward to detect surrounding numbers.',
      'While tapping number 7, already let your outer vision notice where 8 and 9 are sitting—building a 1-step look-ahead cuts 5×5 clear times nearly in half.',
      'Keep your hand slightly outside the center line on mobile touchscreens so your thumb never covers nearby numbers while tapping.',
      'Do not panic on Reverse Focus levels (every 3rd level from Level 4 onward): mentally whisper the descending countdown ("25, 24, 23, 22") so your brain never reverts to searching upward.',
      'Aim for zero mistakes before chasing extreme speed—every wrong tap breaks visual flow and deducts points from your speed bonus.',
    ],
    about: [
      'Originally created by German psychiatrist Walter Schulte to evaluate selective attention and visual search velocity, Schulte Tables are widely used today by speed-readers, pilots, athletes, and students to widen peripheral field awareness and strengthen sustained concentration.',
      'Every level uses a distinct seeded Fisher-Yates shuffle across up to 36! permutations on 6×6 grids, ensuring no layout ever repeats while keeping rendering instantaneous at 60 FPS.',
    ],
    faqs: [
      {
        question: 'Why is the middle square outlined in amber on every grid?',
        answer: 'The amber center tile acts as your focal anchor point. Keeping your eyes resting near that center square while spotting outer numbers trains genuine peripheral vision instead of rapid eye jumping.',
      },
      {
        question: 'When do Reverse Focus levels appear?',
        answer: 'Starting at Level 4, every third level (Levels 6, 9, 12, 15, and onward) switches into a Reverse Focus Drill where you tap from the highest number down to 1.',
      },
      {
        question: 'When does the timer start counting?',
        answer: 'The stopwatch stays at 0.0s until you tap your first number, giving you a calm moment to check whether the level runs ascending or descending.',
      },
      {
        question: 'What is considered a strong clear time on a 5×5 Schulte Table?',
        answer: 'Clearing a 5×5 grid (25 numbers) under 30 seconds is solid, under 20 seconds shows sharp peripheral agility, and experienced speed-readers often finish in 12–15 seconds.',
      },
      {
        question: 'Will I ever see the same number layout twice?',
        answer: 'No. Every level number generates a fresh seeded permutation so every single stage offers a brand-new visual search challenge.',
      },
    ],
  },
};
