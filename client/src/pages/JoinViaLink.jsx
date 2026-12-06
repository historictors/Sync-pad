import { useEffect, useState } from 'react';
import { ArrowRight, FileEdit, Link2Off, RefreshCw } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';

export default function JoinViaLink() {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const forceLoading = searchParams.get('state') === 'loading';

  const [status, setStatus] = useState('loading'); // 'loading' | 'error'

  useEffect(() => {
    if (forceLoading) {
      setStatus('loading');
      return undefined;
    }

    const timer = setTimeout(() => {
      setStatus('error');
    }, 900);

    return () => clearTimeout(timer);
  }, [token, forceLoading]);

  return (
    <div className="bg-light-background text-light-on-background font-body min-h-screen flex flex-col justify-center items-center p-6 gap-8">
      <Link
        to="/"
        className="inline-flex items-center gap-3 bg-primary text-on-primary px-5 py-2.5 rounded border-[3px] border-border shadow-[4px_4px_0_#000]"
      >
        <FileEdit size={24} aria-hidden="true" />
        <span className="font-headline text-headline-md uppercase">SYNCPAD</span>
      </Link>

      {status === 'loading' ? (
        <section className="w-full max-w-md bg-light-surface text-light-on-surface rounded border-[3px] border-border shadow-[6px_6px_0_#000] p-8 text-center flex flex-col items-center justify-center gap-4">
          <div className="w-14 h-14 bg-secondary text-on-secondary rounded border-[3px] border-border shadow-[4px_4px_0_#000] flex items-center justify-center">
            <RefreshCw size={28} className="animate-spin" aria-hidden="true" />
          </div>
          <h1 className="font-headline text-headline-md uppercase">JOINING DOCUMENT...</h1>
          <p className="font-body text-body-md text-light-on-surface-alt">
            Checking your link permissions and opening the pad.
          </p>
        </section>
      ) : (
        <section className="w-full max-w-md bg-light-surface text-light-on-surface rounded border-[3px] border-border shadow-[6px_6px_0_#000] p-8 text-center flex flex-col items-center justify-center gap-4">
          <div className="w-14 h-14 bg-danger text-on-danger rounded border-[3px] border-border shadow-[4px_4px_0_#000] flex items-center justify-center">
            <Link2Off size={28} aria-hidden="true" />
          </div>
          <h1 className="font-headline text-headline-md uppercase">
            LINK INVALID OR TURNED OFF
          </h1>
          <p className="font-body text-body-md text-light-on-surface-alt">
            Ask the document owner to turn on link sharing or send a new invite.
          </p>
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 bg-primary text-on-primary font-label text-label-lg uppercase px-5 py-3 rounded border-[3px] border-border shadow-[4px_4px_0_#000] transition-transform duration-100 ease-out hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#000]"
          >
            <span>GO TO DASHBOARD</span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </section>
      )}
    </div>
  );
}
