import Link from "next/link";
import {
  consultationAnchor,
  isaCredentialUrl,
  phoneConsultationAnchor
} from "@/components/ConsultBranding";
import { ArrowRight, BadgeCheck } from "lucide-react";

const navItems = [
  { href: "/#services", label: "Services" },
  { href: "/#about", label: "About" }
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-teal-300/20 bg-[#050b12]/95 text-white shadow-[0_18px_44px_rgba(0,0,0,0.36)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-2 sm:px-6 sm:py-3 lg:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-2 focus-ring sm:gap-3">
          <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-md bg-emerald-950 ring-1 ring-[#f6c95a]/30 sm:size-12">
            <img
              src="/arborist-logo-cropped.png"
              alt="The Arborist logo"
              className="h-full w-full object-contain"
              width={48}
              height={48}
            />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-base font-black uppercase leading-none tracking-[0.06em] text-white sm:text-xl">
              The Arborist
            </span>
            <span className="mt-0.5 block truncate text-xs font-black leading-tight text-[#f6c95a] sm:text-sm">
              Peter Toler
            </span>
            <span className="hidden truncate text-xs font-bold leading-tight text-emerald-100/80 sm:block">
              ISA Certified Arborist serving the Gulf Coast
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 text-sm font-bold text-emerald-50/80 lg:flex"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-2 transition hover:bg-white/10 hover:text-white focus-ring"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/#when-to-call"
            className="rounded-full px-3 py-2 transition hover:bg-white/10 hover:text-white focus-ring"
          >
            When to Call
          </Link>
          <Link
            href={phoneConsultationAnchor}
            className="rounded-full px-3 py-2 transition hover:bg-white/10 hover:text-white focus-ring"
          >
            Schedule
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={isaCredentialUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center justify-center gap-2 rounded-full border border-teal-300/25 bg-white/[0.04] px-3.5 py-2.5 text-sm font-black text-white transition hover:border-[#f6c95a]/70 hover:bg-white/10 focus-ring xl:inline-flex"
          >
            <BadgeCheck className="size-4 text-[#f6c95a]" aria-hidden="true" />
            Verify ISA
          </a>
          <Link
            href={consultationAnchor}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-[#f6c95a] px-3 py-2 text-xs font-black uppercase tracking-[0.04em] text-[#06110d] shadow-[0_12px_28px_rgba(246,201,90,0.22)] transition hover:bg-[#ffdc70] focus-ring sm:min-h-11 sm:px-4 sm:text-sm"
          >
            Request
            <ArrowRight className="size-3.5 sm:size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex gap-1 overflow-x-auto border-t border-teal-300/15 px-3 py-1.5 text-xs font-bold text-emerald-50/80 sm:px-6 lg:hidden"
      >
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="shrink-0 rounded-full px-2.5 py-2 transition hover:bg-white/10 hover:text-white focus-ring"
          >
            {item.label}
          </Link>
        ))}
        <Link
          href={phoneConsultationAnchor}
          className="shrink-0 rounded-full px-2.5 py-2 transition hover:bg-white/10 hover:text-white focus-ring"
        >
          Schedule
        </Link>
        <Link
          href={consultationAnchor}
          className="shrink-0 rounded-full bg-[#f6c95a] px-2.5 py-2 text-[#06110d] transition hover:bg-[#ffdc70] focus-ring"
        >
          Request
        </Link>
      </nav>
    </header>
  );
}
