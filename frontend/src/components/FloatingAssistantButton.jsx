import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';

export default function FloatingAssistantButton() {
  const { pathname } = useLocation();

  if (pathname.startsWith('/assistant')) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="no-print fixed bottom-5 right-5 z-30"
    >
      <Link
        to="/assistant"
        aria-label="Open Wings AI Assistant"
        className="group inline-flex items-center gap-2.5 rounded-full bg-sage-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-sage-800/20 border border-sage-500/40 hover:bg-sage-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-500"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <span className="hidden sm:inline">Wings AI</span>
      </Link>
    </motion.div>
  );
}
