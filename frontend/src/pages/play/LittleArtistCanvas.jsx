import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Eraser, RotateCcw, Trash2 } from 'lucide-react';
import PlayShell from '../../components/PlayShell';

const PIGMENTS = [
  { name: 'Slate Indigo', hex: '#343B59' },
  { name: 'Agave Green', hex: '#829B87' },
  { name: 'Warm Clay', hex: '#C88F78' },
  { name: 'Forest Moss', hex: '#304B40' },
  { name: 'Honey Ochre', hex: '#D4A359' },
  { name: 'Lavender', hex: '#9E93C4' },
];

export default function LittleArtistCanvas() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const historyRef = useRef([]);

  const [color, setColor] = useState(PIGMENTS[0].hex);
  const [brushSize, setBrushSize] = useState(8);
  const [eraser, setEraser] = useState(false);

  function saveSnapshot() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
      if (historyRef.current.length > 20) historyRef.current.shift();
    } catch {
      // jsdom safe
    }
  }

  function pointerCoords(e) {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / (rect.width || 1);
    const scaleY = canvas.height / (rect.height || 1);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function startDraw(e) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext?.('2d');
    if (!ctx) return;
    saveSnapshot();
    const { x, y } = pointerCoords(e);
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = eraser ? '#FFFCF7' : color;
    ctx.lineWidth = brushSize;
  }

  function moveDraw(e) {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext?.('2d');
    if (!ctx) return;
    const { x, y } = pointerCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  function endDraw() {
    drawingRef.current = false;
  }

  function handleUndo() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext?.('2d');
    if (!ctx || historyRef.current.length === 0) return;
    const prev = historyRef.current.pop();
    ctx.putImageData(prev, 0, 0);
  }

  function handleClear() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext?.('2d');
    if (!ctx) return;
    saveSnapshot();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  function handleDownload() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const link = document.createElement('a');
      link.download = 'tiny-wings-drawing.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch {
      // safe in restricted environments
    }
  }

  return (
    <PlayShell title="Little Artist Canvas" showBackToHub onNavigateParent={() => navigate('/dashboard')}>
      {() => (
        <div className="rounded-[2rem] bg-[#FFFCF7] border border-sage-200 p-5 sm:p-8 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {PIGMENTS.map((p) => (
                <button
                  key={p.hex}
                  type="button"
                  onClick={() => {
                    setEraser(false);
                    setColor(p.hex);
                  }}
                  aria-label={`Color ${p.name}`}
                  className={`h-9 w-9 rounded-full border-2 cursor-pointer transition-transform ${
                    !eraser && color === p.hex ? 'border-ink scale-110' : 'border-white shadow-xs'
                  }`}
                  style={{ backgroundColor: p.hex }}
                />
              ))}

              <button
                type="button"
                onClick={() => setEraser((v) => !v)}
                aria-pressed={eraser}
                className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  eraser ? 'border-sage-700 bg-sage-100 text-ink' : 'border-sage-200 text-muted'
                }`}
              >
                <Eraser className="h-3.5 w-3.5" />
                Eraser
              </button>

              <select
                aria-label="Brush size"
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="rounded-xl border border-sage-200 px-2.5 py-1.5 text-xs text-ink"
              >
                <option value={4}>Thin Brush</option>
                <option value={8}>Medium Brush</option>
                <option value={16}>Broad Brush</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleUndo}
                className="inline-flex items-center gap-1 rounded-xl border border-sage-200 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-sage-50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Undo
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 rounded-xl border border-sage-200 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-sage-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1 rounded-xl bg-sage-700 px-3 py-1.5 text-xs font-semibold text-[#FFFCF7] hover:bg-sage-800 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Save Locally
              </button>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={760}
            height={400}
            onPointerDown={startDraw}
            onPointerMove={moveDraw}
            onPointerUp={endDraw}
            onPointerLeave={endDraw}
            aria-label="Freehand drawing canvas"
            className="w-full h-[320px] sm:h-[380px] rounded-2xl border border-sage-200 bg-[#FFFCF7] touch-none cursor-crosshair"
          />
          <p className="text-[11px] text-muted">
            Drawings stay privately on your device—nothing is uploaded automatically.
          </p>
        </div>
      )}
    </PlayShell>
  );
}
