'use client';

import React from 'react';
import dynamic from 'next/dynamic';

export interface GameComponentProps {
  onScore?: (score: number, xpEarned?: number) => void;
}

const LoadingStage = () => (
  <div className="game-loading">
    <div className="spinner" />
    <p>Initializing smooth game engine...</p>
  </div>
);

// PART 2-6 (Original 23 Games)
const MineGridLogic = dynamic(() => import('./games/MineGridLogic'), { ssr: false, loading: LoadingStage });
const PixelPicGrid = dynamic(() => import('./games/PixelPicGrid'), { ssr: false, loading: LoadingStage });
const SingleStrokePath = dynamic(() => import('./games/SingleStrokePath'), { ssr: false, loading: LoadingStage });
const NeonLightsToggle = dynamic(() => import('./games/NeonLightsToggle'), { ssr: false, loading: LoadingStage });

const LaserPrismOptics = dynamic(() => import('./games/LaserPrismOptics'), { ssr: false, loading: LoadingStage });
const CipherCodeBreaker = dynamic(() => import('./games/CipherCodeBreaker'), { ssr: false, loading: LoadingStage });
const IslandBridgeLink = dynamic(() => import('./games/IslandBridgeLink'), { ssr: false, loading: LoadingStage });
const CyberDiskTower = dynamic(() => import('./games/CyberDiskTower'), { ssr: false, loading: LoadingStage });

const QuantumCardMatch = dynamic(() => import('./games/QuantumCardMatch'), { ssr: false, loading: LoadingStage });
const PulseSequenceEcho = dynamic(() => import('./games/PulseSequenceEcho'), { ssr: false, loading: LoadingStage });
const FlashNumberRecall = dynamic(() => import('./games/FlashNumberRecall'), { ssr: false, loading: LoadingStage });
const MatrixTileFlash = dynamic(() => import('./games/MatrixTileFlash'), { ssr: false, loading: LoadingStage });
const DualEchoMemory = dynamic(() => import('./games/DualEchoMemory'), { ssr: false, loading: LoadingStage });

const CageMathGrid = dynamic(() => import('./games/CageMathGrid'), { ssr: false, loading: LoadingStage });
const CrossSumMatrix = dynamic(() => import('./games/CrossSumMatrix'), { ssr: false, loading: LoadingStage });
const Target24Solver = dynamic(() => import('./games/Target24Solver'), { ssr: false, loading: LoadingStage });
const RapidMathSprint = dynamic(() => import('./games/RapidMathSprint'), { ssr: false, loading: LoadingStage });
const LogicSeriesIQ = dynamic(() => import('./games/LogicSeriesIQ'), { ssr: false, loading: LoadingStage });

const HiddenWordHunter = dynamic(() => import('./games/HiddenWordHunter'), { ssr: false, loading: LoadingStage });
const AnagramWordTwist = dynamic(() => import('./games/AnagramWordTwist'), { ssr: false, loading: LoadingStage });
const ColorClashReflex = dynamic(() => import('./games/ColorClashReflex'), { ssr: false, loading: LoadingStage });
const ChromaOddSpotter = dynamic(() => import('./games/ChromaOddSpotter'), { ssr: false, loading: LoadingStage });
const TorchLabyrinthEscape = dynamic(() => import('./games/TorchLabyrinthEscape'), { ssr: false, loading: LoadingStage });

// PART 7-8 (10 New Unlimited-Level Games)
const BinaryGridLogic = dynamic(() => import('./games/BinaryGridLogic'), { ssr: false, loading: LoadingStage });
const InequalityGridLogic = dynamic(() => import('./games/InequalityGridLogic'), { ssr: false, loading: LoadingStage });
const CrownZoneLogic = dynamic(() => import('./games/CrownZoneLogic'), { ssr: false, loading: LoadingStage });
const NeonCratePush = dynamic(() => import('./games/NeonCratePush'), { ssr: false, loading: LoadingStage });
const SchulteFocusGrid = dynamic(() => import('./games/SchulteFocusGrid'), { ssr: false, loading: LoadingStage });
const RoutePathRecall = dynamic(() => import('./games/RoutePathRecall'), { ssr: false, loading: LoadingStage });
const ReverseEchoSequence = dynamic(() => import('./games/ReverseEchoSequence'), { ssr: false, loading: LoadingStage });
const SpotTheShift = dynamic(() => import('./games/SpotTheShift'), { ssr: false, loading: LoadingStage });
const CrossMathEquationGrid = dynamic(() => import('./games/CrossMathEquationGrid'), { ssr: false, loading: LoadingStage });
const MentalShapeRotation = dynamic(() => import('./games/MentalShapeRotation'), { ssr: false, loading: LoadingStage });

const GAME_COMPONENTS: Record<string, React.ComponentType<GameComponentProps>> = {
  'mine-grid-logic': MineGridLogic,
  'pixel-pic-grid': PixelPicGrid,
  'single-stroke-path': SingleStrokePath,
  'neon-lights-toggle': NeonLightsToggle,
  'laser-prism-optics': LaserPrismOptics,
  'cipher-code-breaker': CipherCodeBreaker,
  'island-bridge-link': IslandBridgeLink,
  'cyber-disk-tower': CyberDiskTower,
  'quantum-card-match': QuantumCardMatch,
  'pulse-sequence-echo': PulseSequenceEcho,
  'flash-number-recall': FlashNumberRecall,
  'matrix-tile-flash': MatrixTileFlash,
  'dual-echo-memory': DualEchoMemory,
  'cage-math-grid': CageMathGrid,
  'cross-sum-matrix': CrossSumMatrix,
  'target-24-solver': Target24Solver,
  'rapid-math-sprint': RapidMathSprint,
  'logic-series-iq': LogicSeriesIQ,
  'hidden-word-hunter': HiddenWordHunter,
  'anagram-word-twist': AnagramWordTwist,
  'color-clash-reflex': ColorClashReflex,
  'chroma-odd-spotter': ChromaOddSpotter,
  'torch-labyrinth-escape': TorchLabyrinthEscape,
  'binary-grid-logic': BinaryGridLogic,
  'inequality-grid-logic': InequalityGridLogic,
  'crown-zone-logic': CrownZoneLogic,
  'neon-crate-push': NeonCratePush,
  'schulte-focus-grid': SchulteFocusGrid,
  'route-path-recall': RoutePathRecall,
  'reverse-echo-sequence': ReverseEchoSequence,
  'spot-the-shift': SpotTheShift,
  'crossmath-equation-grid': CrossMathEquationGrid,
  'mental-shape-rotation': MentalShapeRotation,
};

export function GameLoader({ slug, onScore }: { slug: string; onScore?: (score: number, xp?: number) => void }) {
  const Component = GAME_COMPONENTS[slug];
  if (!Component) {
    return (
      <div className="game-placeholder">
        <h3>Game Not Found</h3>
        <p>Please return to the home catalog and choose one of our 33 brain games.</p>
      </div>
    );
  }
  return <Component onScore={onScore} />;
}
