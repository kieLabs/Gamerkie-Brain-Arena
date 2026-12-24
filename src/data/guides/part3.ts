import type { GameGuide } from '../gameGuides';

export const PART3_GUIDES: Record<string, GameGuide> = {
  'laser-prism-optics': {
    overview: [
      'Laser Prism Optics is a precision spatial-reflection puzzle where you engineer the path of a live emerald laser beam across a chamber of angled mirrors, opaque barriers, and luminous receiver cores. Every single mirror sits at a 45-degree tilt—either forward slash (/) or backslash (\\)—and each tap smoothly flips its orientation while recalculating the full optical ray in real time.',
      'Across eight progressive chambers—starting with the accessible two-mirror First Bounce and culminating in multi-crossing grids like Crossfire Lab, Spiral Vault, and the seven-mirror Quantum Relay—you must route a single continuous beam so that every crystal core illuminates simultaneously.',
      'Unlike static puzzle screenshots that leave you guessing where a beam will travel, Laser Prism Optics traces every bounce instantaneously across crisp SVG overlays, allowing you to visualize ninety-degree deflections effortlessly on both mobile screens and desktop monitors.',
    ],
    howToPlay: [
      'Locate the green Laser Emitter arrow along the edge of the grid to see the starting beam direction.',
      'Identify all unlit crystal target cores and solid hatched walls blocking straight paths across the chamber.',
      'Tap or click any cyan mirror cell to flip its angle between forward slash (/) and backslash (\\).',
      'Watch the glowing emerald laser update immediately after each rotation. Remember that beams can freely pass straight through crystal cores and even cross their own perpendicular paths.',
      'Adjust mirror orientations until every receiver core glows bright green simultaneously to unlock the next chamber and score Brain XP.',
    ],
    controls: [
      { input: 'Tap / Click Mirror Cell', action: 'Rotates that specific mirror by 90 degrees between / and \\.' },
      { input: 'Prev / Next Buttons', action: 'Switches freely across all 8 handcrafted optical chambers.' },
      { input: 'Mirror Hint Button', action: 'Outlines one misaligned mirror in amber so you know exactly where to adjust.' },
      { input: 'Reset Optics Button', action: 'Restores all mirrors on the active stage to their starting positions and resets rotations.' },
      { input: 'Fullscreen Toggle', action: 'Expands the laser chamber for crystal-clear viewing on smartphones and tablets.' },
    ],
    strategies: [
      'Trace backwards from the final crystal core! Whenever a target sits along an outer wall or corridor with only one reachable mirror in its row or column, lock that final mirror’s angle first.',
      'Watch out for solid hatched walls—if one orientation fires the beam straight into a barrier or off the board edge without hitting anything useful, the opposite angle is almost certainly mandatory.',
      'In advanced chambers like Crossfire Lab and Quantum Relay, do not assume beams cannot intersect. Vertical and horizontal rays pass cleanly through one another without interference.',
      'Pay attention to the Cores Lit counter in the top HUD. Sometimes lighting a nearby crystal early is a decoy; verify whether the beam still has a clear exit corridor to reach the remaining cores.',
      'Aim to rotate only misaligned mirrors rather than clicking randomly—fewer total rotations earn a stronger efficiency bonus on every stage.',
    ],
    about: [
      'Optical reflection puzzles strengthen mental rotation, geometric foresight, and spatial cause-and-effect reasoning. Predicting how a horizontal beam translates into an upward or downward trajectory builds the same visuospatial agility used in architecture, physics, and engineering design.',
      'Every chamber in Laser Prism Optics uses a cycle-safe discrete ray-tracer paired with vector SVG glow rendering, eliminating canvas blurriness on Retina screens while guaranteeing zero browser freeze even if mirrors create closed loops.',
    ],
    faqs: [
      {
        question: 'Can the laser beam pass through a target crystal to hit another crystal behind it?',
        answer: 'Yes. Target cores are optically transparent, allowing the beam to energize a crystal and keep traveling straight ahead to subsequent mirrors and cores.',
      },
      {
        question: 'Can a laser beam cross over its own path?',
        answer: 'Yes. Perpendicular laser segments intersect cleanly without blocking each other, which is an essential mechanic in later chambers like Crossfire Lab and Quantum Relay.',
      },
      {
        question: 'What happens if I bounce the beam into an endless mirror loop?',
        answer: 'The built-in ray engine automatically detects repeated cell-and-direction states and halts tracing safely so the game never hangs or slows down.',
      },
      {
        question: 'Are all mirrors on the board required to complete a chamber?',
        answer: 'Every mirror in the eight chambers participates in the intended solution path. If you get stuck, tap Mirror Hint to highlight a mirror that is currently facing the wrong way.',
      },
      {
        question: 'How is my score calculated in Laser Prism Optics?',
        answer: 'Completing higher chambers awards larger base scores, with an efficiency bonus for solving the chamber in close to the minimum number of mirror rotations.',
      },
    ],
  },

  'cipher-code-breaker': {
    overview: [
      'Cipher Code Breaker is a pure deductive reasoning challenge inspired by classic code-cracking board logic. Behind the locked Secret bar lies a hidden sequence of colored orbs. On each turn, you propose a candidate sequence and receive instant, objective feedback pegs telling you how close your hypothesis is to the truth.',
      'Three tailored difficulty tiers accommodate every experience level: Easy uses four unique colors across six hues for clean beginner deduction; Classic introduces repeated colors across four slots for deeper combinatorial thinking; and Expert stretches the challenge to five slots and seven distinct hues with twelve turns to crack the vault.',
      'To ensure comfortable accessibility for every player, each colored orb displays a crisp numeric identifier from 1 to 7 alongside its neon hue, and desktop players can enter entire sequences rapidly using number keys, Backspace, and Enter.',
    ],
    howToPlay: [
      'Select Easy (4 Unique), Classic (4 Dupes), or Expert (5 Slots) from the top control bar to start a fresh hidden cipher.',
      'Tap colored orbs from the bottom palette (or press keys 1–7) to populate each slot in your active guess row.',
      'Tap any filled slot in your active row to clear it, or press Undo to erase the rightmost orb before checking.',
      'Press Check (or hit Enter) to evaluate your guess against the hidden cipher.',
      'Read the feedback pegs on the right side of the row: every Green peg means one orb is the exact right color in the exact right position; every White peg means one orb is a correct color sitting in the wrong position.',
      'Use logical elimination across turns to deduce the entire sequence before your turns run out.',
    ],
    controls: [
      { input: 'Tap Color Orbs / Keys 1–7', action: 'Places that color into the next empty slot of your active guess row.' },
      { input: 'Tap Active Slot / Backspace', action: 'Clears a chosen slot or undoes your most recent color entry.' },
      { input: 'Check Button / Enter Key', action: 'Submits a full guess row and reveals Green (exact) and White (partial) feedback pegs.' },
      { input: 'Reveal 1 Slot Button', action: 'Unlocks one hidden slot directly in the Secret bar if you need an extra clue.' },
      { input: 'Difficulty & New Cipher Buttons', action: 'Switches code rules or generates a freshly randomized sequence immediately.' },
    ],
    strategies: [
      'Notice that feedback pegs are NOT ordered by slot position—a Green peg on the left does not necessarily correspond to slot #1; it simply counts total exact matches across the whole row.',
      'On Classic and Expert modes where duplicate colors are allowed, open with a balanced two-pair pattern such as 1-1-2-2. This rapidly identifies both color presence and frequency while cutting the remaining solution space dramatically.',
      'On Easy mode (no duplicates), open with four distinct numbers like 1-2-3-4. If you receive four total pegs (any mix of Green and White), you immediately know colors 5 and 6 are absent and can focus purely on permuting 1, 2, 3, and 4.',
      'Never waste a turn repeating an impossible hypothesis. Before clicking Check, verify that your candidate guess would have produced the exact same Green and White peg counts against your previous rows.',
      'Isolate one unknown at a time: when you know three colors are likely present, shift them one position right while introducing a fresh untested color in the empty slot to see how the peg totals react.',
    ],
    about: [
      'Cipher Code Breaker directly sharpens scientific hypothesis testing, constraint satisfaction, and working memory. Each guess acts as a miniature experiment whose results narrow thousands of permutations down to a single logically forced answer.',
      'Our evaluation engine carefully separates exact positional matches before tallying color-only matches against remaining unconsumed slots, ensuring accurate duplicate handling without ever double-counting a single orb.',
    ],
    faqs: [
      {
        question: 'What is the difference between a Green peg and a White peg?',
        answer: 'A Green peg indicates an orb that is both the right color and in the right slot. A White peg indicates an orb whose color exists in the hidden code, but sits in a different slot.',
      },
      {
        question: 'Do the positions of the feedback pegs match the positions of my orbs?',
        answer: 'No. Feedback pegs always group Green pegs first, followed by White pegs, and finally empty grey dots—you must deduce which specific slots earned them across turns.',
      },
      {
        question: 'Can the secret code contain the same color twice?',
        answer: 'In Easy mode, every slot is guaranteed to be a unique color. In Classic and Expert modes, repeated colors are allowed, creating a richer deductive challenge.',
      },
      {
        question: 'How does scoring work when I crack the cipher?',
        answer: 'Solving the code in fewer turns earns a substantial turn-remaining bonus on top of the mode’s base score, while using Reveal 1 Slot hints slightly reduces the final total.',
      },
      {
        question: 'Can colorblind players enjoy Cipher Code Breaker comfortably?',
        answer: 'Yes. Every color orb displays a high-contrast number from 1 to 7 directly in its center so players never need to rely on hue differences alone.',
      },
    ],
  },

  'island-bridge-link': {
    overview: [
      'Island Bridge Link brings the beloved Hashiwokakero network puzzle into a sleek, tap-friendly interactive canvas. Scattered across an ocean grid sit numbered circular islands. Each number tells you precisely how many bridges must connect to that island, using horizontal or vertical single and double bridges.',
      'With six escalating archipelago maps ranging from the seven-island Harbor Start up to the dense sixteen-island Pacific Nexus, every level demands careful spatial foresight. Two ironclad global rules bind the entire board together: bridges can never cross over another bridge, and when all numbers are satisfied, every single island must belong to one unified connected network.',
      'Live visual color coding turns satisfied islands emerald green, flags over-connected islands red, and warns you instantly if an isolated sub-cluster forms—letting you focus purely on clean network deduction.',
    ],
    howToPlay: [
      'Inspect the numbered circles across the grid. Each circle’s value (from 1 to 8) represents the exact total number of bridges touching that island.',
      'Tap any faint dashed corridor directly between two orthogonally aligned islands to cycle its connection from 0 bridges → 1 single bridge → 2 double bridges → back to 0.',
      'Alternatively, tap one island to highlight it in amber, then tap a neighboring island in the same row or column to cycle the bridge between them.',
      'Keep every bridge strictly non-crossing—the game automatically prevents placing a bridge across an active perpendicular lane.',
      'Balance every island until every circle glows green AND you can travel from any island to any other island along connected bridges to win the map.',
    ],
    controls: [
      { input: 'Tap Dashed Corridor', action: 'Cycles bridges along that lane directly between 0, 1, and 2 bridges.' },
      { input: 'Tap Island A → Island B', action: 'Alternative way to cycle bridges between two orthogonally visible islands.' },
      { input: 'Bridge Hint Button', action: 'Corrects one missing or misaligned corridor directly to its verified solution state.' },
      { input: 'Clear Bridges Button', action: 'Removes all placed bridges on the active map for a fresh start.' },
      { input: 'Prev / Next Buttons', action: 'Navigates freely across all 6 verified archipelago maps.' },
    ],
    strategies: [
      'Hunt immediately for forced maximum islands: a corner island marked 4 with only two neighbors MUST send double bridges to both; an edge island marked 6 with three neighbors MUST send double bridges in all three directions; and an interior 8 MUST send double bridges everywhere.',
      'Look for parity guarantees next: a corner 3 with two neighbors must place at least one bridge to each neighbor, and a 5 with three neighbors must send at least one bridge in every direction. Placing those guaranteed single bridges immediately blocks crossing lanes for nearby islands!',
      'Watch out for isolated mini-loops! Never link two 1s together, and avoid connecting a pair of 2s solely to each other with a double bridge unless they are the only islands on the map—doing so disconnects them from the rest of the archipelago.',
      'Whenever an island turns emerald green, mentally seal off its remaining empty corridors so you can re-evaluate neighboring islands whose available directions just shrank.',
      'Remember that bridges act as physical barriers: once a vertical bridge spans across a row, no horizontal bridge can pass through that corridor, often forcing neighboring islands to route around the perimeter.',
    ],
    about: [
      'Island Bridge Link develops global systems awareness alongside local arithmetic constraint solving. Unlike puzzles where you can solve corners independently, Hashi forces your brain to juggle local degree counts while preserving single-graph connectivity across the entire board.',
      'Every map’s target numbers are programmatically derived from verified non-crossing spanning solutions, and the live validator executes an instant breadth-first search (BFS) graph traversal to confirm unified connectivity the millisecond your final bridge snaps into place.',
    ],
    faqs: [
      {
        question: 'What is the maximum number of bridges allowed between two islands?',
        answer: 'At most two parallel bridges (a double bridge) may connect any single pair of orthogonally aligned islands.',
      },
      {
        question: 'Why did the game say all island counts match, yet the puzzle did not finish?',
        answer: 'In Island Bridge Link, every island must be reachable from every other island in one continuous network. Check for two or more separate loops that are not linked together and reroute a bridge to join them.',
      },
      {
        question: 'Can a bridge pass straight through another island without stopping?',
        answer: 'No. Every bridge starts at one island and terminates at the very next visible island in that straight horizontal or vertical line.',
      },
      {
        question: 'Can bridges run diagonally between islands?',
        answer: 'No. Bridges can only run strictly horizontally or vertically along the grid lines.',
      },
      {
        question: 'What do the green and red circle highlights mean?',
        answer: 'An emerald green island means its connected bridge count matches its target number exactly. A red island alerts you that you have attached too many bridges and should tap one corridor to reduce it.',
      },
    ],
  },

  'cyber-disk-tower': {
    overview: [
      'Cyber Disk Tower is a sleek, responsive reimagining of the timeless Tower of Hanoi recursive strategy challenge. Three vertical pillars—Alpha, Relay, and Target—hold a glowing stack of numbered energy rings ordered from widest at the bottom to narrowest at the top. Your goal is to relocate the entire tower from Alpha (1) over to Target (3).',
      'Only two clean rules govern every turn: you may lift only the topmost ring from any pillar, and you may never rest a wider ring on top of a narrower ring. Selectable stack heights from 3 rings (7 optimal moves) all the way up to 7 rings (127 optimal moves) let you scale effortlessly from a thirty-second warm-up to a mesmerizing test of rhythmic recursion.',
      'Whether you tap pillars on touchscreens or zip through moves using keyboard keys 1, 2, and 3, Cyber Disk Tower includes a live optimal move counter, full Undo support, and an arbitrary-state Optimal Step advisor that always knows the shortest path home from any board arrangement.',
    ],
    howToPlay: [
      'Select your preferred tower height from 3 Rings up to 7 Rings along the top bar.',
      'Tap Pillar Alpha (1) to lift its glowing top ring—the ring elevates slightly to show it is selected.',
      'Tap Pillar Relay (2) or Target (3) to drop the ring onto an empty rod or onto any larger ring.',
      'Continue transferring rings one by one while keeping every pillar ordered from largest on bottom to smallest on top.',
      'Rebuild the entire ordered tower on Pillar Target (3) in as close to the Optimal Minimum move count as possible to maximize your score.',
    ],
    controls: [
      { input: 'Tap Pillar / Keys 1, 2, 3', action: 'Selects the top ring from a pillar, then places it onto the chosen destination pillar.' },
      { input: 'Ring Count Selector (3–7)', action: 'Starts a fresh tower with 3, 4, 5, 6, or 7 energy rings.' },
      { input: 'Undo Button', action: 'Reverses your previous ring transfer cleanly while decrementing your move count.' },
      { input: 'Optimal Step Button', action: 'Calculates and highlights the mathematically shortest next move from your exact current board state.' },
      { input: 'Restart Button', action: 'Returns all rings to Pillar Alpha (1) for a fresh optimal-move attempt.' },
    ],
    strategies: [
      'Master the alternating rhythm of Ring #1 (the smallest ring): on every odd-numbered move (1, 3, 5, 7...), you ALWAYS move Ring #1! On every even-numbered move (2, 4, 6...), there is only ONE legal move available that does not touch Ring #1.',
      'Memorize Ring #1’s fixed travel direction based on parity: if the total number of rings is ODD (3, 5, or 7), cycle Ring #1 in the direction Alpha → Target → Relay → Alpha (leftward wrap). If the total number of rings is EVEN (4 or 6), cycle Ring #1 rightward: Alpha → Relay → Target → Alpha.',
      'Think recursively in sub-towers: to move a 5-ring tower to Target, your only mid-game objective is to assemble the top 4 rings neatly onto Relay so Ring #5 can slide straight to Target in a single move.',
      'Remember the exact optimal formula: 2^n − 1. Every extra ring doubles the puzzle’s depth plus one step (7, 15, 31, 63, 127), making rhythmic consistency far better than trial-and-error.',
      'If you lose your rhythm on a 6-ring or 7-ring stack, press Optimal Step once to re-sync your direction without restarting the entire tower.',
    ],
    about: [
      'Cyber Disk Tower builds recursive decomposition, executive planning, and sequential working memory. Computer scientists and cognitive researchers alike rely on the Tower of Hanoi paradigm to measure how cleanly the mind breaks massive goals into repeatable sub-goals.',
      'Unlike basic implementations that only offer hints from a fixed pre-recorded script, our O(n) recursive state solver analyzes the exact pillar holding every ring in real time—so Optimal Step computes the mathematically shortest move from any legal arrangement on the board.',
    ],
    faqs: [
      {
        question: 'What is the minimum number of moves needed to solve each tower size?',
        answer: 'The exact minimum is 2^n − 1 moves: 7 moves for 3 rings, 15 for 4 rings, 31 for 5 rings, 63 for 6 rings, and 127 moves for 7 rings.',
      },
      {
        question: 'Can I finish the tower on the middle Relay pillar instead of Target?',
        answer: 'No. Victory requires transferring the complete ordered stack onto the rightmost Target (3) pillar.',
      },
      {
        question: 'Why does the Optimal Step hint work even if I made wrong moves earlier?',
        answer: 'Cyber Disk Tower runs a live recursive state solver that inspects where each ring currently sits and determines the shortest recovery move toward Target (3) from that exact state.',
      },
      {
        question: 'Can I play Cyber Disk Tower quickly with a keyboard?',
        answer: 'Yes. Press keys 1, 2, or 3 to pick up from a source pillar and press 1, 2, or 3 again to drop onto the destination pillar.',
      },
      {
        question: 'Does taking extra moves stop me from winning?',
        answer: 'Not at all—you can take as many moves as you need to finish. However, finishing closer to the Optimal Minimum yields a higher efficiency score and Brain XP reward.',
      },
    ],
  },
};
