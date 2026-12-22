import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Sparkles } from 'lucide-react';
import PlayShell from '../../components/PlayShell';

const PALETTE_ITEMS = [
  { id: 'sage', name: 'Agave Leaf', hex: '#829B87' },
  { id: 'clay', name: 'Warm Clay', hex: '#C88F78' },
  { id: 'indigo', name: 'Evening Sky', hex: '#343B59' },
  { id: 'lavender', name: 'Soft Lavender', hex: '#C8BEDB' },
  { id: 'sun', name: 'Sunbeam Gold', hex: '#E3B768' },
  { id: 'forest', name: 'Deep Moss', hex: '#304B40' },
];

export default function ColorExplorerGame() {
  const navigate = useNavigate();
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('Tap the matching color circle calmly!');

  return (
    <PlayShell title="Color Explorer" showBackToHub onNavigateParent={() => navigate('/dashboard')}>
      {({ difficulty }) => {
        const visibleCount = difficulty === 'gentle' ? 3 : difficulty === 'standard' ? 4 : 6;
        const choices = PALETTE_ITEMS.slice(0, visibleCount);
        const target = choices[round % choices.length];

        function handlePick(item) {
          if (item.id === target.id) {
            setScore((s) => s + 1);
            setFeedback(`Wonderful! That is ${item.name}.`);
            setRound((r) => r + 1);
          } else {
            setFeedback(`That one is ${item.name}. Try finding ${target.name}.`);
          }
        }

        return (
          <div className="rounded-[2rem] bg-[#FFFCF7] border border-sage-200 p-6 sm:p-10 text-center space-y-6 shadow-xs">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>Matches: {score}</span>
              <button
                type="button"
                onClick={() => {
                  setRound(0);
                  setScore(0);
                  setFeedback('Fresh round! Tap the matching color circle.');
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-sage-200 px-2.5 py-1 hover:bg-sage-50 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-sage-700">Find This Color</p>
              <h2 className="font-display text-3xl text-ink">{target.name}</h2>
              <div
                className="mx-auto w-20 h-20 rounded-full border-4 border-white shadow-md"
                style={{ backgroundColor: target.hex }}
                aria-hidden="true"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-xl mx-auto">
              {choices.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePick(item)}
                  aria-label={`Choose color ${item.name}`}
                  className="rounded-2xl border border-sage-200 bg-[#F8F3EA]/70 hover:bg-[#F8F3EA] p-4 flex flex-col items-center gap-2 transition-transform active:scale-95 cursor-pointer"
                >
                  <span
                    className="h-14 w-14 rounded-full border-2 border-white shadow-xs"
                    style={{ backgroundColor: item.hex }}
                  />
                  <span className="text-xs font-semibold text-ink">{item.name}</span>
                </button>
              ))}
            </div>

            <p role="status" className="inline-flex items-center gap-2 text-sm font-medium text-sage-800">
              <Sparkles className="h-4 w-4 text-[#C88F78]" />
              {feedback}
            </p>
          </div>
        );
      }}
    </PlayShell>
  );
}
