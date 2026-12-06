import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-background">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-6">
        <section className="w-full max-w-md bg-light-surface border-[3px] border-border rounded shadow-[6px_6px_0_#000] p-8 text-center flex flex-col items-center gap-4">
          <span className="inline-flex items-center px-4 py-1 bg-danger text-on-danger border-[3px] border-border rounded font-headline text-headline-md uppercase">
            404
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg uppercase">
            PAGE NOT FOUND
          </h1>
          <p className="font-body text-body-md text-light-on-surface-alt max-w-sm">
            That pad either moved or never existed. Head back to your documents.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-primary text-on-primary font-label text-label-lg uppercase px-5 py-2.5 rounded border-[3px] border-border shadow-[4px_4px_0_#000] transition-transform duration-100 ease-out hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#000]"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            <span>BACK TO DASHBOARD</span>
          </Link>
        </section>
      </main>
    </div>
  );
}
