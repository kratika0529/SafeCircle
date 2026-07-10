import Link from 'next/link';
import Navbar from '../components/Navbar';

const steps = [
  {
    label: 'Form a circle',
    body: 'Create a private group and share a one-time join code with people you trust.',
  },
  {
    label: 'Stay visible',
    body: 'Your live location shows on your circle\u2019s map whenever you choose to share it.',
  },
  {
    label: 'One tap, everyone knows',
    body: 'Press SOS and your circle gets a live alert, plus an SMS goes straight to your emergency contacts.',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-2 md:items-center md:py-28">
        <div>
          <p className="mb-4 font-body text-sm font-semibold uppercase tracking-[0.2em] text-signal">
            A safety network, not a panic app
          </p>
          <h1 className="font-display text-5xl font-semibold leading-[1.05] text-ink md:text-6xl">
            Someone is always in your circle.
          </h1>
          <p className="mt-6 max-w-md font-body text-lg text-ink/70">
            SafeCircle keeps a small, private group of people quietly aware of where you are &mdash;
            and instantly alert the moment you need them.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/signup"
              className="rounded-full bg-signal px-7 py-3 font-semibold text-paper shadow-panel transition hover:bg-bloom"
            >
              Create your circle
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-ink/15 px-7 py-3 font-semibold text-ink transition hover:border-ink/40"
            >
              I already have one
            </Link>
          </div>
        </div>

        {/* Signature element: a live "circle" of presence, echoing the product name */}
        <div className="relative mx-auto flex h-80 w-80 items-center justify-center md:h-96 md:w-96">
          <span className="ripple absolute inset-0 rounded-full border border-moss/40" />
          <span className="ripple ripple-delay-1 absolute inset-0 rounded-full border border-moss/40" />
          <span className="ripple ripple-delay-2 absolute inset-0 rounded-full border border-moss/40" />
          <div className="relative flex h-56 w-56 items-center justify-center rounded-full bg-dusk shadow-panel md:h-64 md:w-64">
            <div className="flex h-40 w-40 items-center justify-center rounded-full bg-ink/90">
              <span className="h-3 w-3 rounded-full bg-signal shadow-[0_0_0_10px_rgba(230,67,46,0.18)]" />
            </div>
          </div>
          <span className="absolute left-4 top-10 h-3 w-3 rounded-full bg-moss" />
          <span className="absolute bottom-8 right-2 h-3 w-3 rounded-full bg-moss" />
          <span className="absolute bottom-16 left-0 h-3 w-3 rounded-full bg-moss" />
        </div>
      </section>

      <section className="border-t border-ink/10 bg-sand/60">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="font-display text-3xl font-semibold text-ink">How a circle works</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map((step, i) => (
              <div key={step.label} className="rounded-2xl border border-ink/10 bg-paper p-6">
                <span className="font-display text-sm font-semibold text-signal">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold text-ink">{step.label}</h3>
                <p className="mt-2 text-sm text-ink/65">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-6 py-10 text-sm text-ink/50">
        Built with Next.js, Express, MongoDB, and Socket.io.
      </footer>
    </div>
  );
}
