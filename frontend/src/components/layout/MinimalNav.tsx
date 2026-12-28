import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Menu, X } from "lucide-react";

export function BrandMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <path
        d="M5 11V7.5A2.5 2.5 0 0 1 7.5 5H11M21 5h3.5A2.5 2.5 0 0 1 27 7.5V11M27 21v3.5a2.5 2.5 0 0 1-2.5 2.5H21M11 27H7.5A2.5 2.5 0 0 1 5 24.5V21"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="13.5" r="1.5" fill="currentColor" />
      <circle cx="20" cy="13.5" r="1.5" fill="currentColor" />
      <path
        d="M11.5 18.5c1.2 1.8 2.8 2.5 4.5 2.5s3.3-.7 4.5-2.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MinimalNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isScanPage = location.pathname === "/scan";

  return (
    <header className="sticky top-0 z-40 w-full bg-[#111111]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo Left */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-white rounded-md"
        >
          <span className="flex size-8 items-center justify-center bg-transparent text-white">
            <BrandMark className="size-7" />
          </span>
          <span>Emotion Lens</span>
        </Link>

        {/* Center Nav Links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm text-[#8a8a8a]">
          <Link
            to="/scan"
            className={`transition-colors hover:text-white ${isScanPage ? "text-white font-medium" : ""}`}
          >
            Scanner
          </Link>
          <Link to="/#how-it-works" className="transition-colors hover:text-white">
            How it works
          </Link>
          <Link to="/#preview" className="transition-colors hover:text-white">
            Preview
          </Link>
          <Link to="/#works-with" className="transition-colors hover:text-white">
            Inputs
          </Link>
          <Link to="/about" className="transition-colors hover:text-white">
            About
          </Link>
        </nav>

        {/* Right Action + Solid White Pill CTA */}
        <div className="hidden md:flex items-center gap-5">
          <Link
            to="/about"
            className="text-sm font-medium text-[#8a8a8a] transition-colors hover:text-white"
          >
            Docs
          </Link>
          {isScanPage ? (
            <Link
              to="/"
              className="inline-flex h-9 items-center justify-center rounded-full border border-white/15 bg-white/5 px-4 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              Overview
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/scan")}
              className="inline-flex h-9 items-center justify-center rounded-full bg-white px-4 text-sm font-medium text-[#111111] transition-transform hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Try Scanner
            </button>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="md:hidden flex size-9 items-center justify-center rounded-full border border-white/15 text-white"
        >
          {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#111111] px-4 py-4 space-y-3 text-sm">
          <div className="flex flex-col space-y-2 text-[#8a8a8a]">
            <Link
              to="/scan"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-white font-medium"
            >
              Scanner
            </Link>
            <Link to="/#how-it-works" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              How it works
            </Link>
            <Link to="/#preview" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              Preview
            </Link>
            <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              About
            </Link>
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              navigate(isScanPage ? "/" : "/scan");
            }}
            className="w-full rounded-full bg-white py-2.5 text-sm font-medium text-[#111111]"
          >
            {isScanPage ? "Back to Overview" : "Try Scanner"}
          </button>
        </div>
      )}
    </header>
  );
}

export function MinimalFooter() {
  return (
    <footer className="border-t border-white/10 py-10 px-4 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7a7a7a]">
        <div className="flex items-center gap-2 text-white font-medium">
          <BrandMark className="size-5" />
          <span>Emotion Lens</span>
        </div>
        <p>Zero image retention · Ephemeral in-memory analysis</p>
        <div className="flex items-center gap-6">
          <Link to="/scan" className="hover:text-white transition-colors">
            Scanner
          </Link>
          <Link to="/about" className="hover:text-white transition-colors">
            About
          </Link>
        </div>
      </div>
    </footer>
  );
}
