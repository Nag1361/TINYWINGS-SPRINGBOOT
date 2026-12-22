import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { extractApiError } from '../services/api';
import { TinyWingsWordmark } from '../components/BrandMark';
import { ComfortButton } from '../components/ComfortButton';
import authSanctuaryImg from '../assets/auth-sanctuary.jpg';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      // PublicOnlyRoute owns navigation after the session is set.
      await login({ email: email.trim(), password });
    } catch (err) {
      setError(extractApiError(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4 py-8 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-4xl rounded-3xl bg-white border border-sage-200/80 shadow-[0_24px_60px_-28px_rgba(30,45,39,0.2)] overflow-hidden grid lg:grid-cols-12"
      >
        <div className="hidden lg:flex lg:col-span-5 relative bg-sage-50 flex-col justify-between p-8 border-r border-sage-100">
          <img
            src={authSanctuaryImg}
            alt="Calm botanical illustration symbolizing Tiny Wings family sanctuary"
            className="absolute inset-0 w-full h-full object-cover opacity-90"
          />
          <div className="relative z-10 flex items-center justify-between gap-2">
            <Link to="/" className="inline-flex items-center">
              <TinyWingsWordmark showTagline />
            </Link>
          </div>
          <div className="relative z-10 rounded-2xl bg-[#FFFCF7]/92 backdrop-blur-md p-4 border border-sage-200/80 shadow-sm space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
              <ShieldCheck className="h-4 w-4 text-sage-600" />
              Private Parenting Sanctuary
            </div>
            <p className="text-xs text-muted leading-relaxed">
              Every growth entry, vaccination note, and memory stays encrypted in transit and scoped solely to your parent account.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="mb-7 flex items-start justify-between gap-3">
            <div>
              <Link to="/" className="lg:hidden inline-flex items-center mb-4">
                <TinyWingsWordmark />
              </Link>
              <h1 className="font-display text-2xl sm:text-3xl font-medium text-ink">Welcome back</h1>
              <p className="mt-1.5 text-sm text-muted">Sign in to continue caring for your little one.</p>
            </div>
            <ComfortButton compact />
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-ink mb-1.5">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="parent@example.com"
                className="w-full rounded-xl border border-sage-200 bg-cream/30 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:bg-white focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-ink mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-sage-200 bg-cream/30 px-3.5 py-2.5 pr-10 text-sm text-ink placeholder:text-muted/60 focus:bg-white focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-muted hover:text-ink cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-sage-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sage-700 disabled:opacity-60 transition-colors cursor-pointer shadow-xs"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            New to Tiny Wings?{' '}
            <Link to="/register" className="font-semibold text-sage-600 hover:text-sage-700">
              Create a parent account
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
