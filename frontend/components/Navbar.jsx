import Link from 'next/link';

export default function Navbar() {
  return (
    <header className="w-full border-b border-ink/10">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="font-display text-xl font-semibold tracking-tight text-ink">
          SafeCircle
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-ink/70">
          <Link href="/login" className="hover:text-ink">Log in</Link>
          <Link
            href="/signup"
            className="rounded-full bg-ink px-5 py-2 text-paper transition hover:bg-dusk"
          >
            Join free
          </Link>
        </nav>
      </div>
    </header>
  );
}
