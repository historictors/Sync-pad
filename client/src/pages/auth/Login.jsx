import { useState } from 'react';
import { AlertCircle, ArrowRight, FileEdit, Navigation } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { REDIRECT_AFTER_LOGIN_KEY, VERIFY_EMAIL_KEY, useAuth } from '../../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, resendOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo =
    sessionStorage.getItem(REDIRECT_AFTER_LOGIN_KEY) || location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !trimmedEmail.includes('@') || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const target =
        sessionStorage.getItem(REDIRECT_AFTER_LOGIN_KEY) || location.state?.from?.pathname || '/';
      await login({ email: trimmedEmail, password });
      toast.success('Welcome back to SYNCPAD!');
      navigate(target, { replace: true });
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.code === 'EMAIL_NOT_VERIFIED') {
        sessionStorage.setItem(VERIFY_EMAIL_KEY, trimmedEmail);
        try {
          await resendOtp(trimmedEmail);
        } catch (_resendErr) {
          // Ignore cooldown errors if an OTP was recently sent
        }
        toast.info('Please verify your email');
        navigate('/verify-email', { replace: true, state: { email: trimmedEmail } });
        return;
      }

      const msg =
        err.response?.data?.message ||
        'Invalid email or password. Double-check your credentials and try again.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-light-background text-light-on-background">
      {/* Left Yellow Brand Panel */}
      <section className="bg-primary text-on-primary border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-border p-8 lg:p-12 flex flex-col justify-between gap-10">
        <header className="flex flex-col gap-4">
          <div className="inline-flex items-center gap-3 self-start bg-light-surface text-light-on-surface px-4 py-2 rounded border-[3px] border-border shadow-[4px_4px_0_#000]">
            <FileEdit size={24} aria-hidden="true" />
            <span className="font-label text-label-lg uppercase">Realtime Docs</span>
          </div>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg uppercase tracking-tight">
            SYNCPAD
          </h1>
          <p className="font-headline text-headline-md uppercase">WRITE TOGETHER. LIVE.</p>
        </header>

        {/* Chunky Neo-Brutalist Illustration */}
        <div className="relative py-6 flex items-center justify-center">
          <div className="relative w-full max-w-md h-72">
            <div className="absolute top-0 left-0 w-64 sm:w-72 bg-light-surface-alt border-[3px] border-border rounded shadow-[6px_6px_0_#000] p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="h-3.5 w-28 bg-border rounded-sm" />
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-accent text-on-accent border-[3px] border-border font-label text-label-sm">
                  S
                </span>
              </div>
              <div className="h-2.5 w-full bg-muted rounded-sm" />
              <div className="h-2.5 w-4/5 bg-muted rounded-sm" />
              <div className="h-2.5 w-3/5 bg-muted rounded-sm" />
            </div>

            <div className="absolute bottom-0 right-0 w-72 sm:w-80 bg-light-surface border-[3px] border-border rounded shadow-[6px_6px_0_#000] p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between border-b-[3px] border-border pb-2.5">
                <span className="font-label text-label-sm uppercase">Hackathon Plan</span>
                <div className="flex -space-x-2">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-secondary text-on-secondary border-[3px] border-border font-label text-label-sm">
                    A
                  </span>
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-success text-on-success border-[3px] border-border font-label text-label-sm">
                    P
                  </span>
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-warning text-on-warning border-[3px] border-border font-label text-label-sm">
                    R
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block w-3 h-3 rounded-sm bg-secondary border-[2px] border-border" />
                <div className="h-3 w-44 bg-border rounded-sm" />
              </div>
              <div className="h-2.5 w-full bg-muted rounded-sm" />
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-32 bg-muted rounded-sm" />
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-accent text-on-accent border-[2px] border-border rounded font-label text-label-sm uppercase">
                  <Navigation size={12} aria-hidden="true" />
                  <span>Priya</span>
                </span>
              </div>
              <div className="flex items-center justify-end">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-success text-on-success border-[2px] border-border rounded font-label text-label-sm uppercase">
                  <Navigation size={12} aria-hidden="true" />
                  <span>Arjun</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <footer className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-light-surface border-[3px] border-border rounded font-label text-label-sm uppercase">
            <span className="w-2.5 h-2.5 rounded-full bg-success border-[2px] border-border" />
            <span>Live Sync</span>
          </span>
          <span className="inline-flex items-center px-3 py-1 bg-light-surface border-[3px] border-border rounded font-label text-label-sm uppercase">
            Zero Clutter
          </span>
          <span className="inline-flex items-center px-3 py-1 bg-light-surface border-[3px] border-border rounded font-label text-label-sm uppercase">
            Role Permissions
          </span>
        </footer>
      </section>

      {/* Right White Login Card */}
      <main className="bg-light-background p-6 sm:p-10 lg:p-14 flex items-center justify-center">
        <div className="w-full max-w-md bg-light-surface text-light-on-surface rounded border-[3px] border-border shadow-[6px_6px_0_#000] p-6 sm:p-8 flex flex-col gap-6">
          <header className="flex flex-col gap-1 border-b-[3px] border-border pb-4">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg uppercase">
              LOGIN
            </h2>
            <p className="font-body text-body-md text-light-on-surface-alt">
              Jump back into your shared pads.
            </p>
          </header>

          {error && (
            <div
              role="alert"
              className="bg-danger text-on-danger border-[3px] border-border rounded p-3.5 flex items-start gap-3 shadow-[4px_4px_0_#000]"
            >
              <AlertCircle size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-body text-body-md">{error}</p>
            </div>
          )}

          <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
            <Input
              id="login-email"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="you@syncpad.io"
              required
            />

            <Input
              id="login-password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter your password"
              required
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="px-2.5 py-1 bg-light-surface-alt text-light-on-surface border-[2px] border-border rounded font-label text-label-sm uppercase hover:bg-primary transition-colors duration-100 cursor-pointer"
                >
                  {showPassword ? 'HIDE' : 'SHOW'}
                </button>
              }
            />

            <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full">
              <span>{submitting ? 'LOGGING IN...' : 'LOGIN'}</span>
              <ArrowRight size={20} aria-hidden="true" />
            </Button>
          </form>

          <footer className="pt-4 border-t-[3px] border-border text-center">
            <p className="font-body text-body-md">
              New here?{' '}
              <Link
                to="/register"
                className="font-label text-label-lg uppercase underline decoration-[3px] underline-offset-4 hover:bg-primary px-1 rounded-sm"
              >
                Register
              </Link>
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}
