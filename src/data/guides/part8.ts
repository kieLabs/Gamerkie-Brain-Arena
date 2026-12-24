import type { GameGuide } from '../gameGuides';

export const PART8_GUIDES: Record<string, GameGuide> = {
  'route-path-recall': {
    overview: [
      'Route Path Recall is a crisp sequential-spatial memory game where your eyes follow an animated glowing trail winding across a dark neon grid from Start (S) to End (E). The moment the animation completes, the illuminated trail vanishes—leaving only the Start anchor and inviting you to retrace the exact path step by step from memory.',
      'Every single level uses a seeded self-avoiding random walk that never crosses back over itself, scaling organically from approachable 5-step paths on 4×4 grids (Levels 1–5) to twisting 5×5 corridors (Levels 6–14) and intricate 6×6 routes up to 16 steps long on advanced levels.',
      'Paired with rising Web Audio musical notes that pitch upward with every step of the route, plus two tactical Replay Path charges per level, Route Path Recall engages both visual trajectory memory and auditory rhythm simultaneously.',
    ],
    howToPlay: [
      'Press Watch Route to launch the animated trail on the active level.',
      'Follow the bright cyan head carefully as it snakes orthogonally from Start (S) to End (E), noting each 90-degree turn.',
      'Once the trail hides, tap each adjacent square along the remembered route in exact step-by-step order starting immediately after S.',
      'Watch numbered cyan breadcrumbs confirm each accurate step as you reconstruct the trail.',
      'Reach the exact final tile E cleanly to clear the level and unlock the next unique procedural route.',
    ],
    controls: [
      { input: 'Tap / Click Grid Tile', action: 'Places the next sequential step along your remembered path during recall.' },
      { input: 'Watch Route / Retry Level', action: 'Plays or restarts the current level’s route animation.' },
      { input: 'Replay Path Button (2 per level)', action: 'Re-animates the current route from start to finish if you lose track of a turn.' },
      { input: 'Prev / Next Level Buttons', action: 'Moves smoothly across unlimited unique seeded routes.' },
      { input: 'Fullscreen Toggle', action: 'Expands grid tiles for comfortable finger tapping on mobile screens.' },
    ],
    strategies: [
      'Encode the route as directional turns rather than isolated grid coordinates! Silently reciting "Right-Right-Up-Left-Up-Right" converts a 10-tile trail into a compact verbal rhythm.',
      'Chunk longer 5×5 and 6×6 routes into recognizable geometric letters or bends—such as "U-hook at bottom, staircase up right, L-turn to top"—to hold 12+ steps effortlessly in working memory.',
      'Pay special attention to the final two tiles near E! Players frequently remember the opening half accurately and hesitate at the very last corner.',
      'If a route twists tightly around the center, use one of your two Replay Path charges specifically to verify the second half while leaving the first half on autopilot.',
      'Keep your audio enabled: the ascending musical pitch scale provides an instant rhythmic cue for how many total steps remain in the route.',
    ],
    about: [
      'Route Path Recall trains egocentric and allocentric spatial sequencing—the exact cognitive pathway used when remembering turn-by-turn street directions, dance choreography, or multi-step diagram workflows.',
      'Because every route is constructed dynamically by a unique-seeded self-avoiding walk generator, no two levels share the same trail geometry even across hundreds of stages.',
    ],
    faqs: [
      {
        question: 'Can a route ever move diagonally between squares?',
        answer: 'No. Every step moves strictly orthogonally (Up, Down, Left, or Right) to an adjacent neighboring square.',
      },
      {
        question: 'Do I need to tap the starting tile S first?',
        answer: 'No. The starting tile S is already locked in as Step 1—simply begin tapping Step 2 (the first tile immediately after S) and continue along the trail.',
      },
      {
        question: 'What happens if I tap one wrong square?',
        answer: 'The round highlights your mistake in red and displays the full numbered correct trail in amber so you can instantly see where you turned early or late before retrying.',
      },
      {
        question: 'Can a path cross over the same tile twice?',
        answer: 'No. The self-avoiding walk generator guarantees every tile along the route is visited at most once.',
      },
      {
        question: 'How long do the routes grow on higher levels?',
        answer: 'Routes start at 5 tiles on Level 1 and grow steadily with every two levels across 4×4, 5×5, and 6×6 boards for unlimited replayability.',
      },
    ],
  },

  'reverse-echo-sequence': {
    overview: [
      'Reverse Echo Sequence puts a powerful working-memory twist on classic digit-span recall. Instead of merely repeating back what you just saw, your brain must hold a freshly flashed sequence of neon digits in mind, mentally flip the entire list backwards, and enter every single digit from LAST to FIRST.',
      'Starting gently at 3 digits on Level 1 and climbing steadily across 4, 5, 6, and up to 12 digits on elite levels, every stage generates a unique non-repeating seeded digit stream paired with distinct musical pitch tones—ensuring fresh sequences on every single level without repetition.',
      'Clean desktop keyboard entry (keys 1–9), large responsive mobile keypad buttons, and an optional one-time Hear Again replay make Reverse Echo Sequence a razor-sharp daily working-memory benchmark.',
    ],
    howToPlay: [
      'Press Start Level to watch the sequence of digits flash one by one inside the central purple stage.',
      'Listen to the distinct musical pitches and hold the digits in order as they appear.',
      'When the banner switches to "Type the sequence BACKWARDS", tap the digits on the 1–9 keypad (or press keys 1–9) starting with the VERY LAST digit you saw and ending with the VERY FIRST digit.',
      'For example, if the screen flashed 4 → 8 → 2 → 7, you must enter 7 → 2 → 8 → 4.',
      'Complete the reversed stream accurately to score Brain XP and advance immediately to the next unique level.',
    ],
    controls: [
      { input: '1–9 Keypad / Number Keys 1–9', action: 'Enters the next reversed digit in your answer slots.' },
      { input: 'Start / Replay Level Button', action: 'Launches or retries the current level’s flash sequence.' },
      { input: 'Hear Again Button (1 per level)', action: 'Replays the active sequence once during your input turn.' },
      { input: 'Prev / Next Level Buttons', action: 'Navigates freely across unlimited unique seeded levels.' },
      { input: 'Audio Toggle (Top Bar)', action: 'Controls pitched Web Audio synth cues synced to digits 1–9.' },
    ],
    strategies: [
      'Visualize the digits laid out left-to-right across an imaginary horizontal whiteboard as they flash! Once the final digit fades, simply "read" your mental whiteboard from right to left instead of trying to verbally scramble the numbers.',
      'Group longer 6-digit to 10-digit streams into pairs or triplets: if you see 3-8, 5-1, 9-4, mentally flip the order of the chunks first (9-4, 5-1, 3-8) and then flip inside each tiny pair (4-9, 1-5, 8-3)!',
      'Respond swiftly on the final two digits (which are your FIRST two inputs) while your immediate echoic memory is freshest, then take a calm breath to unwind the opening chunk.',
      'Notice that the generator prevents consecutive identical digits (like 5-5), helping you hear crisp pitch shifts between every single step.',
      'Practice 3 to 5 consecutive levels daily—backward digit span responds remarkably well to consistent chunking practice.',
    ],
    about: [
      'Backward Digit Span is one of the primary subtests in clinical and academic working-memory assessments (including the Wechsler intelligence scales) because reversing a sequence demands active mental manipulation inside the central executive—not passive short-term repetition.',
      'Every level uses a distinct seeded generator so players encounter thousands of unique sequences with zero repeats, backed by pure zero-KB Web Audio tone synthesis.',
    ],
    faqs: [
      {
        question: 'Why is repeating digits backward so much harder than repeating them forward?',
        answer: 'Forward recall mainly uses passive echoic buffering, whereas backward recall forces your brain’s central executive to hold, reorder, and monitor every element simultaneously.',
      },
      {
        question: 'Can I use my computer keyboard number keys to enter answers faster?',
        answer: 'Yes. Simply press keys 1 through 9 during the input phase for instant entry without clicking.',
      },
      {
        question: 'Does the sequence ever include the digit 0?',
        answer: 'No. Reverse Echo Sequence uses digits 1 through 9 mapped cleanly to a 3×3 tactile keypad.',
      },
      {
        question: 'How long can the digit sequences grow?',
        answer: 'Levels start at 3 digits and increase every two levels all the way up to 12-digit master sequences across unlimited unique stages.',
      },
      {
        question: 'What happens if I miss one digit mid-sequence?',
        answer: 'The banner immediately shows both the Original sequence and the Expected Reverse sequence so you can spot your slip and retry the level immediately.',
      },
    ],
  },

  'spot-the-shift': {
    overview: [
      'Spot The Shift is an engaging change-blindness and visual-memory trainer that challenges your brain to detect subtle mutations across a vibrant grid of geometric icons. Each level presents a unique constellation of colored emblems for a brief study window, briefly drops a dark 0.5-second visual shutter, and then reopens the board with one hidden change—either a single icon’s shape shifted or its color mutated.',
      'Beginning with brisk 3×3 boards (Levels 1–3) and expanding through 4×4 (Levels 4–9), 5×5 (Levels 10–18), and dense 6×6 boards (Level 19+), the game raises the stakes further from Level 12 onward by mutating TWO separate tiles simultaneously on every board!',
      'With an optional "I’m Ready" fast-forward button whenever you lock in the image early, plus clear amber reveal feedback if a tricky shift slips past you, Spot The Shift turns perceptual vigilance into a crisp, zero-lag daily drill.',
    ],
    howToPlay: [
      'Study the colorful geometric icons displayed across the grid during the countdown study window (or tap "I’m Ready →" to trigger the shift early).',
      'Watch closely as the board briefly flashes dark for half a second and reappears with 1 shifted tile (or 2 shifted tiles from Level 12 onward).',
      'Compare the new board against your mental snapshot to pinpoint which square changed its geometric shape OR changed its neon color.',
      'Tap the mutated tile(s) accurately to earn Brain XP and unlock the next uniquely generated board.',
      'If you tap an unchanged tile, the true shifted square highlights in glowing amber so you can see exactly what changed before retrying.',
    ],
    controls: [
      { input: 'Tap / Click Shifted Tile', action: 'Marks a tile you believe changed shape or color after the shutter flash.' },
      { input: 'I’m Ready Button', action: 'Skips the remaining study countdown and triggers the board shift immediately.' },
      { input: 'Prev / Next Level Buttons', action: 'Navigates freely across unlimited uniquely generated boards.' },
      { input: 'Retry Level Button', action: 'Resets the active board back to the study phase after a miss.' },
      { input: 'Fullscreen Toggle', action: 'Centers the icon grid cleanly for razor-sharp visual inspection.' },
    ],
    strategies: [
      'Do not try to memorize every single tile individually on 5×5 or 6×6 grids! Instead, scan for standout "landmarks"—such as rare red or purple clusters, identical neighbor pairs, or diagonal matching shapes—and anchor your visual memory around them.',
      'Count dominant colors quickly on medium boards ("two green icons on the left, one yellow star on top-right"). If a color mutates after the shutter, that broken count immediately screams out the shifted tile!',
      'Divide larger 5×5 and 6×6 boards into four visual quadrants (top-left, top-right, bottom-left, bottom-right) and take a quick rhythmic glance at each quadrant before the shutter drops.',
      'Relax your gaze across the entire matrix right as the shutter reopens—subtle color swaps often trigger an instant peripheral "pop" sensation if you avoid zooming into a single corner.',
      'On Level 12+ where two tiles shift, tap your most confident match first and then calmly scan the opposite half of the board for the second change.',
    ],
    about: [
      'Change blindness demonstrates how easily human attention overlooks dramatic alterations across even a half-second visual interruption. Practicing Spot The Shift strengthens visual short-term memory, scene encoding, and detail-oriented inspection.',
      'Each level generates its unique icon matrix and deterministic mutation target from its level seed, guaranteeing an unlimited variety of boards with crisp vector glyphs and zero external image downloads.',
    ],
    faqs: [
      {
        question: 'Can a shifted tile change BOTH its shape and its color at once?',
        answer: 'Each shifted tile cleanly mutates either its geometric shape (while keeping its color) OR its color (while keeping its shape), keeping every change sharp and fair to deduce.',
      },
      {
        question: 'When do two simultaneous shifts begin appearing?',
        answer: 'Levels 1 through 11 mutate exactly 1 tile per board; starting at Level 12, every board challenges you to detect 2 distinct shifted tiles.',
      },
      {
        question: 'Can I trigger the shift faster if I already memorized the board?',
        answer: 'Yes! Tap the "I’m Ready →" button inside the top banner anytime during the study countdown to flash the shutter right away.',
      },
      {
        question: 'How large does the icon grid grow?',
        answer: 'Grids expand from 3×3 (Levels 1–3) to 4×4 (Levels 4–9), 5×5 (Levels 10–18), and 6×6 from Level 19 onward across unlimited unique levels.',
      },
      {
        question: 'Will I see where the shift happened if I pick the wrong square?',
        answer: 'Yes. Immediately upon a wrong tap, the game outlines the actual shifted tile(s) in bright amber so you never leave wondering.',
      },
    ],
  },

  'crossmath-equation-grid': {
    overview: [
      'CrossMath Equation Grid blends the satisfying intersecting geometry of a crossword puzzle with brisk mental arithmetic. Each level lays out five interconnected equations across a clean matrix—three running horizontally from left to right and two running vertically from top to bottom—with four to six missing number boxes removed into a shuffled tile bank below.',
      'Your mission is to place every available tile from the bank back into the dashed empty boxes so that EVERY single horizontal and vertical equation evaluates accurately at the exact same time.',
      'Every level is procedurally crafted from a unique seed with clean positive integer results, introducing multiplication alongside addition and subtraction from Level 4 onward, live red equation alerts whenever a completed line does not add up, and a smart single-tile Hint button.',
    ],
    howToPlay: [
      'Inspect the five intersecting equations across the grid: Row 1, Row 2, Row 3 (horizontal), plus Column 1 and Column 2 (vertical).',
      'Tap any dashed empty box on the board to highlight it in bright cyan.',
      'Tap a number card from the bottom Tile Bank to drop it into the highlighted box.',
      'Tap any filled blue user box again to pop its tile back down to the bank if you want to swap placements.',
      'Satisfy all five intersecting equations simultaneously with zero red alerts to clear the level and unlock the next unique arithmetic grid.',
    ],
    controls: [
      { input: 'Tap Dashed Box', action: 'Selects that empty equation slot for placement.' },
      { input: 'Tap Tile Bank Number', action: 'Places the chosen number into the currently selected box (or next open box).' },
      { input: 'Tap Filled User Box', action: 'Returns that placed number cleanly back to the Tile Bank.' },
      { input: 'Place 1 Tile Button', action: 'Moves one verified number tile directly into its correct equation slot.' },
      { input: 'Prev / Next & Clear Buttons', action: 'Navigates unlimited unique levels or clears all placed tiles on the active level.' },
    ],
    strategies: [
      'Always solve equations with ONLY ONE empty box first! If Row 1 reads "6 + [ ] = 14", you immediately lock 8 into place and shrink the remaining Tile Bank.',
      'Hunt for multiplication equations (×) early from Level 4 onward! Multiplication narrows candidates drastically—for example, if a result is 35 or 42, only exact factor pairs from the Tile Bank can possibly sit in its input slots.',
      'Use parity (even vs. odd) checks to rule out wrong placements fast: an odd number minus an even number is always odd, and multiplying by any even tile guarantees an even product.',
      'Watch the largest number in your Tile Bank! The largest available value almost always belongs on the right-hand side of an equals sign (=) in an addition or multiplication line, or at the very start of a subtraction line.',
      'Whenever two options seem to fit a horizontal row, immediately check the intersecting vertical column before moving on—the crossing operator confirms the right tile instantly.',
    ],
    about: [
      'CrossMath puzzles build simultaneous constraint arithmetic, algebraic thinking, and flexible mental factoring. Because a single number participates in both a horizontal and a vertical equation at once, your brain learns to verify relationships from multiple angles.',
      'Every generated grid uses clean positive integers capped cleanly below 140 and validates all five equations dynamically—meaning even if two distinct tile arrangements satisfy every equation, any mathematically valid solution triggers victory immediately.',
    ],
    faqs: [
      {
        question: 'Will CrossMath Equation Grid ever include negative numbers or decimals?',
        answer: 'No. Every level is mathematically filtered so all inputs and all five equation results are clean positive whole numbers.',
      },
      {
        question: 'When does multiplication start appearing in the grids?',
        answer: 'Levels 1–3 focus purely on addition (+) and subtraction (−) for a smooth warm-up, while Level 4 onward introduces multiplication (×) across intersecting lines.',
      },
      {
        question: 'How do I remove a number I placed in the wrong box?',
        answer: 'Simply tap that filled blue box directly to send its tile straight back to the bottom Tile Bank.',
      },
      {
        question: 'Can the exact same CrossMath level repeat later?',
        answer: 'No. Every level number derives its operators, operand ranges, and hidden mask from a unique seed across thousands of valid integer equation combinations.',
      },
      {
        question: 'Why did an entire row turn red after I placed a tile?',
        answer: 'Red highlights appear whenever all three numbers of a horizontal or vertical equation are filled in, yet the arithmetic result does not match the equals side.',
      },
    ],
  },

  'mental-shape-rotation': {
    overview: [
      'Mental Shape Rotation is a pure spatial-intelligence workout inspired by classic Shepard-Metzler cognitive rotation tests used in IQ evaluations, architecture entrance exams, and engineering aptitude assessments. Each level displays a unique asymmetric neon block constellation inside a 5×5 blueprint grid and asks one crisp question: which of the four options below is the exact same shape rotated cleanly by 90°, 180°, or 270°—NOT mirror-flipped or altered?',
      'Every single level is procedurally synthesized by a unique-seeded polyomino generator that mathematically verifies asymmetry before building the board, guaranteeing that mirror-image decoys can never accidentally match a true rotation.',
      'Scaling from sleek 5-block silhouettes on Levels 1–4 up through intricate 9-block asymmetric constellations on higher levels, Mental Shape Rotation delivers instant visual feedback, keyboard shortcuts (keys 1–4 + Enter), streak multipliers, and unlimited non-repeating spatial IQ challenges.',
    ],
    howToPlay: [
      'Study the cyan reference figure displayed inside the top 5×5 grid.',
      'Mentally rotate that exact rigid shape clockwise by 90°, 180°, or 270° without flipping it over like a pancake.',
      'Compare your mental rotation against all four purple option cards below—watch closely for sneaky mirror-image flips and single-block mutations.',
      'Tap the true rotated option (or press keyboard keys 1, 2, 3, or 4) to submit your answer.',
      'Review the exact rotation angle confirmation banner and tap Next Level (or press Enter / Space) to continue building your streak.',
    ],
    controls: [
      { input: 'Tap Option Card / Keys 1–4', action: 'Selects one of the four candidate figures as the true rigid rotation.' },
      { input: 'Next Level / Enter / Space', action: 'Advances immediately to the next uniquely generated polyomino puzzle.' },
      { input: 'Prev / Next Level Buttons', action: 'Allows revisiting earlier levels or jumping forward across unlimited unique stages.' },
      { input: 'Fullscreen Toggle', action: 'Centers the reference blueprint and four options cleanly on mobile and desktop.' },
      { input: 'Audio Toggle (Top Bar)', action: 'Enables or mutes confirmation chimes.' },
    ],
    strategies: [
      'Anchor on a distinctive "L-bend" or protruding single block rather than trying to rotate the entire silhouette at once! Trace from the longest straight spine toward the side arm and ask: "If I walk along the spine toward the tip, does the side arm stick out to my LEFT or to my RIGHT?"',
      'Use that Left-vs-Right handedness rule to destroy mirror decoys instantly! A true 90°, 180°, or 270° rotation NEVER flips handedness—if the hook points right when walking up the spine, a mirror decoy will always have the hook pointing left.',
      'Count the total blocks quickly only if an option looks bulky, and check the longest straight bar length—mutated decoys often stretch a 3-block bar into a 4-block bar or break a corner square loose.',
      'Look for 180-degree upside-down matches quickly: rotating 180° simply flips both top-to-bottom AND left-to-right at the same time.',
      'Resist tilting your phone sideways—keeping your device still trains genuine mental imagery rotation inside your parietal cortex!',
    ],
    about: [
      'Mental rotation is one of the strongest predictors of spatial reasoning strength in STEM fields, CAD engineering, surgery, and geometry. Regular practice strengthens the mind’s ability to manipulate multi-part visual structures cleanly without physical sketches.',
      'Our polyomino generator enforces strict chiral asymmetry and canonical deduplication across all four answer cards, ensuring every single level has exactly one mathematically valid rotated answer and three distinct, challenging decoys.',
    ],
    faqs: [
      {
        question: 'Can a mirror-flipped image ever be the correct answer?',
        answer: 'Never. Only a rigid 2D clockwise rotation (90°, 180°, or 270°) is valid—mirror reflections are strictly decoys.',
      },
      {
        question: 'What if the reference shape were symmetric so a mirror looks the same as a rotation?',
        answer: 'The generator explicitly tests every candidate shape under all four rotations against its horizontal mirror and rejects symmetric shapes, guaranteeing zero ambiguity on every level.',
      },
      {
        question: 'How does difficulty increase across unlimited levels?',
        answer: 'Block complexity grows smoothly from 5 connected squares on Levels 1–4 up through 6, 7, 8, and 9-block asymmetric constellations on higher levels.',
      },
      {
        question: 'Can I play Mental Shape Rotation rapidly using just a keyboard?',
        answer: 'Yes. Press keys 1–4 to pick an option card, then hit Enter or Space to jump straight into the next level.',
      },
      {
        question: 'Does a wrong answer end my game?',
        answer: 'No. A miss resets your active streak bonus, reveals the true rotation angle and option number in the banner, and lets you continue straight to the next level.',
      },
    ],
  },
};
