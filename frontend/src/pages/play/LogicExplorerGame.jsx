import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import PlayShell from '../../components/PlayShell';

const LOGIC_ROUNDS = [
  {
    prompt: 'What comes next in the garden pattern?',
    sequence: ['🌿', '🦋', '🌿', '🦋', '🌿', '?'],
    options: [
      { id: 'butterfly', label: 'Butterfly', icon: '🦋' },
      { id: 'leaf', label: 'Leaf', icon: '🌿' },
      { id: 'cloud', label: 'Cloud', icon: '☁️' },
    ],
    answerId: 'butterfly',
  },
  {
    prompt: 'Which quiet friend does NOT fly?',
    sequence: ['🦉', '🦋', '🐢', '🐝'],
    options: [
      { id: 'owl', label: 'Owl', icon: '🦉' },
      { id: 'turtle', label: 'Turtle', icon: '🐢' },
      { id: 'bee', label: 'Bee', icon: '🐝' },
    ],
    answerId: 'turtle',
  },
  {
    prompt: 'Complete the rhythm: Moon, Star, Star, Moon, Star, ___',
    sequence: ['🌙', '⭐', '⭐', '🌙', '⭐', '?'],
    options: [
      { id: 'moon', label: 'Moon', icon: '🌙' },
      { id: 'star', label: 'Star', icon: '⭐' },
      { id: 'sun', label: 'Sun', icon: '☀️' },
    ],
    answerId: 'star',
  },
];

export default function LogicExplorerGame() {
  const navigate = useNavigate();
  const [roundIdx, setRoundIdx] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [feedback, setFeedback] = useState('Look closely at the pattern and choose calmly!');

  const current = LOGIC_ROUNDS[roundIdx % LOGIC_ROUNDS.length];

  function handleAnswer(option) {
    if (option.id === current.answerId) {
      setSolvedCount((c) => c + 1);
      setFeedback(`Spot on! ${option.label} completes the puzzle.`);
      setRoundIdx((r) => r + 1);
    } else {
      setFeedback(`Not quite ${option.label}. Take another gentle look at the sequence!`);
    }
  }

  return (
    <PlayShell title="Calm Logic Patterns" showBackToHub onNavigateParent={() => navigate('/dashboard')}>
      {() => (
        <div className="rounded-[2rem] bg-[#FFFCF7] border border-sage-200 p-6 sm:p-10 text-center space-y-6 shadow-xs">
          <p className="text-xs text-muted">Puzzles solved: {solvedCount}</p>
          <h2 className="font-display text-2xl text-ink">{current.prompt}</h2>

          <div className="rounded-3xl bg-[#F8F3EA] border border-sage-200/80 p-5 flex flex-wrap items-center justify-center gap-4 max-w-xl mx-auto">
            {current.sequence.map((item, idx) => (
              <span
                key={`${roundIdx}-${idx}`}
                className="h-14 w-14 rounded-2xl bg-[#FFFCF7] border border-sage-200 flex items-center justify-center text-2xl font-display text-ink"
              >
                {item}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-3 max-w-md mx-auto">
            {current.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleAnswer(opt)}
                aria-label={`Choose ${opt.label}`}
                className="rounded-2xl border border-sage-200 bg-[#F8F3EA]/70 hover:bg-[#F8F3EA] px-5 py-3.5 flex items-center gap-2 cursor-pointer"
              >
                <span className="text-2xl" aria-hidden="true">
                  {opt.icon}
                </span>
                <span className="text-sm font-semibold text-ink">{opt.label}</span>
              </button>
            ))}
          </div>

          <p role="status" className="inline-flex items-center gap-2 text-sm font-medium text-sage-800">
            <Sparkles className="h-4 w-4 text-[#C88F78]" />
            {feedback}
          </p>
        </div>
      )}
    </PlayShell>
  );
}
