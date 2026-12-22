import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import PlayShell from '../../components/PlayShell';

const ITEMS = [
  { label: 'butterflies', icon: '🦋' },
  { label: 'green leaves', icon: '🍃' },
  { label: 'warm stars', icon: '⭐' },
  { label: 'little apples', icon: '🍎' },
];

export default function CountingAdventureGame() {
  const navigate = useNavigate();
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState('Count the objects gently, then pick the number!');

  return (
    <PlayShell title="Counting Meadow" showBackToHub onNavigateParent={() => navigate('/dashboard')}>
      {({ difficulty }) => {
        const maxCount = difficulty === 'gentle' ? 5 : difficulty === 'standard' ? 8 : 12;
        const targetCount = ((round * 2) % maxCount) + 1;
        const theme = ITEMS[round % ITEMS.length];
        const choices = Array.from({ length: maxCount }, (_, i) => i + 1);

        function choose(num) {
          if (num === targetCount) {
            setScore((s) => s + 1);
            setMessage(`Lovely! There were ${num} ${theme.label}.`);
            setRound((r) => r + 1);
          } else {
            setMessage(`Try counting again slowly—not ${num}.`);
          }
        }

        return (
          <div className="rounded-[2rem] bg-[#FFFCF7] border border-sage-200 p-6 sm:p-10 text-center space-y-6 shadow-xs">
            <p className="text-xs text-muted">Correct counts: {score}</p>
            <h2 className="font-display text-2xl sm:text-3xl text-ink">
              How many {theme.label} do you see?
            </h2>

            <div className="min-h-28 rounded-3xl bg-[#F8F3EA] border border-sage-200/80 p-6 flex flex-wrap items-center justify-center gap-4 max-w-xl mx-auto">
              {Array.from({ length: targetCount }, (_, i) => (
                <span key={i} className="text-4xl select-none" aria-hidden="true">
                  {theme.icon}
                </span>
              ))}
              <span className="sr-only">
                {targetCount} {theme.label}
              </span>
            </div>

            <div className="flex flex-wrap justify-center gap-2.5 max-w-xl mx-auto">
              {choices.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => choose(n)}
                  aria-label={`Select count ${n}`}
                  className="h-12 w-12 rounded-2xl border border-sage-200 bg-[#FFFCF7] hover:bg-sage-100 font-display text-lg text-ink cursor-pointer"
                >
                  {n}
                </button>
              ))}
            </div>

            <p role="status" className="inline-flex items-center gap-2 text-sm font-medium text-sage-800">
              <Sparkles className="h-4 w-4 text-[#C88F78]" />
              {message}
            </p>
          </div>
        );
      }}
    </PlayShell>
  );
}
