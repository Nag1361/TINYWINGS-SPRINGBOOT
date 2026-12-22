import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Baby,
  BarChart3,
  Bot,
  Calendar,
  ChevronDown,
  Eye,
  Heart,
  HeartPulse,
  Lock,
  Palette,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Syringe,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { ComfortButton } from '../components/ComfortButton';
import {
  BotanicalSprigSvg,
  FloatingButterflySvg,
  OrganicWaveDivider,
  TinyWingsWordmark,
} from '../components/BrandMark';
import {
  AnimatedCard,
  FloatingIllustration,
  OrganicShape,
  PageTransition,
  RevealOnScroll,
  StaggerContainer,
  StaggerItem,
} from '../components/motion';
import heroNurseryImg from '../assets/hero-nursery.jpg';
import familyMomentImg from '../assets/family-moment.jpg';
import authSanctuaryImg from '../assets/auth-sanctuary.jpg';

const TRUST_PRINCIPLES = [
  {
    title: 'Private by Architecture',
    detail: 'JWT authentication with parent-scoped ownership on every baby, health record, and memory.',
  },
  {
    title: 'Screen-Calm First',
    detail: 'Day, Warm, and Night comfort modes plus reduced-motion & screen-break reminders.',
  },
  {
    title: 'Offline-First Early Years',
    detail: 'Guides real-world play for infants under 18 months before unlocking gentle preschool games.',
  },
  {
    title: 'Honest Clinical Boundaries',
    detail: 'Structured logs and sanitized exports designed to support—never replace—your pediatrician.',
  },
];

const CARE_PILLARS = [
  {
    title: 'Growth Tracking',
    description:
      'Log weight, length, and head circumference with metric/imperial switching and clear historical trends.',
    icon: TrendingUp,
    accent: 'bg-sage-100 text-sage-700',
  },
  {
    title: 'Vaccination Schedule',
    description:
      'Organize immunizations with automatic due, upcoming, and overdue indicators tailored to every child.',
    icon: Syringe,
    accent: 'bg-peach-100 text-ink',
  },
  {
    title: 'Developmental Milestones',
    description:
      'Document motor, cognitive, communication, and social-emotional firsts with dates and calm reflection.',
    icon: Sparkles,
    accent: 'bg-lavender-100 text-ink',
  },
  {
    title: 'Daily Routines',
    description:
      'Capture sleep windows, feedings, diaper checks, and bath times in your household’s local timezone.',
    icon: Activity,
    accent: 'bg-sage-100 text-sage-700',
  },
  {
    title: 'Health & Checkups',
    description:
      'Keep pediatric visit notes, allergies, medications, and upcoming appointments organized together.',
    icon: HeartPulse,
    accent: 'bg-peach-100 text-ink',
  },
  {
    title: 'Reports & Wings AI',
    description:
      'Export CSV records, prepare printable summaries for doctor visits, or ask Wings AI general questions.',
    icon: Bot,
    accent: 'bg-lavender-100 text-ink',
  },
];

const PLAY_STAGES = [
  {
    stage: 'Under 18 Months',
    mode: 'Offline-First Sensory Play Ideas',
    detail:
      'Follows pediatric screen-minimalism norms by encouraging tummy time, peek-a-boo, and caregiver songs offline.',
  },
  {
    stage: '18 – 24 Months',
    mode: 'Optional Parent-Guided Co-Play',
    detail:
      'Remains paused unless a parent enables short, shared co-play sessions centered on gentle colors and shapes.',
  },
  {
    stage: '2 – 8+ Years',
    mode: '8 Calm Educational Mini-Games',
    detail:
      'Colors, shapes, animal memory, phonics letters, counting, little artist canvas, puzzles, and logic—with session timers.',
  },
];

const STORE_RETAILERS = [
  { name: 'Amazon India', focus: 'Nursery essentials, books, developmental toys' },
  { name: 'Myntra', focus: 'Soft breathable cotton wear and seasonal staples' },
  { name: 'FirstCry', focus: 'Feeding gear, strollers, and toddler care' },
  { name: 'Apollo Pharmacy', focus: 'Gentle baby skin care, thermometers, wellness items' },
];

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Open your private family sanctuary',
    detail:
      'Create a parent account, choose metric or imperial units, and set your local timezone in under a minute.',
    icon: Lock,
  },
  {
    step: '02',
    title: 'Log care, memories, and calm play',
    detail:
      'Capture measurements, sleep logs, milestone firsts, cherished photos, or start a timed Wings Play activity.',
    icon: Calendar,
  },
  {
    step: '03',
    title: 'Walk into pediatric visits prepared',
    detail:
      'Bring printable visit summaries, sanitized CSV exports, and clear chronological timelines.',
    icon: BarChart3,
  },
];

