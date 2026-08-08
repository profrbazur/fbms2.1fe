import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import Icon from '../../components/ui/Icon.jsx';
import logo from '../../assets/logo.png';

/**
 * Conversion of rawhtml/index.html (the only page in scope for this
 * mini-phase). Kept visually faithful to the approved mockup while
 * fixing the accessibility issues flagged in docs/SCREEN_INVENTORY.md
 * §1: a real <button type="submit"> inside the <form> (the original
 * had a <button> nested inside an <a>, which is invalid HTML), and
 * type="email" on the email field.
 */
function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setIsSubmitting(true);

    try {
      await login(email, password);
      navigate('/dashboard', { replace: true });
    } catch (submitError) {
      const message =
        submitError.response?.data?.message ||
        'Unable to sign in. Please try again.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-6 flex h-40 w-40 items-center justify-center overflow-hidden rounded-full bg-white p-1 shadow-sm">
          <img
            src={logo}
            alt="De La Salle–College of Saint Benilde Logo"
            className="h-full w-full object-contain"
          />
        </div>
        <h1 className="mb-2 text-2xl font-semibold tracking-tight text-primary">
          Customer Feedback Management System
        </h1>
        <p className="text-sm text-secondary">Administrative Portal Authentication</p>
      </div>

      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-8 shadow-sm">
        <form className="space-y-6" onSubmit={handleSubmit} noValidate>
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-error-container px-4 py-2 text-sm text-on-error-container"
            >
              {error}
            </p>
          )}

          <div className="space-y-2">
            <label
              htmlFor="email"
              className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant"
            >
              Institutional Email or Username
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="e.g. admin.user@benilde.edu.ph"
              leadingIcon="person"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant"
              >
                Password
              </label>
              <a href="#" className="text-xs font-semibold text-primary hover:underline">
                Forgot Password?
              </a>
            </div>
            <Input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              leadingIcon="lock"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              trailingAction={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-outline-variant hover:text-primary"
                >
                  <Icon name={showPassword ? 'visibility_off' : 'visibility'} />
                </button>
              }
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              id="remember"
              name="remember"
              type="checkbox"
              className="h-4 w-4 cursor-pointer rounded text-primary focus:ring-primary"
            />
            <label htmlFor="remember" className="cursor-pointer select-none text-sm text-secondary">
              Remember Me
            </label>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Signing In…' : 'Sign In'}
            <Icon name="login" />
          </Button>
        </form>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-outline-variant" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-surface-container-lowest px-2 text-outline">
              SECURE ACCESS
            </span>
          </div>
        </div>

        <p className="text-center text-sm text-secondary">
          Need assistance?{' '}
          <a href="#" className="font-semibold text-primary hover:underline">
            Contact IT Helpdesk
          </a>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
