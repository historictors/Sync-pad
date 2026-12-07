import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, FileEdit, MailCheck, RefreshCw } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import Button from '../../components/Button';
import {
  REDIRECT_AFTER_LOGIN_KEY,
  VERIFY_EMAIL_KEY,
  useAuth,
} from '../../context/AuthContext';

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, verifyOtp, resendOtp } = useAuth();

  const email =
    location.state?.email || sessionStorage.getItem(VERIFY_EMAIL_KEY) || '';

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  const inputRefs = useRef([]);
  const verifiedNowRef = useRef(false);

  useEffect(() => {
    if (user && !verifiedNowRef.current) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    if (location.state?.email) {
      sessionStorage.setItem(VERIFY_EMAIL_KEY, location.state.email);
    }
  }, [location.state?.email]);

  useEffect(() => {
    if (countdown <= 0) return undefined;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleDigitChange = (index, value) => {
    const cleaned = value.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    if (cleaned.length >= 3) {
      const target = cleaned.length > 6 ? cleaned.slice(-6) : cleaned.slice(0, 6);
      const chars = target.split('');
      const next = ['', '', '', '', '', ''];
      chars.forEach((ch, idx) => {
        next[idx] = ch;
      });
      setDigits(next);
      setError('');
      inputRefs.current[Math.min(chars.length, 5)]?.focus();
      return;
    }

    const char =
      cleaned.length === 2 && digits[index]
        ? cleaned[0] === digits[index]
          ? cleaned[1]
          : cleaned[0]
        : cleaned.slice(-1);

    const next = [...digits];
    next[index] = char;
    setDigits(next);
    setError('');
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    pasted.split('').forEach((ch, idx) => {
      next[idx] = ch;
    });
    setDigits(next);
    setError('');
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('No email to verify. Please register first.');
      return;
    }

    const code = digits.join('');
    if (code.length < 6) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      verifiedNowRef.current = true;
      await verifyOtp({ email, otp: code });
      const targetPath = sessionStorage.getItem(REDIRECT_AFTER_LOGIN_KEY) || '/';
      sessionStorage.removeItem(REDIRECT_AFTER_LOGIN_KEY);
      toast.success('Email verified! Welcome to SYNCPAD.');
      navigate(targetPath, { replace: true });
    } catch (err) {
      verifiedNowRef.current = false;
      setError(err.response?.data?.message || 'Verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || resending || !email) return;
    setResending(true);
    setError('');
    try {
      await resendOtp(email);
      setCountdown(60);
      setDigits(['', '', '', '', '', '']);
      toast.success(`New 6-digit code sent to ${email}`);
      inputRefs.current[0]?.focus();
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not resend code.';
      setError(msg);
      const waitMatch = msg.match(/Please wait (\d+) seconds/i);
      if (waitMatch) {
        setCountdown(Number(waitMatch[1]));
      }
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="bg-light-background text-light-on-background font-body min-h-screen flex flex-col justify-center items-center p-6 sm:p-10">
      <main className="w-full max-w-lg flex flex-col items-center gap-6">
        <Link
          to="/"
          className="inline-flex items-center gap-3 bg-primary text-on-primary px-5 py-2.5 rounded border-[3px] border-border shadow-[4px_4px_0_#000]"
        >
          <FileEdit size={24} aria-hidden="true" />
          <span className="font-headline text-headline-md uppercase">SYNCPAD</span>
        </Link>

        <section className="w-full bg-light-surface text-light-on-surface rounded border-[3px] border-border shadow-[6px_6px_0_#000] p-6 sm:p-8 flex flex-col gap-6">
          <header className="flex flex-col gap-2 border-b-[3px] border-border pb-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 bg-secondary text-on-secondary rounded border-[3px] border-border shrink-0">
                <MailCheck size={20} aria-hidden="true" />
              </span>
              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg uppercase">
                VERIFY YOUR EMAIL
              </h1>
            </div>
            <p className="font-body text-body-md text-light-on-surface-alt">
              {email ? (
                <>
                  We sent a 6-digit code to{' '}
                  <strong className="text-light-on-surface">{email}</strong>
                </>
              ) : (
                'Register an account to receive your 6-digit verification code.'
              )}
            </p>
          </header>

          {error && (
            <div
              role="alert"
              className="bg-danger text-on-danger border-[3px] border-border rounded p-3.5 flex items-center gap-3 shadow-[4px_4px_0_#000]"
            >
              <AlertCircle size={20} className="shrink-0" aria-hidden="true" />
              <p className="font-label text-label-sm">{error}</p>
            </div>
          )}

          <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
            <div
              className="grid grid-cols-6 gap-2 sm:gap-3"
              role="group"
              aria-label="6-digit verification code"
              onPaste={handlePaste}
            >
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? 'one-time-code' : 'off'}
                  value={digit}
                  onChange={(e) => handleDigitChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  aria-label={`Digit ${index + 1}`}
                  className="w-full aspect-square text-center bg-light-surface text-light-on-surface font-mono text-headline-md font-bold rounded border-[3px] border-border shadow-[4px_4px_0_#000] focus:bg-primary focus:outline-none"
                />
              ))}
            </div>

            <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full">
              <span>{submitting ? 'VERIFYING...' : 'VERIFY'}</span>
              <CheckCircle2 size={20} aria-hidden="true" />
            </Button>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={countdown > 0 || resending || !email}
                onClick={handleResend}
              >
                <RefreshCw size={16} aria-hidden="true" />
                <span>{resending ? 'SENDING...' : 'RESEND CODE'}</span>
              </Button>
              <span className="font-mono text-mono-md font-bold text-light-on-surface-alt">
                {countdown > 0 ? `Resend in ${countdown}s` : 'Ready to resend'}
              </span>
            </div>
          </form>

          <footer className="pt-4 border-t-[3px] border-border text-center">
            <Link
              to="/register"
              onClick={() => sessionStorage.removeItem(VERIFY_EMAIL_KEY)}
              className="font-label text-label-lg uppercase underline decoration-[3px] underline-offset-4 hover:bg-primary px-1 rounded-sm"
            >
              Use a different email
            </Link>
          </footer>
        </section>
      </main>
    </div>
  );
}
