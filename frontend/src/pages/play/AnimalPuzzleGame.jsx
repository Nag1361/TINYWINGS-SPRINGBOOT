import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Sparkles } from 'lucide-react';
import PlayShell from '../../components/PlayShell';

const PIECES_4 = [
  { id: 0, label: 'Sunlit Cloud', emoji: '☁️', sky: '#E1DDEB' },
  { id: 1, label: 'Flutter Butterfly', emoji: '🦋', sky: '#F8F3EA' },
  { id: 2, label: 'Green Leaf', emoji: '🌿', sky: '#E9F2EC' },
  { id: 3, label: 'Warm Nest', emoji: '🪺', sky: '#FBECE4' },
];

const PIECES_6 = [
  ...PIECES_4,
  { id: 4, label: 'Little Owl', emoji: '🦉', sky: '#F3ECE6' },
  { id: 5, label: 'Morning Star', emoji: '⭐', sky: '#FCF5DF' },
];

function initialOrder(size) {
  return size === 4 ? [2, 0, 3, 1] : [3, 1, 5, 0, 4, 2];
}

function PuzzleBoard({ difficulty }) {
  const size = difficulty === 'gentle' ? 4 : 6;
  const pieces = size === 4 ? PIECES_4 : PIECES_6;
  const [order, setOrder] = useState(() => initialOrder(size));
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [swaps, setSwaps] = useState(0);

  const solved = order.every((pieceId, idx) => pieceId === idx);

  function handleTileClick(idx) {
    if (selectedIdx === null) {
      setSelectedIdx(idx);
      return;
    }
    if (selectedIdx === idx) {
      setSelectedIdx(null);
      return;
    }
    setOrder((prev) => {
      const next = [...prev];
      const temp = next[selectedIdx];
      next[selectedIdx] = next[idx];
      next[idx] = temp;
      return next;
    });
    setSwaps((s) => s + 1);
    setSelectedIdx(null);
  }

  function resetPuzzle() {
    setOrder(initialOrder(size));
    setSelectedIdx(null);
    setSwaps(0);
  }

  return (
    <div className="rounded-[2rem] bg-[#FFFCF7] border border-sage-200 p-6 sm:p-10 text-center space-y-6 shadow-xs">
      <div className="flex items-center justify-between text-xs text-muted">
        <span>Tap two tiles to swap them into order (1 → {size}) · Swaps: {swaps}</span>
        <button
          type="button"
          onClick={resetPuzzle}
          className="inline-flex items-center gap-1 rounded-lg border border-sage-200 px-2.5 py-1 hover:bg-sage-50 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div
        className={`grid gap-3 sm:gap-4 max-w-md mx-auto ${size === 4 ? 'grid-cols-2' : 'grid-cols-3'}`}
      >
        {order.map((pieceId, idx) => {
          const piece = pieces[pieceId];
          const isSelected = selectedIdx === idx;
          return (
            <button
              key={piece.id}
              type="button"
              onClick={() => handleTileClick(idx)}
              aria-label={`Puzzle tile ${piece.id + 1}: ${piece.label}`}
              className={`h-28 rounded-2xl border-2 p-3 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                isSelected ? 'border-[#343B59] scale-[1.03] shadow-sm' : 'border-sage-200'
              }`}
              style={{ backgroundColor: piece.sky }}
            >
              <span className="text-[11px] font-bold text-muted">#{piece.id + 1}</span>
              <span className="text-3xl" aria-hidden="true">
                {piece.emoji}
              </span>
              <span className="text-xs font-semibold text-ink">{piece.label}</span>
            </button>
          );
        })}
      </div>

      {solved && (
        <p role="status" className="inline-flex items-center gap-2 text-sm font-semibold text-sage-800">
          <Sparkles className="h-4 w-4 text-[#C88F78]" />
          Story scene completed calmly in {swaps} swaps!
        </p>
      )}
    </div>
  );
}

export default function AnimalPuzzleGame() {
  const navigate = useNavigate();
  return (
    <PlayShell title="Gentle Story Puzzle" showBackToHub onNavigateParent={() => navigate('/dashboard')}>
      {({ difficulty }) => <PuzzleBoard key={difficulty} difficulty={difficulty} />}
    </PlayShell>
  );
}
