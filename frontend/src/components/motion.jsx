import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { DrawerPanel, LoadingCard, ModalDialog } from './ui';

const EASE_CALM = [0.22, 1, 0.36, 1];

function usePageVisibility() {
  const [visible, setVisible] = useState(() =>
    typeof document === 'undefined' ? true : document.visibilityState !== 'hidden'
  );

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    function onVisibilityChange() {
      setVisible(document.visibilityState !== 'hidden');
    }
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  return visible;
}

export function PageTransition({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: EASE_CALM }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function RevealOnScroll({ children, className = '', delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.48, delay, ease: EASE_CALM }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export const ScrollReveal = RevealOnScroll;

export function StaggerContainer({ children, className = '', delay = 0 }) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.055,
            delayChildren: delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export const StaggerGrid = StaggerContainer;

export function StaggerItem({ children, className = '' }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 12 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.35, ease: EASE_CALM },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedCard({ children, className = '' }) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export const HoverCard = AnimatedCard;

export function AnimatedCounter({ value, suffix = '', decimals = 0 }) {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(() => Number(value) || 0);

  useEffect(() => {
    const target = Number(value);
    if (!Number.isFinite(target)) {
      return undefined;
    }
    if (prefersReduced) {
      return undefined;
    }
    let rafId = null;
    const start = performance.now();
    const initial = 0;
    const duration = 500;
    function tick(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(initial + (target - initial) * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    }
    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [value, prefersReduced]);

  const numericTarget = Number(value);
  const shown = !Number.isFinite(numericTarget)
    ? value
    : (prefersReduced ? numericTarget : display).toFixed(decimals);

  return (
    <span className="tabular-nums">
      {shown}
      {suffix}
    </span>
  );
}

export function OrganicShape({ className = '', color = '#829B87', opacity = 0.16 }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M52 38C98 14 178 24 206 76C234 128 202 204 138 214C74 224 18 186 16 126C14 66 26 52 52 38Z"
        fill={color}
        fillOpacity={opacity}
      />
    </svg>
  );
}

export function FloatingIllustration({ children, className = '', distance = 7, duration = 5.5 }) {
  const prefersReduced = useReducedMotion();
  const visible = usePageVisibility();

  if (prefersReduced || !visible) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      animate={{ y: [-distance / 2, distance / 2, -distance / 2] }}
      transition={{ duration, repeat: Infinity, ease: 'easeInOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export const AnimatedDialog = ModalDialog;
export const AnimatedDrawer = DrawerPanel;
export const SkeletonLoader = LoadingCard;
