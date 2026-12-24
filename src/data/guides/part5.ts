import type { GameGuide } from '../gameGuides';

export const PART5_GUIDES: Record<string, GameGuide> = {
  'cage-math-grid': {
    overview: [
      'Cage Math Grid merges the clean uniqueness of Latin-square deduction with fast mental arithmetic inside boldly outlined cages. Every puzzle challenges you to populate every row and every column with each digit from 1 through N exactly once—1 to 4 on the approachable 4×4 Classic board, or 1 to 5 on the deeply tactical 5×5 Expert board.',
      'What makes Cage Math Grid uniquely thrilling is the arithmetic layer resting on top of the grid: heavily bordered cages group one, two, or three adjacent cells together and stamp a target number plus an operator (+, −, ×, or ÷) in the top-left corner. The digits you write inside that cage must produce the exact target value using that operator.',
      'Each new puzzle is procedurally generated from a freshly permuted Latin square, guaranteeing an unlimited supply of genuinely solvable boards, instant duplicate/arithmetic conflict highlighting, full arrow-key navigation, and an on-demand Reveal Cell helper whenever you need a nudge.',
    ],
    howToPlay: [
      'Choose either 4×4 Classic (digits 1–4) or 5×5 Expert (digits 1–5) from the top control bar.',
      'Tap or click any square inside the grid (or move across cells using your keyboard arrow keys) to select it.',
      'Enter a digit using the numbered keypad underneath the board or keys 1–5 on your keyboard. Use Erase or Backspace to clear a cell.',
      'Satisfy two simultaneous constraints: no digit may repeat in any row or column, AND every bold cage must evaluate to its printed target using its math operator.',
      'Note that subtraction (−) and division (÷) cages apply in either direction—for example, a 2-cell "2÷" cage can hold 4 and 2 in either order, or 2 and 1 in either order.',
      'Complete the entire board with zero red conflict alerts to win and earn Brain XP.',
    ],
    controls: [
      { input: 'Tap Cell / Arrow Keys', action: 'Selects any target cell across the 4×4 or 5×5 matrix.' },
      { input: 'Keypad Buttons / Keys 1–5', action: 'Writes the chosen digit into the highlighted cell.' },
      { input: 'Erase / Backspace / 0', action: 'Clears the active cell cleanly.' },
      { input: 'Reveal Cell Button', action: 'Fills one unsolved or incorrect cell directly from the verified solution.' },
      { input: '4×4 / 5×5 & New Puzzle Buttons', action: 'Procedurally generates a brand-new solvable Latin-square cage board.' },
    ],
    strategies: [
      'Always hunt for single-cell "freebie" cages first—a 1-cell cage with no operator simply hands you its exact digit immediately, eliminating that number from the rest of its row and column.',
      'Tackle division (÷) and multiplication (×) cages before addition cages because they allow very few valid factor pairs. On a 5×5 grid, a 2-cell "15×" cage MUST contain 3 and 5, and a "20×" cage MUST contain 4 and 5!',
      'Use the Latin-square row sum trick: on a 4×4 board, every full row and column always sums to exactly 10 (1+2+3+4); on a 5×5 board, every row and column always sums to 15 (1+2+3+4+5). If three cells of a 4×4 row are inside addition cages summing to 7, the fourth cell MUST be 3!',
      'Watch L-shaped 3-cell cages carefully: unlike straight 3-cell cages, an L-shaped cage spans two rows and two columns, which means the two corner cells of the L CAN contain the same digit as long as they sit diagonally apart!',
      'When two cells in a single row must hold the pair {1, 2} (for instance, a "2×" cage), immediately lock 1 and 2 out of every remaining cell in that row.',
    ],
    about: [
      'Originally developed in Japan by math educator Tetsuya Miyamoto to help students fall in love with arithmetic reasoning, Calcudoku/KenKen puzzles build number sense, factoring fluency, and multi-constraint logic simultaneously.',
      'Our generator constructs each puzzle from a shuffled mathematical Latin square and validates completed boards against all row, column, and cage rules directly—so even if a particular clue arrangement admits two valid fills, any mathematically flawless grid triggers victory immediately.',
    ],
    faqs: [
      {
        question: 'Can the same number appear twice inside a single cage?',
        answer: 'Yes, ONLY if the repeated digits sit in different rows and different columns—such as the two diagonal ends of an L-shaped 3-cell cage. Straight cages within one row or column can never repeat digits.',
      },
      {
        question: 'Does order matter for subtraction (−) or division (÷) cages?',
        answer: 'No. Subtraction and division cages always take the larger digit minus or divided by the smaller digit regardless of which cell sits on the left or top.',
      },
      {
        question: 'Why did some cells turn pale red while I was typing?',
        answer: 'Red highlighting is a live error indicator alerting you either to a repeated digit in the same row/column or to a fully filled cage whose arithmetic does not match its printed clue.',
      },
      {
        question: 'How many total puzzles are available in Cage Math Grid?',
        answer: 'Unlimited! Every time you tap New Puzzle, the engine generates a fresh Latin square and partitions it into a unique layout of arithmetic cages.',
      },
      {
        question: 'Can I play Cage Math Grid on desktop using only the keyboard?',
        answer: 'Yes. Navigate cells smoothly with the Arrow keys, type digits 1–5 directly, and clear entries using Backspace or Delete.',
      },
    ],
  },

  'cross-sum-matrix': {
    overview: [
      'Cross Sum Matrix delivers the pure deductive elegance of Kakuro—often celebrated by puzzle enthusiasts as the mathematical cousin of the crossword puzzle. Instead of word clues, split diagonal triangles inside dark barrier cells give you exact numeric targets: the upper-right cyan number tells you the sum of the horizontal run extending right, while the lower-left amber number tells you the sum of the vertical run extending down.',
      'Every playable square accepts a single digit from 1 through 9, bound by one golden rule: no digit may ever repeat inside the same continuous horizontal or vertical sum run. Six handcrafted matrices—from the welcoming Starter Cross and Compact 3×3 Core up to High-Digit Canyon, Diamond Matrix, and the intricate 6×6 Grand Cross Sums—provide a smooth progression from crisp beginner deductions to rewarding multi-run intersections.',
      'Real-time visual feedback immediately highlights duplicate digits or overshot sums in red, keeping your focus sharp as you narrow down unique digit partitions across every intersection.',
    ],
    howToPlay: [
      'Tap or click any dark-blue playable square to highlight it in bright cyan.',
      'Read the two diagonal clues governing that square: the cyan clue to its left defines the horizontal Across sum, and the amber clue above it defines the vertical Down sum.',
      'Tap a digit from 1 to 9 on the bottom keypad (or press keys 1–9 on your keyboard) to fill the cell.',
      'Remember that every continuous run must use strictly unique digits (for example, a 2-cell sum of 4 must be 1 + 3 or 3 + 1—never 2 + 2).',
      'Satisfy every Across and Down sum across the entire matrix with zero conflicts to clear the level and unlock the next board.',
    ],
    controls: [
      { input: 'Tap / Click Playable Cell', action: 'Focuses a square for numeric input.' },
      { input: 'Number Pad / Keys 1–9', action: 'Enters the chosen digit into the selected square.' },
      { input: 'Clear / Backspace / 0', action: 'Erases the digit inside the focused square.' },
      { input: 'Reveal Cell Button', action: 'Fills the selected cell (or the next unsolved cell) with its verified value.' },
      { input: 'Prev / Next & Clear Matrix', action: 'Navigates across all 6 handcrafted boards or resets the active board to blank.' },
    ],
    strategies: [
      'Memorize "magic sum" combinations that have ONLY ONE possible set of digits! On 2-cell runs: 3 = {1,2}, 4 = {1,3}, 16 = {7,9}, and 17 = {8,9}. Whenever you spot a 3, 4, 16, or 17 across two squares, you know the exact pair immediately!',
      'Learn the 3-cell magic sums next: 6 = {1,2,3}, 7 = {1,2,4}, 23 = {6,8,9}, and 24 = {7,8,9}. Cross-referencing a 2-cell 17 ({8,9}) against a 3-cell 24 ({7,8,9}) immediately pinpoints intersections.',
      'Always solve intersections between a very small clue and a very large clue first! If a 2-cell Across clue of 4 ({1,3}) intersects a 2-cell Down clue of 10 (max digit 9, so {1,9}, {2,8}, {3,7}, {4,6}), notice how narrow the overlapping possibilities become.',
      'Look at High-Digit Canyon and Grand Cross Sums for clues like 16 and 17 right next to 3 and 4—small clues lock low digits (1, 2, 3) into place, freeing high digits (7, 8, 9) for the larger corridors.',
      'Never guess blindly when two candidates look similar: trace how placing a 1 versus a 3 affects the perpendicular run’s remaining sum.',
    ],
    about: [
      'Cross Sum Matrix strengthens additive decomposition, combinatorial reasoning, and systematic cross-checking. Because players must simultaneously recall valid digit partitions and eliminate shared digits at intersections, Kakuro builds exceptional mental arithmetic speed and working-memory clarity.',
      'Every level in Cross Sum Matrix is programmatically verified to contain zero single-cell runs and unique-digit solutions, while the completion checker evaluates every sum dynamically so any valid alternative solution is properly accepted.',
    ],
    faqs: [
      {
        question: 'Can I use the digit 0 in Cross Sum Matrix?',
        answer: 'No. Like classic Kakuro rules, playable squares only accept digits from 1 through 9.',
      },
      {
        question: 'Which clue is Across and which clue is Down inside the split triangles?',
        answer: 'The upper-right cyan number is always the horizontal Across sum for the squares to its right, and the lower-left amber number is always the vertical Down sum for the squares directly underneath it.',
      },
      {
        question: 'Can the same digit repeat twice in the same row if there is a black wall between them?',
        answer: 'Yes! The uniqueness rule applies only within a single continuous run of white squares. Once a dark barrier separates two runs on the same row, the second run starts fresh.',
      },
      {
        question: 'Why did an entire row turn red before I finished filling it?',
        answer: 'The live validator alerts you early if your current digits in a run already exceed the target clue sum or if you entered the same digit twice in that run.',
      },
      {
        question: 'Are all 6 levels guaranteed to have clean logical solutions?',
        answer: 'Yes. Every matrix is verified mathematically with unique-digit sums across all horizontal and vertical runs.',
      },
    ],
  },

  'target-24-solver': {
    overview: [
      'Target 24 Solver transforms the iconic four-card arithmetic brainteaser into an ultra-smooth tap-and-merge browser experience. Each deck deals four numbered cards onto the table, and your single mission is to combine all four numbers using addition (+), subtraction (−), multiplication (×), and division (÷) until the single remaining card equals exactly 24.',
      'Instead of fighting awkward parentheses on a tiny phone keyboard, Target 24 Solver lets you merge cards step by step: tap one card, pick an operator, and tap a second card to fuse them into a live intermediate result showing its exact algebraic expression underneath.',
      'Featuring 32 handpicked, verified-solvable decks—including legendary brain-benders like [3, 3, 8, 8], [1, 3, 4, 6], and [1, 5, 5, 5]—our exact rational-fraction engine handles thirds, fifths, and sevenths with zero floating-point rounding bugs, plus a real-time solver ready to reveal a valid solution if a deck stumps you.',
    ],
    howToPlay: [
      'Study the four starting number cards dealt on the table.',
      'Tap any first card to lift and highlight it in crimson.',
      'Choose one of the four arithmetic operators (+, −, ×, ÷) along the bottom bar.',
      'Tap a second card to combine them into one new merged card (reducing the table from 4 cards → 3 → 2 → 1).',
      'Use Undo or Reset Cards anytime to backtrack smoothly. When the final remaining card equals exactly 24, your Streak climbs and the next deck unlocks!',
    ],
    controls: [
      { input: 'Tap Card 1 → Operator → Card 2', action: 'Combines two cards in that exact order (important for subtraction and division).' },
      { input: 'Undo Button', action: 'Steps back your previous merge operation cleanly without resetting the whole deck.' },
      { input: 'Reset Cards Button', action: 'Restores all four original cards of the active deck to try a fresh approach.' },
      { input: 'Solution Button', action: 'Runs the built-in exact rational solver to display a working equation for the current deck.' },
      { input: 'Skip Button', action: 'Moves immediately to the next deck in the 32-deck collection.' },
    ],
    strategies: [
      'Think backwards from the most popular factor pairs of 24: 3 × 8, 4 × 6, 2 × 12, and 1 × 24. If you spot an 8 among your four cards, immediately ask: "Can the other three cards make 3?"',
      'Check addition/subtraction targets next: 24 = 20 + 4, 18 + 6, 15 + 9, 30 − 6, 32 − 8, and 25 − 1. Forming a clean 30 or 25 with two cards often turns the remaining two cards into a simple subtraction.',
      'Do not be afraid of fractions! Famous puzzles like [3, 3, 8, 8] or [1, 5, 5, 5] are impossible with whole numbers alone—try dividing to create a fraction like 8/3 or 1/5, then subtract from a whole number and divide or multiply back into 24!',
      'Use zero and one creatively: subtracting two identical cards gives 0 (which does not change a sum), and dividing two identical cards gives 1 (which can turn 23 into 24 or 5 into 6).',
      'Remember that card selection order matters for subtraction and division: tapping 8 → ÷ → 3 creates 8/3, whereas tapping 3 → ÷ → 8 creates 3/8.',
    ],
    about: [
      'Target 24 puzzles cultivate flexible number sense, reverse arithmetic planning, and creative mastery over order of operations. Because you visually watch four cards collapse into three, two, and one, the game naturally builds intuitive algebraic grouping without requiring dry textbook drills.',
      'Under the hood, Target 24 Solver computes every merge using reduced exact integer fractions (numerator/denominator with greatest-common-divisor simplification). That guarantees classic fractional puzzles such as 8 ÷ (3 − 8/3) = 24 evaluate with 100% mathematical precision.',
    ],
    faqs: [
      {
        question: 'Must I use all four cards on the table to reach 24?',
        answer: 'Yes. Every card must be merged until exactly one card remains with a value of 24.',
      },
      {
        question: 'Can I create fractional intermediate numbers like 8/3 or 1/5?',
        answer: 'Yes! Target 24 Solver uses exact fraction math so you can freely create, subtract, multiply, and divide fractions cleanly on your way to 24.',
      },
      {
        question: 'Are all 32 decks guaranteed to have a valid solution?',
        answer: 'Yes. Every single deck in the collection has been verified by the built-in solver to reach exactly 24 using standard +, −, ×, and ÷ operations.',
      },
      {
        question: 'What happens if my last remaining card is not 24?',
        answer: 'The game displays your final result and lets you tap Undo or Reset Cards as many times as you like without breaking your streak—only pressing Skip resets your streak.',
      },
      {
        question: 'Can I divide by zero in Target 24 Solver?',
        answer: 'No. Division by zero is mathematically undefined, so the engine gently blocks dividing by any card currently equal to 0.',
      },
    ],
  },

  'rapid-math-sprint': {
    overview: [
      'Rapid Math Sprint is an adrenaline-fueled 60-second mental arithmetic workout designed to sharpen raw calculation speed and accuracy under clock pressure. Every second counts as crisp equations flash across the neon stage—scaling automatically from friendly addition and subtraction up through brisk multiplication and exact division as your streak catches fire.',
      'Switch effortlessly between two distinct playstyles: True / False Blitz challenges split-second verification instincts ("Is 14 × 6 = 84?"), while 4-Choice Sprint tests active recall by asking you to compute the exact answer among four close decoys.',
      'To reward crisp rhythm over sloppy guessing, every unbroken five-question streak boosts your score multiplier (up to 4x!) and injects +2 bonus seconds back into your countdown bar, whereas every wrong answer trims 2 seconds off the clock.',
    ],
    howToPlay: [
      'Pick either True / False Blitz or 4-Choice Sprint from the top bar and tap Launch Sprint.',
      'In True / False Blitz, evaluate the displayed equation rapidly and tap TRUE (key T or Left Arrow) or FALSE (key F or Right Arrow).',
      'In 4-Choice Sprint, solve the equation mentally and tap the matching value card (or press keyboard keys 1–4).',
      'Chain consecutive correct answers to climb from 1x up to a 4x score multiplier and earn +2 seconds of bonus time on every 5th streak.',
      'Keep your focus razor-sharp until the 60-second countdown reaches zero to log your final score, accuracy percentage, and Brain XP.',
    ],
    controls: [
      { input: 'TRUE / FALSE Buttons (T/F or ←/→)', action: 'Submits your verdict instantly during True / False Blitz mode.' },
      { input: 'Answer Cards / Keys 1–4', action: 'Selects one of the four numeric candidates during 4-Choice Sprint mode.' },
      { input: 'Mode Switch Buttons', action: 'Switches immediately between True / False Blitz and 4-Choice Sprint with a fresh 60s timer.' },
      { input: 'Sprint Again Button', action: 'Launches a fresh 60-second run immediately after your summary banner appears.' },
      { input: 'Sound Toggle (Top Bar)', action: 'Controls crisp Web Audio confirmation chimes and error buzzes.' },
    ],
    strategies: [
      'Use the Last-Digit Shortcut in True / False Blitz! For an equation like 14 × 7 = 96, you do not even need the full product—4 × 7 ends in 8, not 6, so you can slam FALSE in under 0.4 seconds!',
      'Check parity (even vs. odd) rapidly: odd + odd is always even, even × anything is always even, and odd × odd is always odd. Catching a parity mismatch instantly weeds out half of all false prompts.',
      'In 4-Choice Sprint, break two-digit additions from left to right rather than right to left: for 58 + 37, compute 58 + 30 = 88, then + 7 = 95. Left-to-right mental math is noticeably faster and holds less memory overhead.',
      'Protect your streak above raw speed! Because a wrong answer resets your 4x multiplier back to 1x AND costs 2 seconds on the clock, taking an extra quarter-second to verify a tricky multiplication pays off massively.',
      'On desktop, rest your fingers over Left/Right arrows (for True/False) or keys 1–4 (for 4-Choice) to eliminate mouse travel time completely.',
    ],
    about: [
      'Rapid Math Sprint targets processing speed, numerical fluency, and executive accuracy under mild time pressure. Regularly practicing quick mental estimation and exact arithmetic strengthens everyday confidence in financial decisions, standardized aptitude tests, and technical interviews.',
      'All distractors and false answers are generated using psychologically plausible small offsets (±1, ±2, ±3, ±10) rather than absurd random numbers, forcing genuine calculation instead of obvious estimation.',
    ],
    faqs: [
      {
        question: 'How does the difficulty scale during a 60-second sprint?',
        answer: 'Every sprint starts with accessible addition and subtraction. As your active streak climbs past 4, 8, and 12 consecutive hits, larger numbers, multiplication, and exact integer division enter the mix automatically.',
      },
      {
        question: 'Can bonus time push the countdown above 60 seconds?',
        answer: 'Bonus +2 second streak awards top off your countdown bar cleanly up to the 60-second maximum cap.',
      },
      {
        question: 'Will division questions ever produce decimals or remainders?',
        answer: 'No. Every division prompt is constructed backwards from clean integer products so every correct answer is guaranteed to be a crisp whole number.',
      },
      {
        question: 'Which mode earns more points per question?',
        answer: '4-Choice Sprint awards 25 base points per hit compared to 20 base points in True / False Blitz, both scaling up to 4x with streak multipliers.',
      },
      {
        question: 'How is my accuracy percentage reported at the end?',
        answer: 'When time runs out, the summary banner reports your final score, exact correct-out-of-total accuracy percentage, and highest unbroken streak from that sprint.',
      },
    ],
  },

  'logic-series-iq': {
    overview: [
      'Logic Series IQ sharpens your abstract pattern-recognition instincts with an endless generator of aptitude-test style number progressions. Each puzzle presents five consecutive terms followed by a glowing question mark and challenges you to uncover the hidden mathematical rule governing the sequence.',
      'Drawing across nine distinct mathematical rule families—Constant Steps, Growing Differences, Geometric Ratios, Perfect Squares with offsets, Recursive Fibonacci Sums, Compound Scaling (×2 + k), Interleaved Twin Series, Prime Number Steps, and Alternating Operators—the game mirrors the exact analytical breadth seen in competitive IQ assessments and graduate aptitude exams.',
      'Best of all, every single answer immediately reveals the category name and a clear plain-English formula walkthrough so you genuinely master new sequence archetypes rather than just guessing in the dark.',
    ],
    howToPlay: [
      'Choose between the structured 10-Question Test (progressive difficulty with a final scored report) or Endless Practice mode.',
      'Inspect the five numbers displayed inside the sequence tiles and compare gaps, ratios, or alternating relationships between neighbors.',
      'Select the correct next term from the four answer cards below (or press keyboard keys 1–4).',
      'Read the instant rule breakdown banner after every pick to verify your reasoning or learn the hidden pattern.',
      'Tap Next Sequence (or press Enter / Space) to advance smoothly through all questions and build your streak bonus.',
    ],
    controls: [
      { input: 'Tap Answer Card / Keys 1–4', action: 'Submits your chosen next term in the sequence.' },
      { input: 'Next Sequence Button / Enter / Space', action: 'Advances immediately to the next generated sequence after reviewing the explanation.' },
      { input: '10-Question Test Mode', action: 'Runs a curated escalating 10-round IQ assessment with final accuracy summary.' },
      { input: 'Endless Practice Mode', action: 'Generates unlimited escalating sequences and saves Brain XP after every hit.' },
      { input: 'Fullscreen Toggle', action: 'Centers the sequence cards cleanly for distraction-free focus.' },
    ],
    strategies: [
      'Always start with the First-Difference Test: subtract each term from the next one in your head. If the gaps are identical (e.g., +7, +7, +7), it is a constant arithmetic step. If the gaps grow steadily (+3, +5, +7, +9), it is a Growing Difference series!',
      'Check for Prime Steps whenever differences look slightly irregular like +2, +3, +5, +7 or +5, +7, +11, +13—prime increments are a classic aptitude-exam favorite.',
      'Watch for explosive growth: if numbers double or triple rapidly (e.g., 3, 7, 15, 31, 63), test simple scaling rules like "multiply by 2 and add a small constant" or check powers and perfect squares (4, 9, 16, 25, 36, 49, 64).',
      'Whenever a sequence jumps up and down irregularly (e.g., 8, 42, 13, 38, 18), immediately split it into two Interleaved Twin Series—read terms 1, 3, 5 separately from terms 2, 4, 6!',
      'Check the Fibonacci check: add term 1 + term 2 to see if it equals term 3, and verify whether term 2 + term 3 equals term 4.',
    ],
    about: [
      'Number series tasks sit at the heart of fluid intelligence measurement because they evaluate inductive reasoning—extracting an unseen rule from raw data and projecting it accurately into the future.',
      'Because Logic Series IQ generates fresh parameters procedurally across nine rule classes and pairs every item with a tailored formula explanation, you never memorize stale static questions and continuously strengthen real exam-ready pattern recognition.',
    ],
    faqs: [
      {
        question: 'How many different mathematical pattern types are included in Logic Series IQ?',
        answer: 'The engine generates puzzles across nine distinct families: constant steps, growing differences, geometric ratios, shifted perfect squares, Fibonacci-style sums, compound scaling, interleaved twin series, prime increments, and alternating operators.',
      },
      {
        question: 'Does the game explain the answer if I pick the wrong number?',
        answer: 'Yes. Immediately after every guess—whether right or wrong—the game highlights the correct term in green and displays the exact step-by-step arithmetic explanation.',
      },
      {
        question: 'What is the difference between 10-Question Test and Endless Practice?',
        answer: '10-Question Test ramps difficulty smoothly from Question 1 through Question 10 and reports your final score out of 10, while Endless Practice lets you keep solving indefinitely at high difficulty.',
      },
      {
        question: 'Are the puzzles randomly repeated from a tiny list?',
        answer: 'No. Every question dynamically randomizes starting values, steps, offsets, and ratios on the fly, creating thousands of unique number sequences.',
      },
      {
        question: 'Can I navigate Logic Series IQ entirely from the keyboard?',
        answer: 'Yes. Press keys 1–4 to pick an answer card, then press Enter or Space to jump smoothly to the next sequence.',
      },
    ],
  },
};
