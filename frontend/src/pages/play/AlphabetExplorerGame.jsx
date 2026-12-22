import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Volume2 } from 'lucide-react';
import PlayShell from '../../components/PlayShell';

const LETTERS = [
  ['A', 'Apple'],
  ['B', 'Butterfly'],
  ['C', 'Cloud'],
  ['D', 'Duck'],
  ['E', 'Earth'],
  ['F', 'Feather'],
  ['G', 'Garden'],
  ['H', 'Honey'],
  ['I', 'Iris'],
  ['J', 'Jasmine'],
  ['K', 'Kite'],
  ['L', 'Leaf'],
  ['M', 'Moon'],
  ['N', 'Nest'],
  ['O', 'Owl'],
  ['P', 'Petal'],
  ['Q', 'Quiet'],
  ['R', 'Raindrop'],
  ['S', 'Sunbeam'],
  ['T', 'Tree'],
  ['U', 'Umbrella'],
  ['V', 'Violet'],
  ['W', 'Willow'],
  ['X', 'Xylophone'],
  ['Y', 'Yarn'],
  ['Z', 'Zinnia'],
];

function speakCalmly(text, enabled) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.85;
    utter.pitch = 1.05;
    window.speechSynthesis.speak(utter);
  } catch {
    // Graceful silent fallback
  }
}

export default function AlphabetExplorerGame() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(LETTERS[0]);

  return (
    <PlayShell title="Alphabet & Phonics" showBackToHub onNavigateParent={() => navigate('/dashboard')}>
      {({ playSettings }) => (
        <div className="rounded-[2rem] bg-[#FFFCF7] border border-sage-200 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="rounded-3xl bg-[#F8F3EA] border border-sage-200/80 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 rounded-2xl bg-[#343B59] text-[#FFFCF7] font-display text-4xl flex items-center justify-center">
                {selected[0]}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sage-700">Letter Spotlight</p>
                <h2 className="font-display text-3xl text-ink">
                  {selected[0]} is for {selected[1]}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={() => speakCalmly(`${selected[0]} is for ${selected[1]}`, true)}
              className="inline-flex items-center gap-2 rounded-xl bg-sage-700 px-4 py-2.5 text-xs font-semibold text-[#FFFCF7] hover:bg-sage-800 cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              Say Letter
            </button>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-7 md:grid-cols-9 gap-2.5">
            {LETTERS.map(([letter, word]) => {
              const active = selected[0] === letter;
              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => {
                    setSelected([letter, word]);
                    speakCalmly(`${letter}, ${word}`, playSettings.allowAudio);
                  }}
                  aria-label={`Letter ${letter} for ${word}`}
                  className={`rounded-2xl border py-3 text-center transition-colors cursor-pointer ${
                    active
                      ? 'border-sage-700 bg-sage-700 text-[#FFFCF7]'
                      : 'border-sage-200 bg-[#F8F3EA]/70 text-ink hover:bg-sage-100'
                  }`}
                >
                  <span className="font-display text-xl block">{letter}</span>
                  <span className="text-[10px] opacity-80">{word}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </PlayShell>
  );
}
