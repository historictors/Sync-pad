import { useState } from 'react';
import { AlertCircle, ArrowRight, FileEdit } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const [searchParams] = useSearchParams();
  const [name, setName] = useState('');
  const [email, setEmail] = useState(() => searchParams.get('email') || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const nextErrors = {};
    if (!name.trim()) {
      nextErrors.name = 'Please enter your name.';
    }
    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      nextErrors.email = 'Please enter a valid email address (e.g. sneha@syncpad.io).';
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters long.';
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setApiError('');
    setSubmitting(true);
    try {
      const result = await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      toast.success('Verification code sent to your email!');
      navigate('/verify-email', { replace: true, state: { email: result.email } });
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to create account.';
      if (msg.toLowerCase().includes('email')) {
        setErrors({ email: msg });
      } else {
        setApiError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-light-background text-light-on-background font-body min-h-screen flex flex-col justify-center items-center p-6 sm:p-10">
      <main className="w-full max-w-lg flex flex-col items-center gap-6">
        {/* Brand Wordmark */}
        <div className="inline-flex items-center gap-3 bg-primary text-on-primary px-5 py-2.5 rounded border-[3px] border-border shadow-[4px_4px_0_#000]">
          <FileEdit size={24} aria-hidden="true" />
          <span className="font-headline text-headline-md uppercase">SYNCPAD</span>
        </div>

        {/* Centered Register Card */}
        <section className="w-full bg-light-surface text-light-on-surface rounded border-[3px] border-border shadow-[6px_6px_0_#000] p-6 sm:p-8 flex flex-col gap-6">
          <header className="flex flex-col gap-1 border-b-[3px] border-border pb-4">
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg uppercase">
              CREATE ACCOUNT
            </h1>
            <p className="font-body text-body-md text-light-on-surface-alt">
              Start writing live with your team in seconds.
            </p>
          </header>

          {apiError && (
            <div
              role="alert"
              className="bg-danger text-on-danger border-[3px] border-border rounded p-3.5 flex items-start gap-3 shadow-[4px_4px_0_#000]"
            >
              <AlertCircle size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-body text-body-md">{apiError}</p>
            </div>
          )}

          <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
            <Input
              id="reg-name"
              label="Name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
              }}
              placeholder="Your full name"
              error={errors.name}
            />

            <Input
              id="reg-email"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
              }}
              placeholder="sneha@syncpad.io"
              error={errors.email}
            />

            <Input
              id="reg-password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
              }}
              placeholder="Minimum 6 characters"
              error={errors.password}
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
              <span>{submitting ? 'CREATING...' : 'CREATE ACCOUNT'}</span>
              <ArrowRight size={20} aria-hidden="true" />
            </Button>
            <p className="font-body text-body-md text-light-on-surface-alt text-center">
              We will email you a 6-digit code to verify your account.
            </p>
          </form>

          <footer className="pt-4 border-t-[3px] border-border text-center">
            <p className="font-body text-body-md">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-label text-label-lg uppercase underline decoration-[3px] underline-offset-4 hover:bg-primary px-1 rounded-sm"
              >
                Login
              </Link>
            </p>
          </footer>
        </section>
      </main>
    </div>
  );
}
