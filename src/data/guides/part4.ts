import type { GameGuide } from '../gameGuides';

export const PART4_GUIDES: Record<string, GameGuide> = {
  'quantum-card-match': {
    overview: [
      'Quantum Card Match elevates the classic concentration card game into a crisp, high-contrast visual memory workout. Beneath a grid of face-down obsidian tiles lie pairs of vibrant geometric emblems—Diamond, Star, Delta, Orb, Hex, Nova, and more—each paired with both a distinct silhouette and an accessible text label.',
      'Choose from three clean board formats tailored to your available time and focus: Easy (4×3 with 6 pairs), Medium (4×4 with 8 pairs), and Hard (6×4 with 12 pairs). Every flip is tracked against a live move counter, a rapid stopwatch, and an escalating Combo multiplier that rewards consecutive perfect matches without a single misstep.',
      'Built for rapid tapping on touchscreens and effortless clicking on desktops, Quantum Card Match includes clean board-locking between mismatches so fast fingers never trigger accidental double-flips, plus an optional Quick Pair Peek helper if you ever want a one-second memory nudge.',
    ],
    howToPlay: [
      'Select Easy (4×3), Medium (4×4), or Hard (6×4) from the top bar to deal a freshly shuffled deck.',
      'Tap or click any face-down card to reveal its geometric emblem and color—your timer starts automatically on your very first flip.',
      'Tap a second hidden card to search for its exact twin. If both emblems match, they lock open with a luminous border and extend your Combo streak.',
      'If the two cards do not match, study both symbols and their coordinates during the brief 0.7-second pause before they flip back down.',
      'Clear every pair on the board in the fewest moves and shortest time possible to maximize your Brain Score and XP.',
    ],
    controls: [
      { input: 'Tap / Click Card', action: 'Flips a face-down tile to inspect its symbol and attempt a pair match.' },
      { input: 'Difficulty Selector (Easy / Medium / Hard)', action: 'Reshuffles immediately into a 12-card, 16-card, or 24-card board.' },
      { input: 'Quick Pair Peek Button', action: 'Briefly flashes one unmatched pair for 1 second as an optional memory hint.' },
      { input: 'Reshuffle Button', action: 'Resets the timer, move counter, and combo streak with a newly randomized layout.' },
      { input: 'Sound & Fullscreen Buttons', action: 'Toggles synthesized flip chimes or expands the deck across your full display.' },
    ],
    strategies: [
      'Scan systematically rather than flipping randomly around the board. Opening unknown cards row by row from top-left to bottom-right anchors each symbol to a clean mental coordinate grid.',
      'Say the symbol’s short name silently to yourself ("Hex top-left, Solar row two") as each card flips. Combining verbal labels with spatial location engages dual-coding memory pathways and doubles recall accuracy.',
      'Always flip an unknown card FIRST on a new turn when you only know the location of singletons. If that new card matches a symbol you saw earlier, you immediately lock the pair on your second flip and keep your Combo streak alive!',
      'On the 6×4 Hard grid, divide the board mentally into a left 3×4 half and a right 3×4 half. Remembering whether a symbol sits in the left or right zone dramatically shrinks your search space.',
      'Avoid rushing during the 0.7-second mismatch reveal—taking an extra fraction of a second to lock both icons into memory prevents wasting three or four extra turns later.',
    ],
    about: [
      'Quantum Card Match directly exercises visuospatial short-term memory, associative recall, and attentional control. By rewarding low move counts and unbroken match combos, the scoring system nudges players toward deliberate memory encoding instead of impulsive trial-and-error clicking.',
      'Because every symbol renders cleanly as native vector text with CSS gradients instead of heavy sprite sheets, the deck deals instantly with zero image latency and stays razor-sharp across every phone and desktop resolution.',
    ],
    faqs: [
      {
        question: 'When does the stopwatch start counting in Quantum Card Match?',
        answer: 'The timer stays paused at 0 seconds until you flip your very first card, giving you time to select your preferred difficulty comfortably.',
      },
      {
        question: 'How does the Combo multiplier boost my score?',
        answer: 'Matching pairs back-to-back without an intervening mismatch increases your live Combo counter, and your highest unbroken streak adds bonus points to your final score.',
      },
      {
        question: 'Why does the board pause briefly after a mismatch?',
        answer: 'A brief 0.72-second reveal locks extra clicks so you have enough time to memorize both revealed symbols cleanly without accidentally opening a third card.',
      },
      {
        question: 'Is Quantum Card Match friendly for colorblind players?',
        answer: 'Yes. Every card pair combines a unique geometric shape, a distinct color, and a printed word label underneath the icon.',
      },
      {
        question: 'Does using Quick Pair Peek stop me from finishing the board?',
        answer: 'No. Quick Pair Peek highlights one matching pair for one second to help you break through a block, applying only a small point adjustment to your final score.',
      },
    ],
  },

  'pulse-sequence-echo': {
    overview: [
      'Pulse Sequence Echo is a vibrant audio-visual pattern trainer where four luminous synth pads—Emerald, Amber, Cyan, and Magenta—illuminate in expanding rhythms accompanied by clean Web Audio musical tones. After each demonstration completes, you must replay the entire sequence in exact order.',
      'Every successful round appends one freshly randomized pulse to the end of the chain, pushing your sequential recall smoothly from effortless three-note melodies into thrilling double-digit memory runs. Two thoughtful rule modes let you tailor the challenge: Classic mode enforces classic single-mistake tension, while Relaxed mode grants three lives plus an on-demand Replay Pattern button for stress-free practice.',
      'For players seeking an adrenaline spike, flipping Turbo Speed accelerates both flash duration and cadence, turning familiar four-pad melodies into razor-sharp reflexes and sustained focus drills.',
    ],
    howToPlay: [
      'Choose Classic (1 Life) or Relaxed (3 Lives), and toggle Normal Speed or Turbo Speed from the top bar.',
      'Tap Start Sequence to watch and listen as the first glowing pad lights up and plays its distinct musical tone.',
      'Once the banner reads "Your turn!", tap the matching colored pad (or press keyboard keys 1–4 or Q, W, A, S).',
      'Each cleared round automatically plays the previous sequence plus one brand-new pad at the end.',
      'Extend your streak as far as possible—every completed round awards fresh Brain XP and updates your personal best score.',
    ],
    controls: [
      { input: 'Tap Colored Pads / Keys 1–4', action: 'Plays the corresponding Emerald, Amber, Cyan, or Magenta pad during your input turn.' },
      { input: 'Alternate Keys Q, W, A, S', action: 'Ergonomic 2×2 keyboard layout mirroring the four pad quadrants on screen.' },
      { input: 'Classic / Relaxed Toggle', action: 'Switches between strict one-life arcade runs and three-life practice sessions.' },
      { input: 'Normal / Turbo Speed Toggle', action: 'Adjusts playback speed and awards higher points per round in Turbo mode.' },
      { input: 'Replay Pattern (Relaxed Mode)', action: 'Replays the current active sequence so you can verify a tricky section.' },
    ],
    strategies: [
      'Turn your device volume on! Each pad is tuned to a clean C-major chord note (C4, E4, G4, C5). Listening to the sequence as a short melody engages auditory loop memory alongside visual spatial memory.',
      'Use memory chunking once sequences pass five steps: instead of holding nine separate colors in your head, group them mentally into clean triplets like "1-3-2, 4-4-1, 2-3-4".',
      'Anchor patterns geometrically—trace imaginary shapes (diagonal slash, clockwise circle, L-corner) across the 2×2 pad cluster as the lights flash.',
      'Do not glance away during the early steps of round 10 or 12. Even if you already memorized steps 1 through 8, staying visually locked on the pads keeps your rhythm synchronized when the brand-new final pulse appears.',
      'On desktop, rest your fingers over Q, W, A, and S so your physical muscle memory mirrors the exact square geometry of the four pads.',
    ],
    about: [
      'Pulse Sequence Echo targets the phonological loop and sequential working memory—the cognitive systems responsible for holding phone numbers, spoken instructions, and multi-step procedures accurately in mind.',
      'Instead of downloading bulky audio files that can lag or desync on slow networks, all four harmonic synth tones are generated cleanly in real time via the browser’s native Web Audio oscillator API, guaranteeing zero-latency synchronization between light and sound.',
    ],
    faqs: [
      {
        question: 'Does Turbo Speed earn more points than Normal Speed?',
        answer: 'Yes. Each completed round in Turbo Speed awards higher score points than Normal Speed to reward faster pattern encoding.',
      },
      {
        question: 'Can I play Pulse Sequence Echo silently without audio?',
        answer: 'Absolutely. You can mute sound anytime from the top navigation speaker icon and rely entirely on the glowing neon pad flashes and numeric labels 1–4.',
      },
      {
        question: 'What is the difference between Classic and Relaxed modes?',
        answer: 'Classic mode ends the run immediately on a single wrong press, whereas Relaxed mode gives you three lives and unlocks the Replay Pattern button during your turn.',
      },
      {
        question: 'Is there an upper limit to how long a sequence can grow?',
        answer: 'No. Sequences expand infinitely for as long as you can accurately recall and repeat each step.',
      },
      {
        question: 'Why are the four pads tuned to different musical pitches?',
        answer: 'Mapping distinct musical pitches (C4, E4, G4, and C5) to each quadrant allows your brain to remember sequences as memorable melodies rather than isolated color flashes.',
      },
    ],
  },

  'flash-number-recall': {
    overview: [
      'Flash Number Recall is inspired by the famous primate working-memory experiment commonly known as the Chimp Test—a challenge where young chimpanzees famously stunned cognitive researchers by memorizing scattered number positions in a fraction of a second. Now you can put your own eidetic snapshot memory to the test across a sleek 5×5 neon grid.',
      'Each session starts comfortably with four numbers (1 through 4) scattered across twenty-five cells and climbs all the way toward eighteen numbers as you prove your recall. Two authentic game modes let you train both self-paced and high-speed encoding: Classic mode hides every remaining tile the exact millisecond you tap 1, while Timed Flash automatically masks the entire grid after a brief countdown.',
      'With three forgiving lives per session, clear red/cyan error feedback after a slip, and instant scoring after every completed board, Flash Number Recall turns rapid visuospatial indexing into an addictive daily benchmark.',
    ],
    howToPlay: [
      'Choose Classic (Hide on 1) or Timed Flash from the top control bar and tap Start Test.',
      'Inspect the scattered numbers across the 5×5 grid and build a quick mental map from lowest to highest.',
      'In Classic mode, study for as long as you need—the moment you tap tile 1, all remaining numbers flip into solid amber blocks. In Timed Flash mode, all tiles mask automatically once the short flash expires.',
      'Tap the masked amber blocks in strict ascending numerical order (2, 3, 4, and onward) without hitting any tile out of sequence.',
      'Complete the board cleanly to advance to one additional number on the next round. Three mistakes end the run and record your cumulative Brain Score.',
    ],
    controls: [
      { input: 'Tap / Click Number Tile', action: 'Selects the next ascending number in sequence (triggers masking on tile 1 in Classic mode).' },
      { input: 'Classic Mode Button', action: 'Starts a fresh 3-life session where tiles mask immediately after tapping tile 1.' },
      { input: 'Timed Flash Mode Button', action: 'Starts a fresh 3-life session where tiles auto-hide after a brief timed preview.' },
      { input: 'Next / Retry Buttons', action: 'Advances smoothly to the next number count after a win, or retries the current level after a slip.' },
      { input: 'Fullscreen Toggle', action: 'Centers the 5×5 grid distraction-free for razor-sharp visual focus.' },
    ],
    strategies: [
      'Trace an invisible connecting path with your eyes from 1 → 2 → 3 → 4 → 5 before touching the screen. Remembering a single continuous geometric zigzag is far easier than memorizing isolated grid coordinates.',
      'In Classic mode, do not rush your first tap on tile 1—use two extra seconds to rehearse the second half of the path (numbers 5 through 9) twice before triggering the mask.',
      'Group high-number boards into two clear visual clusters: anchor 1–4 as an opening shape (like a triangle or slash), then hold 5–8 as a separate secondary constellation.',
      'Keep your eyes soft and centered on the middle of the 5×5 grid during Timed Flash mode so your peripheral vision captures corner digits without wasting milliseconds darting edge to edge.',
      'After tapping tile 1, move with steady, confident rhythm rather than pausing too long—eidetic visual impressions fade rapidly within two to three seconds.',
    ],
    about: [
      'Flash Number Recall trains rapid visuospatial encoding, iconic memory retention, and ordered spatial retrieval. Unlike verbal rote memory, succeeding beyond seven or eight digits encourages your brain to snapshot spatial relationships holistically.',
      'Every board shuffles coordinates with an unbiased Fisher-Yates algorithm so number clusters never repeat predictable bias patterns, keeping every run genuinely fresh and fair.',
    ],
    faqs: [
      {
        question: 'How many numbers can an average adult reliably recall in Flash Number Recall?',
        answer: 'Most players clear 6 to 8 numbers consistently on their first few attempts, while practiced players using path-tracing strategies regularly reach 10 to 13 numbers.',
      },
      {
        question: 'What happens when I tap the wrong masked tile?',
        answer: 'The round pauses immediately, reveals all remaining hidden numbers so you can see where the expected digit sat, deducts one of your three lives, and lets you retry that same difficulty level.',
      },
      {
        question: 'Why does Timed Flash award more points per round than Classic mode?',
        answer: 'Because Timed Flash limits your preview window automatically and removes the ability to study indefinitely before tapping tile 1, each cleared board earns a higher point bonus.',
      },
      {
        question: 'Does tapping an empty dark background square cost a life?',
        answer: 'No. Empty cells without hidden numbers are safely disabled so accidental edge taps never unfairly penalize your run.',
      },
      {
        question: 'How high can the number count climb in one session?',
        answer: 'Sessions scale steadily from 4 numbers all the way up to 18 simultaneous numbers on the 25-tile grid.',
      },
    ],
  },

  'matrix-tile-flash': {
    overview: [
      'Matrix Tile Flash is a pure visuospatial sketchpad workout that challenges how accurately your mind captures and reconstructs glowing geometric patterns. Each round briefly illuminates a constellation of cyan cells inside a dark matrix, then switches off the lights and invites you to tap back the exact illuminated blueprint.',
      'Beginning gently on a 3×3 board with three glowing tiles, the arena expands seamlessly across 4×4, 5×5, and full 6×6 matrices holding up to eighteen glowing cells as your level climbs. Each round allows one forgiving slip before costing a life, and every session grants two tactical Reflash peeks when a tricky pattern threatens your streak.',
      'Clean visual feedback separates correct picks in bright cyan, wrong taps in crimson, and missed cells in amber after a failed round—helping you instantly learn where your mental snapshot drifted.',
    ],
    howToPlay: [
      'Press Start Matrix to begin at Level 1 on a crisp 3×3 board.',
      'Keep your eyes centered as the target cyan pattern flashes brightly for roughly 1.2 to 1.7 seconds.',
      'Once the lights switch off, tap every square that you remember seeing illuminated. Order does not matter—you can tap the remembered tiles in any sequence.',
      'Match every single target tile to advance automatically to the next level with higher points and larger grids.',
      'Be mindful of wrong taps: hitting two wrong squares on a single board ends the round and deducts one of your three lives.',
    ],
    controls: [
      { input: 'Tap / Click Grid Cell', action: 'Marks a cell as part of your recalled pattern during the recall phase.' },
      { input: 'Reflash Button (2 per run)', action: 'Re-illuminates the active level’s pattern briefly for 0.95 seconds if you need a second glimpse.' },
      { input: 'Start / Restart Button', action: 'Launches a fresh 3-life run starting back at Level 1.' },
      { input: 'Retry Level Button', action: 'Generates a fresh pattern at your current difficulty level after losing a life.' },
      { input: 'Fullscreen Toggle', action: 'Maximizes tile sizing on phones and tablets for comfortable thumb tapping.' },
    ],
    strategies: [
      'Never count individual tiles! Instead, look for instant shapes—letters like L, T, Z, plus signs, diagonal staircases, or compact 2×2 squares—and hold two small shapes instead of nine loose dots.',
      'On denser 5×5 and 6×6 boards, sometimes the EMPTY dark spaces form a simpler shape than the glowing cyan tiles. Memorizing a clean dark cross or empty corner can let you fill everything around it effortlessly.',
      'Tap the most fragile outer corner or isolated outlier tile FIRST as soon as the flash fades, because solid central clusters stay intact in visual memory longer than lone edge squares.',
      'Save your two Reflash charges for Levels 7 through 12 when the board shifts to 5×5 and 6×6 layouts—that is where an extra 1-second glance preserves long high-score runs.',
      'Keep a soft, wide gaze across the whole matrix during the flash phase instead of scanning tile-by-tile like reading a book.',
    ],
    about: [
      'Matrix Tile Flash directly exercises the visuospatial sketchpad component of working memory alongside perceptual chunking. Psychologists use visual pattern-span matrices to measure how effectively the brain compresses raw spatial noise into structured visual objects.',
      'All grid transitions, flash timers, and glow states run on pure CSS transforms and guarded React timers, guaranteeing crisp responsiveness and zero dropped frames across mobile and desktop browsers.',
    ],
    faqs: [
      {
        question: 'Does the order in which I tap the glowing tiles matter?',
        answer: 'No. Unlike sequence games, Matrix Tile Flash evaluates only the final set of tiles—you may tap the remembered squares in whatever order feels fastest.',
      },
      {
        question: 'How many mistakes can I make before losing a life?',
        answer: 'You get one minor slip tolerance per board. Making a second wrong tap on the same board ends that round, shows any missed tiles in amber, and deducts one life.',
      },
      {
        question: 'When does the grid expand from 3×3 to larger sizes?',
        answer: 'Levels 1–2 play on 3×3, Levels 3–5 expand to 4×4, Levels 6–9 play on 5×5, and Level 10 onward challenges you on a full 6×6 matrix.',
      },
      {
        question: 'How does the Reflash button work?',
        answer: 'You receive two Reflash charges per full run. Tapping Reflash during your recall turn flashes the target pattern again for nearly a full second without resetting tiles you already found.',
      },
      {
        question: 'Does my progress save if I reach a new personal best?',
        answer: 'Yes. Every cleared level updates your cumulative score and immediately saves personal bests and Brain XP to your browser profile.',
      },
    ],
  },

  'dual-echo-memory': {
    overview: [
      'Dual Echo Memory brings the renowned Dual N-Back working-memory protocol into an approachable, crystal-clear browser interface. In every trial, two independent streams of information arrive simultaneously: one glowing indigo square inside a 3×3 spatial grid, and one crisp letter cue displayed above the board (and spoken aloud when browser speech audio is enabled).',
      'Your task is to monitor both channels concurrently and press Position Match whenever the current glowing square sits in the exact same spot as N turns earlier, and Letter Match whenever the current letter matches the letter from N turns earlier—or press BOTH if both channels match on the same turn!',
      'Choose 1-Back to learn the rhythm comfortably, 2-Back for the gold-standard daily working-memory drill, or 3-Back for an intense elite focus challenge. At the end of every eighteen-trial run, Dual Echo Memory displays your exact Position Hits, Letter Hits, False Alarms, and overall accuracy percentage.',
    ],
    howToPlay: [
      'Select your target depth along the top bar: 1-Back (compare to previous step), 2-Back (compare to 2 steps ago), or 3-Back (compare to 3 steps ago).',
      'Tap Start Drill and observe the brief warm-up steps (1, 2, or 3 steps) where you simply absorb the opening positions and letters.',
      'On every scored trial thereafter, compare the glowing grid position and the displayed/spoken letter against the exact trial that appeared N steps back.',
      'Tap Position Match (or press key A) if the grid square matches N turns ago. Tap Letter Match (or press key L) if the letter matches N turns ago. If both match on the same turn, press both buttons before the next trial starts.',
      'Complete all 18 scored trials to view your full accuracy report and claim your Brain Score and XP.',
    ],
    controls: [
      { input: 'Position Match Button / Key A', action: 'Signals that the current glowing cell matches the cell from N steps earlier.' },
      { input: 'Letter Match Button / Key L', action: 'Signals that the current letter matches the letter from N steps earlier.' },
      { input: '1-Back / 2-Back / 3-Back Buttons', action: 'Switches working-memory depth and starts a fresh balanced 18-trial session.' },
      { input: 'Audio Mute Toggle (Top Bar)', action: 'Mutes spoken letter narration while keeping the visual Letter Cue badge active.' },
      { input: 'Fullscreen Mode', action: 'Eliminates page distractions so you can lock into a steady dual-channel rhythm.' },
    ],
    strategies: [
      'Start on 1-Back for a single two-minute warm-up session even if you feel confident. Getting comfortable with pressing A, L, or Both simultaneously prevents mechanical hesitation once you move up to 2-Back.',
      'Do not try to over-verbalize the grid positions! Let your ears track the repeating stream of letters (C, H, K, L, Q, R, S, T) while your eyes passively track the spatial flashes on the 3×3 square.',
      'Maintain a rolling mental window of exactly N items and deliberately drop anything older than N steps. Trying to remember the entire history from trial 1 creates unnecessary cognitive interference.',
      'Stay calm after a false alarm (red flash) or missed target—one mistake is completely normal in Dual N-Back. Immediately refocus on the current trial and the last N items so one slip does not cascade into three missed trials.',
      'Aim for 80%+ overall accuracy consistently on 2-Back across several days before stepping up to the intense 3-Back tier.',
    ],
    about: [
      'Dual N-Back is one of the most extensively studied paradigms in cognitive neuroscience because it simultaneously engages visuospatial updating, verbal-auditory buffering, interference control, and divided attention.',
      'Our sequence generator uses an eight-letter phonetically distinct alphabet (C, H, K, L, Q, R, S, T) and guarantees balanced match probabilities across both streams so every 18-trial session feels fair, engaging, and consistent. Where supported, native Web Speech synthesis speaks each letter clearly with zero audio file downloads.',
    ],
    faqs: [
      {
        question: 'Can BOTH Position Match and Letter Match be true on the exact same turn?',
        answer: 'Yes! When both the glowing grid square and the letter match the trial from N turns earlier, press both Position Match (A) and Letter Match (L) during that turn for double credit.',
      },
      {
        question: 'Why are the match buttons disabled during the first 1, 2, or 3 steps?',
        answer: 'Those opening steps are the warm-up buffer needed to fill your N-step memory window—there is no earlier trial N steps back to compare against yet.',
      },
      {
        question: 'What if my browser does not speak the letters aloud?',
        answer: 'Dual Echo Memory always displays each trial’s letter clearly in the high-contrast Letter Cue pill directly above the 3×3 grid, and falls back smoothly to subtle audio tones if speech synthesis is unavailable or muted.',
      },
      {
        question: 'How is my final accuracy percentage calculated?',
        answer: 'Accuracy measures total correct Position and Letter hits divided by total match opportunities plus any false-alarm button presses, rewarding precision rather than random button mashing.',
      },
      {
        question: 'How often should I play Dual Echo Memory?',
        answer: 'One to two focused 18-trial sessions per day (roughly 2 to 4 minutes) is an ideal mental workout without causing cognitive fatigue.',
      },
    ],
  },
};
