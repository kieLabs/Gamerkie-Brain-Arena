import type { GameGuide } from '../gameGuides';

export const PART2_GUIDES: Record<string, GameGuide> = {
  'mine-grid-logic': {
    overview: [
      'Mine Grid Logic is a modern, fast-response deduction puzzle where every numbered square reveals vital intelligence about the hidden hazards surrounding it. Set across three balanced grid dimensions—Easy 8×8, Medium 10×10, and Hard 12×12—the objective is to uncover every safe tile on the board without triggering a single concealed mine.',
      'Unlike older desktop versions that punished players with unfair first-turn explosions, Mine Grid Logic generates hazard placements dynamically after your opening move, guaranteeing a safe starting pocket every round. Combined with smooth mobile flag toggles, desktop right-click flagging, and automatic chord-revealing on satisfied numbers, each session flows cleanly from start to finish.',
      'Whether you enjoy methodical, zero-guess deduction or chasing rapid personal-best clear times for extra Brain XP, Mine Grid Logic turns classical grid logic into an ultra-responsive browser workout that runs smoothly on any screen.',
    ],
    howToPlay: [
      'Select your preferred board size from the top toolbar: Easy (8×8 with 10 mines), Medium (10×10 with 18 mines), or Hard (12×12 with 28 mines).',
      'Tap or click any unrevealed tile to open your safe starting zone. Empty tiles automatically expand across connected zero-hazard regions.',
      'Read each revealed number carefully: a number indicates exactly how many mines occupy the eight tiles immediately touching that square horizontally, vertically, and diagonally.',
      'Switch to Flag Mode (or right-click on desktop) to place a red flag marker on tiles you deduce contain hazards. This protects you from accidental taps and updates the remaining mines counter.',
      'Once a revealed number touches the exact number of flags matching its value, click or tap that number directly to chord-reveal all remaining safe neighbors in one swift action.',
      'Clear every non-mine tile on the grid to win the sector and record your speed-adjusted Brain Score.',
    ],
    controls: [
      { input: 'Left Click / Tap (Reveal Mode)', action: 'Uncovers a hidden tile, or performs a fast chord-reveal when tapping a satisfied number.' },
      { input: 'Right Click / Tap (Flag Mode)', action: 'Places or removes a hazard flag on any unrevealed square.' },
      { input: 'Difficulty Selector Buttons', action: 'Instantly generates a fresh 8×8, 10×10, or 12×12 minefield.' },
      { input: 'Safe Hint Button', action: 'Uncovers one guaranteed safe square whenever you hit a tough logical bottleneck.' },
      { input: 'Restart Button', action: 'Resets the timer and launches a newly shuffled grid at the current difficulty.' },
    ],
    strategies: [
      'Start from corners and borders where tiles have fewer neighbors—a 1 sitting in an outer corner touching only one covered square guarantees that square is a mine.',
      'Learn the classic 1-2-1 wall pattern: whenever you see 1, 2, 1 lined up straight against an unrevealed edge, mines always sit directly opposite the two 1s, while the tile opposite the 2 is safe.',
      'Master the 1-2-2-1 pattern along flat edges: the two mines always align directly beside the two middle 2s, letting you safely clear the adjacent outer cells.',
      'Use chord-revealing generously once you verify your flags. It cuts clear times dramatically and prevents tedious tile-by-tile tapping.',
      'Compare overlapping clues rather than focusing on a single square. If a 2 shares all of its remaining hidden cells with a neighboring 1, the extra non-shared cell belonging to the 2 must hold a mine.',
    ],
    about: [
      'Mine Grid Logic directly exercises deductive reasoning, conditional probability, and visual scanning. Rather than rewarding blind luck, strong play relies on translating localized numeric constraints into ironclad logical conclusions before committing to each click.',
      'Built entirely with lightweight React state and iterative breadth-first flood filling, the game avoids heavy graphics overhead and audio downloads. Sound cues are synthesized on the fly via the Web Audio API, ensuring instant response times and smooth frame rates even on entry-level smartphones.',
    ],
    faqs: [
      {
        question: 'Can I lose on my very first click in Mine Grid Logic?',
        answer: 'No. Mines are distributed only after your opening move, excluding both your clicked tile and its immediate neighbors so every game starts with an informative open area.',
      },
      {
        question: 'How do I place flags smoothly on a mobile touchscreen?',
        answer: 'Tap the Flag Mode button above the board to switch taps into flag placement, then tap Reveal Mode whenever you want to uncover tiles again.',
      },
      {
        question: 'What is chord-revealing and how does it work?',
        answer: 'If a revealed number (for example, a 2) already has two flags placed around it, tapping the number itself automatically opens all other unflagged neighboring tiles at once.',
      },
      {
        question: 'Do I have to flag every mine to win?',
        answer: 'No. Victory triggers the moment every safe tile is revealed—any remaining unflagged mines are automatically flagged for you upon clearing the last safe square.',
      },
      {
        question: 'Does using the Safe Hint button affect my final score?',
        answer: 'Yes, each hint applies a modest point deduction so pure logical clears always earn the highest scores, while still allowing you to finish tricky boards without frustration.',
      },
    ],
  },

  'pixel-pic-grid': {
    overview: [
      'Pixel Pic Grid combines crisp arithmetic deduction with rewarding pixel-art discovery. Around the left edge and top margin of every grid sit numeric clue sequences describing exact lengths of consecutive shaded blocks in each row and column. By cross-referencing horizontal and vertical clues, you gradually unveil hidden monochrome illustrations.',
      'The game includes ten handcrafted picture boards scaling smoothly from approachable 5×5 icons like Heart Core and Cyber Crown up to intricate 7×7 designs such as Arcade Ghost and Knight Shield. Once you finish the curated gallery, built-in Random 6×6 and Random 7×7 generators deliver unlimited fresh nonogram grids whenever you want a new challenge.',
      'Smooth pointer-drag painting lets you glide smoothly across multiple squares in a single motion, while smart green clue indicators confirm the moment any row or column matches its required numeric sequence.',
    ],
    howToPlay: [
      'Study the numbers to the left of each row and above each column. Each number specifies a continuous run of filled squares in that exact order.',
      'When two or more numbers appear on the same line (such as "2 1"), there must be at least one empty square separating those filled groups.',
      'Select Fill Pixel mode and tap or drag across squares you are confident belong to the hidden image.',
      'Switch to Mark Empty mode (or right-click on desktop) to place red × markers in squares that cannot be filled. Marking empty cells is essential for narrowing down intersecting columns.',
      'Watch the clue panels turn green as individual rows and columns reach a valid state. Complete every row and column accurately to reveal the finished picture and earn Brain XP.',
    ],
    controls: [
      { input: 'Click / Drag (Fill Pixel)', action: 'Shades or clears pixel tiles smoothly across a row or column.' },
      { input: 'Right Click / Drag (Mark Empty)', action: 'Places or removes × exclusion markers to lock out impossible squares.' },
      { input: 'Prev / Next Buttons', action: 'Navigates through all 10 handcrafted pixel-art puzzles.' },
      { input: 'Random 6×6 & 7×7 Buttons', action: 'Procedurally generates an unlimited supply of fresh solvable logic grids.' },
      { input: 'Undo & Hint Buttons', action: 'Steps back recent edits or automatically corrects one unsolved tile.' },
    ],
    strategies: [
      'Always begin with the largest clues on the board. On a 7×7 grid, a clue of 7 fills the entire line immediately, while a clue of 5 guarantees that the middle three squares must be shaded regardless of alignment.',
      'Use the overlap method on partial runs: imagine pushing a block all the way to the left edge, then all the way to the right edge. Any square shaded in both extreme positions is 100% certain.',
      'Mark × borders immediately after completing a confirmed group. Placing × marks around finished runs quickly unlocks tiny clues in perpendicular lines.',
      'Look for edge anchors: if a square touching the outer border is shaded and that line starts with a 3, you can immediately extend that run two more squares inward and cap the fourth square with an ×.',
      'Double-check green clue headers as sanity checks—if a row turns green prematurely while intersecting columns look contradictory, inspect whether a block can slide one space left or right.',
    ],
    about: [
      'Nonogram puzzles such as Pixel Pic Grid strengthen cross-modal reasoning by uniting numerical constraints with spatial visualization. Each deduction builds a chain reaction across perpendicular axes, reinforcing patience, systematic checking, and working memory.',
      'To ensure rock-solid reliability even in infinite random mode, the victory validator evaluates every row and column against the displayed clues directly rather than locking players to only one rigid bitmask—meaning any logically valid solution that satisfies every clue is properly celebrated.',
    ],
    faqs: [
      {
        question: 'What does it mean when a row or column clue turns green?',
        answer: 'A green clue badge indicates that the currently shaded blocks in that specific row or column match the required sequence. Keep checking intersecting lines to confirm all blocks sit in their exact positions.',
      },
      {
        question: 'Do × marks need to be placed in every empty cell to win?',
        answer: 'No. Empty × markers are purely a helpful deduction aid for your eyes. The puzzle completes as soon as all shaded pixel blocks satisfy every row and column clue.',
      },
      {
        question: 'Can I drag across multiple tiles on a phone or tablet?',
        answer: 'Yes. Press and slide your finger across adjacent squares in either Fill Pixel or Mark Empty mode to paint smoothly without tapping each square individually.',
      },
      {
        question: 'How many total puzzles are available in Pixel Pic Grid?',
        answer: 'There are 10 curated pixel-art puzzles plus unlimited procedurally generated 6×6 and 7×7 logic grids accessible with a single tap.',
      },
      {
        question: 'What happens if I make a mistake halfway through a grid?',
        answer: 'You can tap Undo to reverse recent steps, tap Clear to start the grid cleanly, or press Hint to reveal one verified tile automatically.',
      },
    ],
  },

  'single-stroke-path': {
    overview: [
      'Single Stroke Path is a sleek geometric graph puzzle rooted in classic Eulerian path theory. Each stage displays a constellation of luminous nodes connected by sleek pathways. Your mission sounds deceptively simple: trace every single line in the figure in one continuous journey without lifting your path or crossing any edge twice.',
      'Across twelve escalating geometric structures—from the familiar Classic Envelope and Neon Hourglass to complex architectures like Orbital Compass, Quantum Lattice, and the sixteen-edge Grand Octagram—every figure is mathematically verified to have an exact single-stroke solution.',
      'Built on crisp vector SVG graphics with generous touch targets, Single Stroke Path responds effortlessly on smartphones and desktops alike, featuring step-by-step Undo and an intelligent solver-powered Hint indicator whenever you want a nudge in the right direction.',
    ],
    howToPlay: [
      'Inspect the full geometric shape before making your first tap. Notice how many lines connect to each vertex.',
      'Tap any node to anchor your starting point—the active vertex lights up in bright cyan with a glowing outer ring.',
      'Tap any directly connected neighboring node to draw a cyan beam across that edge. Valid next nodes highlight subtly to guide your choices.',
      'Continue connecting unvisited edges one by one. You may revisit the same node multiple times as long as you travel along fresh, unused lines.',
      'Turn every grey line on the diagram bright cyan to complete the stage and unlock the next geometric blueprint.',
    ],
    controls: [
      { input: 'Tap / Click Node', action: 'Sets your starting vertex or advances your stroke along an unused edge to that node.' },
      { input: 'Undo Step Button', action: 'Rewinds your last line segment so you can test an alternate branch without restarting.' },
      { input: 'Hint Button', action: 'Highlights an optimal starting node before you begin, or points out a valid next connection mid-stroke.' },
      { input: 'Reset Shape Button', action: 'Clears your current path on the active stage for a fresh attempt.' },
      { input: 'Prev / Next Buttons', action: 'Lets you freely revisit favorite blueprints or jump ahead across all 12 levels.' },
    ],
    strategies: [
      'Count the edges touching each node before tapping! Nodes connected to an odd number of lines (1, 3, or 5) are the key to every single-stroke puzzle.',
      'Apply Euler’s golden rule: if a figure has exactly two odd-degree nodes, you MUST start at one odd node and finish at the other. Starting anywhere else makes completion impossible.',
      'If every single node in a figure has an even number of connections (such as Pentagram Prism or Grand Octagram), you can start at any node and your completed stroke will naturally loop back to where you started.',
      'Avoid closing off isolated islands early. Whenever a path splits between a small closed triangle and a bridge leading to another section, trace the local loop first before crossing the bridge.',
      'If you hit a dead end with unvisited lines remaining, use Undo Step two or three times to inspect where you bypassed a small side loop.',
    ],
    about: [
      'Inspired by Leonhard Euler’s famous eighteenth-century Seven Bridges of Königsberg theorem, Single Stroke Path trains topological intuition, forward look-ahead, and structural decomposition. Instead of brute-forcing random clicks, players naturally begin recognizing vertex parity and symmetrical sub-loops at a glance.',
      'Every diagram renders natively as resolution-independent SVG with zero image payloads, keeping visual edges razor-sharp on high-DPI displays while running a lightweight Hierholzer pathfinding solver in microseconds to power accurate hints.',
    ],
    faqs: [
      {
        question: 'Can I pass through the same dot more than once?',
        answer: 'Yes. Revisiting vertices is completely allowed and often required—the only restriction is that no connecting line segment may be traced twice.',
      },
      {
        question: 'Are all 12 shapes guaranteed to be solvable in one stroke?',
        answer: 'Yes. Every level in Single Stroke Path has been mathematically verified to contain either zero or exactly two odd-degree vertices, guaranteeing a valid single-stroke path.',
      },
      {
        question: 'Why did I get stuck with one line left over?',
        answer: 'That usually happens when you begin on an even-degree node in a puzzle that has two odd-degree nodes, or when you cross a bridge before clearing a local loop. Tap Hint on an empty board to see a valid starting vertex.',
      },
      {
        question: 'Does the order of completing levels matter?',
        answer: 'Not at all. Levels are ordered from simpler 6-edge figures up to 16-edge geometric stars, but you can jump between levels freely using Prev and Next.',
      },
      {
        question: 'How is my score calculated on each level?',
        answer: 'Higher levels and denser edge networks award larger point totals and Brain XP upon completion, encouraging you to master every blueprint in the collection.',
      },
    ],
  },

  'neon-lights-toggle': {
    overview: [
      'Neon Lights Toggle is a hypnotic, deceptively deep systems-thinking puzzle set on a glowing matrix of interactive light cells. Every single tap flips not only the tile you pressed, but also the four orthogonal neighbors sitting directly above, below, left, and right of it. Your goal is to switch off every single glowing light on the board in as few moves as possible.',
      'With selectable 3×3, 4×4, and 5×5 grids plus infinite progressive levels, Neon Lights Toggle scales cleanly from quick casual warm-ups to mind-bending spatial optimization challenges. Every generated board tracks its exact par move count so you can measure your efficiency against an optimal solve.',
      'Because every puzzle is constructed by reverse-scrambling a darkened board, you never encounter an impossible configuration—and the real-time Exact Hint tracker dynamically updates with every move you make.',
    ],
    howToPlay: [
      'Choose a 3×3, 4×4, or 5×5 grid size from the top control bar to match your preferred complexity.',
      'Observe which amber neon cells are currently illuminated across the dark matrix.',
      'Tap any tile (lit or dark) to invert its state alongside its Up, Down, Left, and Right neighbors. Corner and edge tiles affect only the neighbors that exist inside the board.',
      'Plan sequences that cancel out neighboring glows until every cell on the grid is completely dark.',
      'Aim to clear the grid within the displayed Par move count to maximize your Brain Score and advance smoothly to the next level.',
    ],
    controls: [
      { input: 'Tap / Click Tile', action: 'Toggles the selected light plus its four orthogonal neighbors.' },
      { input: 'Grid Size Buttons (3×3, 4×4, 5×5)', action: 'Switches board dimensions and starts Level 1 on the new grid.' },
      { input: 'Undo Button', action: 'Reverses your previous tap cleanly so you can experiment freely.' },
      { input: 'Exact Hint Button', action: 'Highlights a mathematically optimal tile in glowing cyan from your current board state.' },
      { input: 'Retry Board / Skip Buttons', action: 'Resets the exact current pattern to zero moves, or advances to a new level.' },
    ],
    strategies: [
      'Remember two foundational mathematical properties: order never matters (tapping A then B gives the exact same board as B then A), and pressing the same tile twice completely cancels itself out.',
      'Use the "Chase the Lights" technique on 4×4 and 5×5 grids: work systematically row by row from top to bottom. For every lit tile in the top row, tap the tile directly underneath it in the second row to extinguish the top row completely.',
      'Continue chasing lights downward row by row until only the bottom row contains lit tiles. On many boards, this immediately solves the puzzle or leaves a tiny recognizable endgame pattern.',
      'Never hesitate to tap a dark tile! Many optimal solutions require temporarily lighting an unlit cell in order to cleanly extinguish three surrounding glowing cells in one stroke.',
      'Watch the Par indicator closely: if a board shows Par 4, you know there is a clean four-tap combination where no single tile needs to be pressed twice.',
    ],
    about: [
      'Neon Lights Toggle exercises algebraic reasoning, cause-and-effect prediction, and reverse planning. Underneath its sleek neon glow lies linear algebra over binary fields (GF(2)), making it a perennial favorite among mathematicians, software engineers, and puzzle enthusiasts alike.',
      'Our dynamic parity engine tracks the symmetric difference between the puzzle’s initial scramble vector and your live move sequence. That guarantees zero unsolvable levels and ensures that pressing Exact Hint always identifies a genuine winning tile regardless of how many experimental clicks you have made.',
    ],
    faqs: [
      {
        question: 'Why did tapping a dark tile turn other lights off?',
        answer: 'Every tap flips the state of the center tile and its four adjacent neighbors—dark turns lit, and lit turns dark. Strategically tapping dark tiles is often the smartest way to clear clusters.',
      },
      {
        question: 'Is every generated board guaranteed to be solvable?',
        answer: 'Yes. Every level begins from a completely solved dark grid and applies valid reverse toggles, mathematically guaranteeing that a clean solution always exists.',
      },
      {
        question: 'Does the order in which I tap tiles change the final result?',
        answer: 'No. Because light toggles are commutative, tapping any set of tiles in any sequence produces the exact same end pattern.',
      },
      {
        question: 'What does the Par number next to my move count mean?',
        answer: 'Par shows the target number of unique toggles used to construct that level. Matching or beating Par earns maximum score points.',
      },
      {
        question: 'How does Exact Hint still work even after I make random moves?',
        answer: 'The game dynamically tracks your moves against the board’s parity solution in real time, so Exact Hint always highlights a tile that moves you strictly closer to a full blackout.',
      },
    ],
  },
};
