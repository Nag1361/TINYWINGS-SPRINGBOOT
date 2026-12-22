import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Sparkles } from 'lucide-react';
import PlayShell from '../../components/PlayShell';

const CREATURES = [
  { id: 'bunny', name: 'Bunny', badge: '🐇', bg: '#E1DDEB' },
  { id: 'owl', name: 'Owl', badge: '🦉', bg: '#F8F3EA' },
  { id: 'fox', name: 'Fox', badge: '🦊', bg: '#FBECE4' },
  { id: 'duck', name: 'Duck', badge: '🦆', bg: '#E9F2EC' },
  { id: 'bear', name: 'Bear', badge: '🐻', bg: '#F3ECE6' },
  { id: 'frog', name: 'Frog', badge: '🐸', bg: '#E4EFE6' },
];

function buildDeck(pairCount) {
  const chosen = CREATURES.slice(0, pairCount);
  const cards = [...chosen, ...chosen].map((c, idx) => ({
    uid: `${c.id}-${idx}`,
    ...c,
  }));
  const interleaved = [];
  for (let i = 0; i < chosen.length; i += 1) {
    interleaved.push(cards[i]);
    interleaved.push(cards[((i + 1) % chosen.length) + chosen.length]);
  }
  return interleaved;
}

function MemoryBoard({ difficulty }) {
  const pairCount = difficulty === 'gentle' ? 3 : difficulty === 'standard' ? 4 : 6;
  const deck = useMemo(() => buildDeck(pairCount), [pairCount]);
  const [flipped, setFlipped] = useState([]);
  const [matchedIds, setMatchedIds] = useState([]);
  const [moves, setMoves] = useState(0);
  const solved = matchedIds.length === pairCount;

  function flipCard(idx) {
    const card = deck[idx];
    if (!card || matchedIds.includes(card.id) || flipped.includes(idx) || flipped.length >= 2) {
      return;
    }
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const first = deck[nextFlipped[0]];
      const second = deck[nextFlipped[1]];
      if (first.id === second.id) {
        setMatchedIds((prev) => [...prev, first.id]);
        setFlipped([]);
      } else {
        window.setTimeout(() => setFlipped([]), 650);
      }
    }
  }

  function resetGame() {
    setFlipped([]);
    setMatchedIds([]);
    setMoves(0);
  }

  return (
    <div className="rounded-[2rem] bg-[#FFFCF7] border border-sage-200 p-6 sm:p-10 space-y-6 shadow-xs text-center">
      <div className="flex items-center justify-between text-xs text-muted">
        <span>
          Pairs found: {matchedIds.length}/{pairCount} · Moves: {moves}
        </span>
        <button
          type="button"
          onClick={resetGame}
          className="inline-flex items-center gap-1 rounded-lg border border-sage-200 px-2.5 py-1 hover:bg-sage-50 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Shuffle Again
        </button>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 sm:gap-4 max-w-xl mx-auto">
        {deck.map((card, idx) => {
          const open = flipped.includes(idx) || matchedIds.includes(card.id);
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => flipCard(idx)}
              aria-label={open ? card.name : `Hidden memory tile ${idx + 1}`}
              className="h-24 rounded-2xl border border-sage-200 flex flex-col items-center justify-center transition-all cursor-pointer"
              style={{ backgroundColor: open ? card.bg : '#F8F3EA' }}
            >
              {open ? (
                <>
                  <span className="text-3xl" aria-hidden="true">
                    {card.badge}
                  </span>
                  <span className="text-[11px] font-semibold text-ink mt-1">{card.name}</span>
                </>
              ) : (
                <span className="font-display text-xl text-sage-600">?</span>
              )}
            </button>
          );
        })}
      </div>

      {solved && (
        <p role="status" className="inline-flex items-center gap-2 text-sm font-semibold text-sage-800">
          <Sparkles className="h-4 w-4 text-[#C88F78]" />
          All gentle pairs found in {moves} moves!
        </p>
      )}
    </div>
  );
}

export default function AnimalMemoryGame() {
  const navigate = useNavigate();
  return (
    <PlayShell title="Animal Memory Flip" showBackToHub onNavigateParent={() => navigate('/dashboard')}>
      {({ difficulty }) => <MemoryBoard difficulty={difficulty} />}
    </PlayShell>
  );
}
