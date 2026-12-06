import { ArrowRight, FileEdit } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function EmailTemplates() {
  return (
    <div className="bg-light-background text-light-on-background font-body min-h-screen flex flex-col">
      <header className="bg-light-surface text-light-on-surface border-b-[3px] border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 bg-primary text-on-primary px-4 py-1.5 rounded border-[3px] border-border shadow-[4px_4px_0_#000]"
          >
            <FileEdit size={22} aria-hidden="true" />
            <span className="font-headline text-headline-md uppercase">SYNCPAD</span>
          </Link>
          <span className="font-label text-label-lg uppercase">EMAIL TEMPLATES BOARD</span>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
        {/* 1. OTP Email */}
        <article className="bg-light-surface border-[3px] border-border rounded shadow-[6px_6px_0_#000] flex flex-col justify-between overflow-hidden">
          <div>
            <header className="bg-primary text-on-primary px-6 py-4 border-b-[3px] border-border flex items-center justify-between">
              <span className="font-title text-title-md uppercase">SYNCPAD</span>
              <span className="px-2.5 py-0.5 bg-light-surface text-light-on-surface border-[2px] border-border rounded font-label text-label-sm uppercase">
                OTP CODE
              </span>
            </header>
            <div className="p-6 flex flex-col gap-4">
              <h2 className="font-headline text-headline-md uppercase">VERIFY YOUR EMAIL</h2>
              <p className="font-body text-body-md text-light-on-surface-alt">
                Hey Priya, use this 6-digit code to finish setting up your SYNCPAD account:
              </p>
              <div className="bg-light-background border-[3px] border-border rounded shadow-[4px_4px_0_#000] py-4 px-5 text-center">
                <span className="font-mono text-headline-lg-mobile font-bold tracking-widest">
                  482910
                </span>
              </div>
              <p className="font-label text-label-sm uppercase text-light-on-surface-alt">
                This code expires in 10 minutes.
              </p>
            </div>
          </div>
          <footer className="px-6 py-3 bg-light-surface-alt border-t-[3px] border-border">
            <p className="font-label text-label-sm text-light-on-surface-alt">
              SYNCPAD — WRITE TOGETHER. LIVE.
            </p>
          </footer>
        </article>

        {/* 2. Invitation Email */}
        <article className="bg-light-surface border-[3px] border-border rounded shadow-[6px_6px_0_#000] flex flex-col justify-between overflow-hidden">
          <div>
            <header className="bg-accent text-on-accent px-6 py-4 border-b-[3px] border-border flex items-center justify-between">
              <span className="font-title text-title-md uppercase">SYNCPAD</span>
              <span className="px-2.5 py-0.5 bg-light-surface text-light-on-surface border-[2px] border-border rounded font-label text-label-sm uppercase">
                INVITE
              </span>
            </header>
            <div className="p-6 flex flex-col gap-4">
              <h2 className="font-headline text-headline-md uppercase">YOU&apos;RE INVITED!</h2>
              <p className="font-body text-body-md">
                <strong>Priya</strong> invited you to edit <strong>&apos;Project Report Draft&apos;</strong> on SYNCPAD.
              </p>
              <div className="pt-2">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 bg-primary text-on-primary font-label text-label-lg uppercase px-5 py-3 rounded border-[3px] border-border shadow-[4px_4px_0_#000] transition-transform duration-100 ease-out hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#000]"
                >
                  <span>OPEN SYNCPAD</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
          <footer className="px-6 py-3 bg-light-surface-alt border-t-[3px] border-border">
            <p className="font-label text-label-sm text-light-on-surface-alt">
              SYNCPAD — WRITE TOGETHER. LIVE.
            </p>
          </footer>
        </article>

        {/* 3. Document-Shared Email */}
        <article className="bg-light-surface border-[3px] border-border rounded shadow-[6px_6px_0_#000] flex flex-col justify-between overflow-hidden">
          <div>
            <header className="bg-secondary text-on-secondary px-6 py-4 border-b-[3px] border-border flex items-center justify-between">
              <span className="font-title text-title-md uppercase">SYNCPAD</span>
              <span className="px-2.5 py-0.5 bg-light-surface text-light-on-surface border-[2px] border-border rounded font-label text-label-sm uppercase">
                SHARED
              </span>
            </header>
            <div className="p-6 flex flex-col gap-4">
              <h2 className="font-headline text-headline-md uppercase">DOCUMENT SHARED</h2>
              <p className="font-body text-body-md">
                <strong>Priya</strong> shared <strong>&apos;Meeting Notes&apos;</strong> with you as Viewer.
              </p>
              <div className="inline-flex items-center gap-2 self-start px-3 py-1 bg-viewer text-on-viewer border-[2px] border-border rounded font-label text-label-sm uppercase">
                <span>Role: Viewer</span>
              </div>
              <div className="pt-2">
                <Link
                  to="/"
                  className="inline-flex items-center justify-center gap-2 bg-primary text-on-primary font-label text-label-lg uppercase px-5 py-3 rounded border-[3px] border-border shadow-[4px_4px_0_#000] transition-transform duration-100 ease-out hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#000]"
                >
                  <span>OPEN DOCUMENT</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
          <footer className="px-6 py-3 bg-light-surface-alt border-t-[3px] border-border">
            <p className="font-label text-label-sm text-light-on-surface-alt">
              SYNCPAD — WRITE TOGETHER. LIVE.
            </p>
          </footer>
        </article>
      </main>
    </div>
  );
}
