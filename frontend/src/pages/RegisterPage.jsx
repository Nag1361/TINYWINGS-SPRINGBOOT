import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Eye, EyeOff, Sparkles } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { extractApiError } from '../services/api';
import { TinyWingsWordmark } from '../components/BrandMark';
import { ComfortButton } from '../components/ComfortButton';
import authSanctuaryImg from '../assets/auth-sanctuary.jpg';

const PASSWORD_POLICY = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,72}$/;

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [relationshipToChild, setRelationshipToChild] = useState('Mother');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!PASSWORD_POLICY.test(password)) {
      setError(
        'Password must be 8–72 characters and include uppercase, lowercase, and at least one number.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        relationshipToChild: relationshipToChild.trim() || null,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Could not create account. Please try again.'));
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
          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center">
              <TinyWingsWordmark showTagline />
            </Link>
          </div>
          <div className="relative z-10 rounded-2xl bg-[#FFFCF7]/92 backdrop-blur-md p-4 border border-sage-200/80 shadow-sm space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
              <Sparkles className="h-4 w-4 text-clay-400" />
              Organized from Day One
            </div>
            <p className="text-xs text-muted leading-relaxed">
              Track growth measurements, recommended immunizations, daily routines, and keepsake moments across every stage.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="mb-6 flex items-start justify-between gap-3">
            <div>
              <Link to="/" className="lg:hidden inline-flex items-center mb-4">
                <TinyWingsWordmark />
              </Link>
              <h1 className="font-display text-2xl sm:text-3xl font-medium text-ink">
                Create your parent account
              </h1>
              <p className="mt-1.5 text-sm text-muted">
                Set up your private space for your baby&apos;s journey.
              </p>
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
              <label htmlFor="reg-fullname" className="block text-sm font-medium text-ink mb-1.5">
                Full name
              </label>
              <input
                id="reg-fullname"
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full rounded-xl border border-sage-200 bg-cream/30 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:bg-white focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-ink mb-1.5">
                Email address
              </label>
              <input
                id="reg-email"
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
              <label htmlFor="reg-relationship" className="block text-sm font-medium text-ink mb-1.5">
                Relationship to child
              </label>
              <select
                id="reg-relationship"
                value={relationshipToChild}
                onChange={(e) => setRelationshipToChild(e.target.value)}
                className="w-full rounded-xl border border-sage-200 bg-cream/30 px-3.5 py-2.5 text-sm text-ink focus:bg-white focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-200 transition-colors"
              >
                <option value="Mother">Mother</option>
                <option value="Father">Father</option>
                <option value="Guardian">Guardian</option>
                <option value="Caregiver">Caregiver</option>
              </select>
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-ink mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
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
              <p className="mt-1.5 text-xs text-muted">
                At least 8 characters with uppercase, lowercase, and a number.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-sage-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sage-700 disabled:opacity-60 transition-colors cursor-pointer shadow-xs"
            >
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-sage-600 hover:text-sage-700">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
