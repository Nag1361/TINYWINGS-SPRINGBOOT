import { motion } from 'motion/react';

export function TinyWingsLogo({ size = 38, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <circle cx="24" cy="24" r="22" fill="#F8F3EA" stroke="#829B87" strokeOpacity="0.45" strokeWidth="1.5" />
      {/* Protective outer parent wing */}
      <path
        d="M11 29.5C11 19.5 19.5 12.5 29.5 14C24.5 18.2 22.8 23.6 25.5 29C20.5 31.8 14.5 31.8 11 29.5Z"
        fill="#829B87"
        fillOpacity="0.88"
      />
      {/* Warm clay inner child wing */}
      <path
        d="M22.5 33.5C22 25 27.5 18.5 36.5 18.5C34 25 30 31 22.5 33.5Z"
        fill="#C88F78"
        fillOpacity="0.9"
      />
      {/* Deep indigo embrace curve */}
      <path
        d="M15.5 33.5C20 35.8 27 35 32.5 29.5"
        stroke="#343B59"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="27.5" cy="14" r="2.2" fill="#343B59" />
    </svg>
  );
}

export function TinyWingsWordmark({ showTagline = false, light = false }) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <TinyWingsLogo size={38} />
      <div className="leading-none">
        <span
          className={`font-display text-lg font-medium tracking-tight block ${
            light ? 'text-[#FFFCF7]' : 'text-ink'
          }`}
        >
          Tiny Wings
        </span>
        {showTagline && (
          <span
            className={`text-[11px] tracking-wide block mt-0.5 ${
              light ? 'text-[#E1DDEB]/85' : 'text-muted'
            }`}
          >
            Little steps. Beautiful journeys.
          </span>
        )}
      </div>
    </div>
  );
}

export function OrganicWaveDivider({ fill = '#FFFCF7', flip = false, className = '' }) {
  return (
    <div className={`w-full overflow-hidden leading-none pointer-events-none ${flip ? 'rotate-180' : ''} ${className}`}>
      <svg
        viewBox="0 0 1440 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className="w-full h-10 sm:h-14 block"
        aria-hidden="true"
      >
        <path
          d="M0 36C240 74 480 4 720 34C960 64 1200 10 1440 40V72H0V36Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}

export function FloatingButterflySvg({ size = 44, color = '#C88F78', accent = '#829B87', className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <motion.path
        d="M31 32C24 18 11 14 9 23C7 31 19 36 31 33"
        fill={color}
        fillOpacity="0.28"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
      />
      <motion.path
        d="M33 32C40 18 53 14 55 23C57 31 45 36 33 33"
        fill={accent}
        fillOpacity="0.28"
        stroke={accent}
        strokeWidth="1.6"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, delay: 0.15, ease: 'easeOut' }}
      />
      <path
        d="M31 34C22 36 14 44 19 49C24 53 30 44 31 34Z"
        fill={accent}
        fillOpacity="0.22"
        stroke={accent}
        strokeWidth="1.3"
      />
      <path
        d="M33 34C42 36 50 44 45 49C40 53 34 44 33 34Z"
        fill={color}
        fillOpacity="0.22"
        stroke={color}
        strokeWidth="1.3"
      />
      <path d="M32 23V46" stroke="#343B59" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function BotanicalSprigSvg({ className = '', color = '#829B87' }) {
  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <motion.path
        d="M28 158C58 116 92 78 144 30"
        stroke={color}
        strokeOpacity="0.55"
        strokeWidth="1.8"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
      />
      <ellipse cx="66" cy="116" rx="18" ry="9" transform="rotate(-24 66 116)" fill={color} fillOpacity="0.22" />
      <ellipse cx="98" cy="108" rx="15" ry="8" transform="rotate(28 98 108)" fill="#C88F78" fillOpacity="0.22" />
      <ellipse cx="95" cy="72" rx="16" ry="8" transform="rotate(-30 95 72)" fill={color} fillOpacity="0.24" />
      <ellipse cx="128" cy="64" rx="14" ry="7" transform="rotate(24 128 64)" fill="#E1DDEB" fillOpacity="0.7" />
    </svg>
  );
}
