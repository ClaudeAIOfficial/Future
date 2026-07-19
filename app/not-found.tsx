import { Compass } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mesh flex min-h-[100dvh] items-center justify-center px-5">
      <div className="bezel-lg w-full max-w-md">
        <div className="bezel-core-lg flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03]">
            <Compass className="h-5 w-5 text-ink-faint" strokeWidth={1.5} />
          </span>
          <p className="mono-label mt-6">404</p>
          <h1 className="mt-2 text-xl font-semibold">This page never resolved</h1>
          <p className="mt-2 text-sm text-ink-dim">
            The odds of it existing settled at zero. The markets are this way.
          </p>
          <Link href="/" className="btn-primary mt-7 px-6 py-2.5">
            Back to FutureCast
          </Link>
        </div>
      </div>
    </div>
  );
}
