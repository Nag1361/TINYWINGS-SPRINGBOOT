import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import PlayShell from '../../components/PlayShell';

const SHAPES = [
  { id: 'circle', label: 'Circle', color: '#829B87', path: <circle cx="32" cy="32" r="22" /> },
  {
    id: 'triangle',
    label: 'Triangle',
    color: '#C88F78',
    path: <polygon points="32,10 54,52 10,52" />,
  },
  {
    id: 'square',
    label: 'Square',
    color: '#343B59',
    path: <rect x="12" y="12" width="40" height="40" rx="6" />,
  },
  {
    id: 'star',
    label: 'Star',
    color: '#D4A359',
    path: (
      <polygon points="32,8 39,23 55,25 43,36 46,53 32,45 18,53 21,36 9,25 25,23" />
    ),
  },
];

export default function ShapeMatchingGame() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [matched, setMatched] = useState(0);
  const [note, setNote] = useState('Choose the matching shape for the dotted outline!');

  return (
    <PlayShell title="Shape Matcher" showBackToHub onNavigateParent={() => navigate('/dashboard')}>
      {() => {
        const target = SHAPES[step % SHAPES.length];

        function pick(shape) {
          if (shape.id === target.id) {
            setMatched((m) => m + 1);
            setNote(`Nice match! ${shape.label} fits right in.`);
            setStep((s) => s + 1);
          } else {
            setNote(`That is a ${shape.label}. Find the ${target.label}!`);
          }
        }

        return (
          <div className="rounded-[2rem] bg-[#FFFCF7] border border-sage-200 p-6 sm:p-10 text-center space-y-6 shadow-xs">
            <p className="text-xs text-muted">Matched shapes: {matched}</p>
            <div className="space-y-2">
              <h2 className="font-display text-2xl text-ink">Match the {target.label}</h2>
              <div className="mx-auto w-28 h-28 rounded-3xl border-2 border-dashed border-sage-400 bg-[#F8F3EA] flex items-center justify-center">
                <svg width="64" height="64" viewBox="0 0 64 64" fill={target.color} fillOpacity="0.25" stroke={target.color} strokeWidth="2.5">
                  {target.path}
                </svg>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-xl mx-auto">
              {SHAPES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => pick(s)}
                  aria-label={`Match shape ${s.label}`}
                  className="rounded-2xl border border-sage-200 bg-[#F8F3EA]/70 hover:bg-[#F8F3EA] p-4 flex flex-col items-center gap-2 cursor-pointer"
                >
                  <svg width="52" height="52" viewBox="0 0 64 64" fill={s.color}>
                    {s.path}
                  </svg>
                  <span className="text-xs font-semibold text-ink">{s.label}</span>
                </button>
              ))}
            </div>

            <p role="status" className="inline-flex items-center gap-2 text-sm font-medium text-sage-800">
              <Sparkles className="h-4 w-4 text-[#C88F78]" />
              {note}
            </p>
          </div>
        );
      }}
    </PlayShell>
  );
}