const FAQS = [
  {
    q: 'Does Tiny Wings provide medical diagnosis or emergency advice?',
    a: 'No. Tiny Wings is a family organization and reflection companion. Always consult a qualified pediatrician for diagnosis, prescriptions, or urgent health concerns.',
  },
  {
    q: 'How does Wings Comfort work?',
    a: 'Wings Comfort adjusts in-app color palettes (Day, Warm, Night), an optional warmth tint overlay, brightness balance, larger typography, reduced motion, and break reminders. It operates in your browser and does not override OS hardware night-light drivers.',
  },
  {
    q: 'Can children access store links or health records inside Wings Play?',
    a: 'No. Child play routes isolate navigation away from Wings Store external links, healthcare records, and account settings, and include a configurable session pause with a parent confirmation gate.',
  },
  {
    q: 'How does Wings Store work?',
    a: 'Save items to your private wishlist, then visit a retailer to check prices and order. We label affiliate links when applicable.',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <PageTransition className="min-h-screen bg-[#F8F3EA] text-ink flex flex-col overflow-x-hidden">
      {/* Navigation */}
      <header className="sticky top-0 z-30 border-b border-sage-200/70 bg-[#FFFCF7]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" aria-label="Tiny Wings Home">
            <TinyWingsWordmark showTagline />
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-muted">
            <a href="#top" className="hover:text-ink transition-colors">
              Home
            </a>
            <a href="#care" className="hover:text-ink transition-colors">
              Care
            </a>
            <Link to={isAuthenticated ? '/play' : '/register'} className="hover:text-ink transition-colors">
              Play &amp; Learn
            </Link>
            <Link to={isAuthenticated ? '/store' : '/register'} className="hover:text-ink transition-colors">
              Store
            </Link>
            <a href="#our-story" className="hover:text-ink transition-colors">
              Our Story
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <ComfortButton />
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-sage-700 hover:bg-sage-800 text-[#FFFCF7] px-4 py-2 text-sm font-medium transition-colors"
              >
                Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-3 py-2 text-sm font-medium text-ink hover:bg-sage-100/70 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sage-700 hover:bg-sage-800 text-[#FFFCF7] px-4 py-2 text-sm font-medium shadow-xs transition-colors"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="relative pt-10 sm:pt-16 pb-16 sm:pb-24 px-4 sm:px-6">
          <OrganicShape
            color="#829B87"
            opacity={0.14}
            className="hidden md:block absolute -top-12 -left-16 w-72 h-72 pointer-events-none"
          />
          <OrganicShape
            color="#C88F78"
            opacity={0.12}
            className="hidden lg:block absolute top-10 right-4 w-64 h-64 pointer-events-none"
          />

          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center relative">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFCF7] border border-sage-200 px-3.5 py-1.5 text-xs font-medium text-sage-800 shadow-2xs">
                <Sparkles className="h-3.5 w-3.5 text-[#C88F78]" />
                Tiny Wings 3.0 · Care, Comfort, Play &amp; Discovery
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-normal tracking-tight text-ink leading-[1.09]">
                Growing together, one little moment at a time.
              </h1>

              <p className="text-base sm:text-lg text-muted leading-relaxed max-w-xl">
                An unhurried sanctuary for early parenthood—bringing baby growth logs, immunizations,
                memories, eye-calm display modes, age-paced play, and curated nursery discovery into one
                coherent home.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="inline-flex items-center gap-2 rounded-xl bg-sage-700 hover:bg-sage-800 text-[#FFFCF7] px-6 py-3.5 text-sm font-semibold shadow-sm transition-colors"
                >
                  {isAuthenticated ? 'Open Family Dashboard' : 'Get Started'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#care"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FFFCF7] border border-sage-200 hover:border-sage-400 text-ink px-5 py-3.5 text-sm font-medium transition-colors"
                >
                  Explore Care Modules
                </a>
              </div>

              <p className="text-xs text-muted flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-sage-700" />
                  Parent-scoped privacy
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="h-3.5 w-3.5 text-sage-700" />
                  Day / Warm / Night display modes
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Baby className="h-3.5 w-3.5 text-sage-700" />
                  Non-diagnostic companion
                </span>
              </p>
            </div>

            <div className="lg:col-span-6 relative">
              <FloatingIllustration distance={8} duration={6.2}>
                <div className="relative rounded-[2rem] overflow-hidden border border-sage-200/90 shadow-xl bg-[#FFFCF7]">
                  <img
                    src={heroNurseryImg}
                    alt="Warm sunlit minimalist baby nursery with soft natural tones"
                    className="w-full h-[300px] sm:h-[390px] object-cover"
                  />
                  <div className="p-4 sm:p-5 bg-[#FFFCF7] border-t border-sage-100 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-display text-sm font-medium text-ink">
                        Calm clarity from first breath to first steps
                      </p>
                      <p className="text-xs text-muted mt-0.5">
                        Designed with warm cream surfaces, gentle motion, and zero clutter
                      </p>
                    </div>
                    <FloatingButterflySvg size={38} className="shrink-0" />
                  </div>
                </div>
              </FloatingIllustration>
              <BotanicalSprigSvg className="hidden sm:block absolute -bottom-10 -right-8 w-36 h-36 pointer-events-none opacity-80" />
            </div>
          </div>
        </section>

        <OrganicWaveDivider fill="#FFFCF7" />

        {/* 2. TRUST & ARCHITECTURE PRINCIPLES STRIP */}
        <section className="bg-[#FFFCF7] py-12 px-4 sm:px-6 border-b border-sage-100">
          <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TRUST_PRINCIPLES.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-sage-100 bg-[#F8F3EA]/65 p-5 space-y-1.5"
              >
                <p className="font-display text-base font-medium text-ink">{item.title}</p>
                <p className="text-xs text-muted leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <OrganicWaveDivider fill="#F8F3EA" flip />

        {/* 3. CORE CARE PILLARS */}
        <section id="care" className="bg-[#F8F3EA] py-16 sm:py-20 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <RevealOnScroll className="max-w-2xl space-y-3 mb-10">
              <p className="text-xs font-semibold uppercase tracking-widest text-sage-700">
                Clinical &amp; Daily Care
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-normal text-ink">
                Everything your family returns to daily
              </h2>
              <p className="text-sm sm:text-base text-muted leading-relaxed">
                Every healthcare module preserves strict parent ownership, server-side validation, and
                clean exportability—wrapped in a tranquil editorial workspace.
              </p>
            </RevealOnScroll>

            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {CARE_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <StaggerItem key={pillar.title}>
                    <AnimatedCard className="h-full rounded-[1.5rem] bg-[#FFFCF7] border border-sage-200/80 p-6 shadow-xs flex flex-col justify-between gap-4">
                      <div>
                        <div className={`h-11 w-11 rounded-xl ${pillar.accent} flex items-center justify-center mb-4`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="font-display text-xl font-normal text-ink">{pillar.title}</h3>
                        <p className="text-sm text-muted leading-relaxed mt-2">{pillar.description}</p>
                      </div>
                      <span className="text-xs font-medium text-sage-700">Included in Parent Care</span>
                    </AnimatedCard>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>
          </div>
        </section>

        <OrganicWaveDivider fill="#E1DDEB" />

        {/* 4. ILLUSTRATED FAMILY STORY BAND */}
        <section id="our-story" className="bg-[#E1DDEB] py-16 sm:py-20 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <RevealOnScroll className="lg:col-span-6">
              <div className="rounded-[2rem] overflow-hidden border border-[#FFFCF7]/70 shadow-lg bg-[#FFFCF7]">
                <img
                  src={familyMomentImg}
                  alt="Editorial illustration of parents cradling their baby by a sunlit window"
                  className="w-full h-[290px] sm:h-[360px] object-cover"
                />
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={0.08} className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#343B59]">
                Our Philosophy
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-normal text-ink leading-tight">
                Designed for quiet 2 a.m. check-ins and unhurried Sunday mornings.
              </h2>
              <p className="text-sm sm:text-base text-[#28372F]/85 leading-relaxed">
                Most parenting apps compete for attention with noisy alerts and crowded grids. Tiny
                Wings borrows from quiet editorial print—soft natural cream surfaces, spacious
                typography, and gentle organic curves that let exhausted parents breathe.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="rounded-2xl bg-[#FFFCF7]/85 p-4 border border-white">
                  <p className="font-display text-base font-medium text-ink">Zero Ad Noise</p>
                  <p className="text-xs text-muted mt-1">
                    Care views and child play spaces stay strictly free of popups or urgency banners.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FFFCF7]/85 p-4 border border-white">
                  <p className="font-display text-base font-medium text-ink">Family Multi-Child</p>
                  <p className="text-xs text-muted mt-1">
                    Switch cleanly between siblings without losing separate timelines or age tailoring.
                  </p>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </section>

        <OrganicWaveDivider fill="#FFFCF7" />

        {/* 5. DEEP-DIVE WORKSPACE PREVIEW */}
        <section className="bg-[#FFFCF7] py-16 sm:py-20 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
            <RevealOnScroll className="rounded-[1.75rem] bg-[#F8F3EA] border border-sage-200/80 p-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sage-700">
                <TrendingUp className="h-4 w-4" />
                Growth &amp; Longitudinal Trends
              </div>
              <h3 className="font-display text-2xl font-normal text-ink">
                Every gram and centimeter tells a calm story.
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                Switch effortlessly between kilograms/centimeters and pounds/inches while reviewing
                historical deltas before every checkup.
              </p>
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="rounded-xl bg-[#FFFCF7] p-3.5 border border-sage-100">
                  <p className="text-[11px] uppercase tracking-wider text-muted">Units</p>
                  <p className="font-display text-lg text-ink mt-1">kg · lb</p>
                </div>
                <div className="rounded-xl bg-[#FFFCF7] p-3.5 border border-sage-100">
                  <p className="text-[11px] uppercase tracking-wider text-muted">Charts</p>
                  <p className="font-display text-lg text-ink mt-1">Weight · Len</p>
                </div>
                <div className="rounded-xl bg-[#FFFCF7] p-3.5 border border-sage-100">
                  <p className="text-[11px] uppercase tracking-wider text-muted">Export</p>
                  <p className="font-display text-lg text-ink mt-1">CSV · Print</p>
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={0.08} className="rounded-[1.75rem] bg-[#F8F3EA] border border-sage-200/80 p-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C88F78]">
                <Heart className="h-4 w-4" />
                Routines, Visits &amp; Reminders
              </div>
              <h3 className="font-display text-2xl font-normal text-ink">
                One timeline across naps, feedings, and immunizations.
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                Keep vaccination lead reminders, allergy notes, medications, and scheduled pediatric
                appointments aligned to your family’s actual timezone.
              </p>
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="rounded-xl bg-[#FFFCF7] p-3.5 border border-sage-100">
                  <p className="text-[11px] uppercase tracking-wider text-muted">Routines</p>
                  <p className="font-display text-lg text-ink mt-1">Sleep · Feed</p>
                </div>
                <div className="rounded-xl bg-[#FFFCF7] p-3.5 border border-sage-100">
                  <p className="text-[11px] uppercase tracking-wider text-muted">Alerts</p>
                  <p className="font-display text-lg text-ink mt-1">Due · Lead</p>
                </div>
                <div className="rounded-xl bg-[#FFFCF7] p-3.5 border border-sage-100">
                  <p className="text-[11px] uppercase tracking-wider text-muted">Notes</p>
                  <p className="font-display text-lg text-ink mt-1">Doctor Prep</p>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </section>

        <OrganicWaveDivider fill="#343B59" />

        {/* 6. WINGS COMFORT SPOTLIGHT (DEEP SLATE INDIGO) */}
        <section className="bg-[#343B59] text-[#FFFCF7] py-16 sm:py-20 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <RevealOnScroll className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-medium text-[#E1DDEB]">
                <Eye className="h-3.5 w-3.5" />
                Wings Comfort · In-App Visual Care
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#FFFCF7]">
                Gentle on tired eyes, day or night.
              </h2>
              <p className="text-sm sm:text-base text-[#E1DDEB] leading-relaxed max-w-2xl">
                Switch instantly between sunlit Day cream, amber-tinted Warm evening mode, and restful
                warm-charcoal Night mode. Adjust tint intensity, typography scale, reduced motion, and
                gentle break reminders directly from any screen.
              </p>
              <p className="text-xs text-[#E1DDEB]/80">
                Transparency note: Wings Comfort applies CSS theme tokens and in-app visual overlays; it
                is not a medical device and does not alter OS hardware night-light drivers.
              </p>
            </RevealOnScroll>

            <RevealOnScroll delay={0.1} className="lg:col-span-5">
              <div className="rounded-[1.75rem] bg-[#28372F]/90 border border-white/15 p-6 space-y-4">
                <p className="font-display text-lg text-[#FFFCF7]">Try Display Comfort right now</p>
                <p className="text-xs text-[#E1DDEB]/85 leading-relaxed">
                  Open the comfort drawer from the button below or top bar—your choice stays saved in
                  this browser across logins and pages.
                </p>
                <ComfortButton />
              </div>
            </RevealOnScroll>
          </div>
        </section>

        <OrganicWaveDivider fill="#FFFCF7" />

        {/* 7. WINGS PLAY PREVIEW */}
        <section className="bg-[#FFFCF7] py-16 sm:py-20 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto space-y-10">
            <RevealOnScroll className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#C88F78]">
                  Wings Play · Child-Safe Learning
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-normal text-ink">
                  Age-conscious play that respects attention spans.
                </h2>
              </div>
              <Link
                to={isAuthenticated ? '/play' : '/register'}
                className="inline-flex items-center gap-2 rounded-xl border border-sage-300 bg-[#F8F3EA] hover:bg-sage-100 px-4 py-2.5 text-sm font-medium text-ink transition-colors shrink-0"
              >
                <Palette className="h-4 w-4 text-sage-700" />
                Explore Wings Play
              </Link>
            </RevealOnScroll>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PLAY_STAGES.map((item) => (
                <AnimatedCard
                  key={item.stage}
                  className="rounded-[1.5rem] bg-[#F8F3EA] border border-sage-200/80 p-6 space-y-2.5"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-sage-700">{item.stage}</p>
                  <h3 className="font-display text-xl font-normal text-ink">{item.mode}</h3>
                  <p className="text-sm text-muted leading-relaxed">{item.detail}</p>
                </AnimatedCard>
              ))}
            </div>
          </div>
        </section>

        <OrganicWaveDivider fill="#F8F3EA" />

        {/* 8. MEMORIES & KEEPSAKES */}
        <section className="bg-[#F8F3EA] py-16 sm:py-20 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <RevealOnScroll className="lg:col-span-6 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-sage-700">
                Memories Sanctuary
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-normal text-ink">
                Cherished photographs tucked beside real growth stories.
              </h2>
              <p className="text-sm sm:text-base text-muted leading-relaxed">
                Keep early smiles, hospital bracelets, and quiet Sunday afternoons inside a private,
                chronological gallery linked strictly to your family account—never public feeds.
              </p>
              <div className="pt-2">
                <Link
                  to={isAuthenticated ? '/memories' : '/register'}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-sage-800 hover:underline"
                >
                  Visit Family Memories
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={0.08} className="lg:col-span-6">
              <div className="rounded-[2rem] overflow-hidden border border-sage-200/80 shadow-lg bg-[#FFFCF7]">
                <img
                  src={authSanctuaryImg}
                  alt="Calm watercolor organic leaves and soft cradle tones for family keepsakes"
                  className="w-full h-[270px] sm:h-[330px] object-cover"
                />
              </div>
            </RevealOnScroll>
          </div>
        </section>

        <OrganicWaveDivider fill="#304B40" />

        {/* 9. WINGS STORE DISCOVERY BAND (FOREST SAGE) */}
        <section className="bg-[#304B40] text-[#FFFCF7] py-16 sm:py-20 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto space-y-10">
            <RevealOnScroll className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#E1DDEB]">
                  Wings Store · Curated Discovery
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#FFFCF7]">
                  Thoughtful baby essentials, transparently linked.
                </h2>
                <p className="text-sm text-[#E1DDEB]/90 leading-relaxed">
                  Browse admin-curated recommendations organized by age stage across trusted retailers,
                  save favorites to your wishlist, and check out directly on the official retailer site.
                </p>
              </div>
              <Link
                to={isAuthenticated ? '/store' : '/register'}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FFFCF7] text-[#28372F] hover:bg-[#F8F3EA] px-5 py-2.5 text-sm font-semibold transition-colors shrink-0"
              >
                <ShoppingBag className="h-4 w-4" />
                Browse Wings Store
              </Link>
            </RevealOnScroll>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {STORE_RETAILERS.map((r) => (
                <div
                  key={r.name}
                  className="rounded-2xl bg-[#FFFCF7]/10 border border-white/15 p-5 space-y-1.5"
                >
                  <p className="font-display text-lg text-[#FFFCF7]">{r.name}</p>
                  <p className="text-xs text-[#E1DDEB]/85 leading-relaxed">{r.focus}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <OrganicWaveDivider fill="#FFFCF7" />

        {/* 10. THREE-STEP JOURNEY */}
        <section className="bg-[#FFFCF7] py-16 sm:py-20 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <RevealOnScroll className="max-w-xl space-y-2 mb-10">
              <p className="text-xs font-semibold uppercase tracking-widest text-sage-700">
                Simple Rhythm
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-normal text-ink">
                Three quiet steps to begin
              </h2>
            </RevealOnScroll>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {JOURNEY_STEPS.map((s) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.step}
                    className="rounded-[1.5rem] bg-[#F8F3EA] border border-sage-200/80 p-6 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-2xl text-[#C88F78]">{s.step}</span>
                      <span className="h-9 w-9 rounded-xl bg-[#FFFCF7] text-sage-700 flex items-center justify-center border border-sage-200">
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                    <h3 className="font-display text-xl text-ink">{s.title}</h3>
                    <p className="text-sm text-muted leading-relaxed">{s.detail}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <OrganicWaveDivider fill="#E1DDEB" />

        {/* 11. TRANSPARENT GOVERNANCE & SAFETY PROMISE */}
        <section className="bg-[#E1DDEB] py-14 px-4 sm:px-6">
          <div className="max-w-5xl mx-auto rounded-[2rem] bg-[#FFFCF7] border border-white p-7 sm:p-10 shadow-sm space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sage-700">
              <ShieldCheck className="h-4 w-4" />
              Safety, Privacy &amp; Honest Boundaries
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-normal text-ink">
              You own your family’s records—completely.
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              Export your complete JSON data archive anytime, revoke AI assistant consent in Settings, or
              permanently delete your account with password confirmation. Tiny Wings enforces strict
              separation between parent healthcare data, child-safe Wings Play sessions, curated external
              retailer links, and aggregate-only platform admin operations.
            </p>
          </div>
        </section>

        <OrganicWaveDivider fill="#FFFCF7" />

        {/* 12. FREQUENTLY ASKED QUESTIONS */}
        <section id="faq" className="bg-[#FFFCF7] py-16 sm:py-20 px-4 sm:px-6">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="space-y-2 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-sage-700">FAQ</p>
              <h2 className="font-display text-3xl sm:text-4xl font-normal text-ink">
                Questions parents often ask
              </h2>
            </div>

            <div className="space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="rounded-2xl border border-sage-200/80 bg-[#F8F3EA]/70 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-medium text-ink cursor-pointer"
                    >
                      <span className="font-display text-base">{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 text-muted shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-muted leading-relaxed">{item.a}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <OrganicWaveDivider fill="#343B59" />

        {/* 13. CLOSING CTA & FOOTER */}
        <section className="bg-[#343B59] text-[#FFFCF7] pt-14 pb-12 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto text-center space-y-5 pb-12 border-b border-white/15">
            <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#FFFCF7]">
              Ready for a calmer family workspace?
            </h2>
            <p className="text-sm sm:text-base text-[#E1DDEB] max-w-xl mx-auto">
              Start logging your baby’s growth, milestones, and precious keepsakes in a serene space built
              for real parenthood.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2 rounded-xl bg-[#C88F78] hover:bg-[#b87e67] text-[#FFFCF7] px-6 py-3 text-sm font-semibold transition-colors"
              >
                {isAuthenticated ? 'Return to Dashboard' : 'Create Parent Account'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 hover:bg-white/10 text-[#FFFCF7] px-5 py-3 text-sm font-medium transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>

          <footer className="max-w-6xl mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E1DDEB]/85">
            <TinyWingsWordmark light showTagline />
            <div className="flex flex-wrap items-center gap-5">
              <a href="#care" className="hover:text-white">
                Care
              </a>
              <a href="#our-story" className="hover:text-white">
                Our Story
              </a>
              <a href="#faq" className="hover:text-white">
                FAQ &amp; Boundaries
              </a>
              <Link to={isAuthenticated ? '/play' : '/login'} className="hover:text-white">
                Wings Play
              </Link>
              <Link to={isAuthenticated ? '/store' : '/login'} className="hover:text-white">
                Wings Store
              </Link>
            </div>
            <span>Non-diagnostic family health &amp; early learning companion</span>
          </footer>
        </section>
      </main>
    </PageTransition>
  );
}
