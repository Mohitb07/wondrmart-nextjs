import type { ReactNode } from "react";

export default function AuthFormLayout({
  title, subtitle, children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-[calc(100svh-4rem-1px)] place-items-center bg-zinc-950 px-4 py-8 text-zinc-100 sm:px-6 sm:py-12">
      <section aria-labelledby="auth-title" className="w-full max-w-[27rem] overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900/70">
        <div className="h-1 bg-brand" />
        <div className="px-5 py-7 sm:px-8 sm:py-8">
          <div className="mb-7">
            <h1 id="auth-title" className="text-2xl font-bold text-white sm:text-3xl">{title}</h1>
            <p className="mt-2 text-sm text-zinc-400">{subtitle}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
