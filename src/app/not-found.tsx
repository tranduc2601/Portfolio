import type { Metadata } from "next";
import Link from "next/link";
import { portfolioData } from "@/content/portfolio.data";

export const metadata: Metadata = {
  title: `404 — Page Not Found | ${portfolioData.profile.name}`,
  description: "The requested route could not be found in this portfolio.",
};

export default function NotFound() {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-x-clip bg-[#07080b] px-6 py-20 text-[#f4f3ef]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <div className="h-[26rem] w-[26rem] rounded-full border border-white/[0.06] sm:h-[34rem] sm:w-[34rem]" />
      </div>

      <section
        aria-labelledby="not-found-heading"
        className="relative z-10 w-full max-w-lg rounded-2xl border border-white/10 bg-[#101219]/92 p-8 text-center shadow-[0_24px_64px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.05)] sm:p-10"
      >
        <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#d6c7a9]">
          Signal lost &middot; {portfolioData.profile.name}
        </p>

        <h1
          id="not-found-heading"
          className="mt-4 font-mono text-6xl font-semibold tracking-tight tabular-nums text-[#faf8f3] sm:text-7xl"
        >
          404
        </h1>

        <p className="mx-auto mt-4 max-w-[42ch] text-base leading-relaxed text-[#b0b5c2]">
          This route does not exist in the current orbit. Return to the main
          portfolio or read the plain-text index.
        </p>

        <nav
          aria-label="Recovery navigation"
          className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Link
            href="/"
            className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#d6c7a9] px-5 py-2.5 text-sm font-medium text-[#07080b] transition-colors hover:bg-[#f0e4cc] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9] sm:w-auto"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Back to Portfolio</span>
          </Link>

          <a
            href="/llms.txt"
            className="inline-flex w-full items-center justify-center whitespace-nowrap rounded-lg border border-white/15 bg-[#171a24] px-5 py-2.5 font-mono text-sm font-medium text-[#f4f3ef] transition-colors hover:border-[#d6c7a9]/60 hover:text-[#f0e4cc] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9] sm:w-auto"
          >
            /llms.txt
          </a>
        </nav>
      </section>
    </main>
  );
}
