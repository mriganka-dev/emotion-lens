import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router";
import { ChevronUp, Menu, Moon, Sun, X } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "@/hooks/useTheme";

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
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { theme, setTheme } = useTheme();
  const isScanPage = location.pathname === "/scan";
  const isAboutPage = location.pathname === "/about";

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        isScrolled ? "bg-[#111111]/80 backdrop-blur-md" : "bg-[#111111]"
      }`}
    >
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
          <Link
            to="/about"
            className={`transition-colors hover:text-white ${isAboutPage ? "text-white font-medium" : ""}`}
          >
            About
          </Link>
          <Link to="/about#privacy" className="transition-colors hover:text-white">
            Privacy
          </Link>
        </nav>

        {/* Right Theme Toggle */}
        <div className="hidden md:flex items-center">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="flex size-9 items-center justify-center rounded-full bg-transparent text-white/80 transition-colors hover:text-white active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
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
            <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              About
            </Link>
            <Link to="/about#privacy" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
              Privacy
            </Link>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-transparent py-2.5 text-sm font-medium text-white/80 hover:text-white"
          >
            {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            <span>{isDark ? "Light mode" : "Dark mode"}</span>
          </button>
        </div>
      )}
    </header>
  );
}

export function MinimalFooter() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("Subscribed to monthly updates.");
    setEmail("");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-[#111111] py-10 px-4 sm:px-6 lg:px-8 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Top Grid: Brand + Newsletter left, 3 Link Columns right */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-6">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white"
            >
              <BrandMark className="size-7" />
              <span>Emotion Lens</span>
            </Link>

            <div className="space-y-3">
              <p className="text-sm text-white/80">Get monthly newsletter</p>
              <form
                onSubmit={handleSubscribe}
                className="flex max-w-sm items-center rounded-full border border-white/25 bg-transparent p-1.5 ps-4 focus-within:border-white/50"
              >
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email..."
                  required
                  className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-[#5b46f6] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4c38e6] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div>

          {/* Right 3 Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 text-sm text-white/75">
            <ul className="space-y-3.5">
              <li>
                <Link to="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/scan" className="transition-colors hover:text-white">
                  Scanner
                </Link>
              </li>
              <li>
                <Link to="/#how-it-works" className="transition-colors hover:text-white">
                  How it works
                </Link>
              </li>
              <li>
                <Link to="/#preview" className="transition-colors hover:text-white">
                  Preview
                </Link>
              </li>
            </ul>

            <ul className="space-y-3.5">
              <li>
                <Link to="/about" className="transition-colors hover:text-white">
                  About
                </Link>
              </li>
              <li>
                <Link to="/scan" className="transition-colors hover:text-white">
                  Models
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-white">
                  Docs
                </Link>
              </li>
              <li>
                <Link to="/about#privacy" className="transition-colors hover:text-white">
                  Privacy
                </Link>
              </li>
            </ul>

            <ul className="space-y-3.5">
              <li>
                <Link to="/about" className="transition-colors hover:text-white">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/about#privacy" className="transition-colors hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-white">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-white">
                  Licenses
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Row: Copyright left, Back to top right */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 pt-2 sm:flex-row">
          <p className="text-sm text-white/75">
            © 2026 Emotion Lens. All rights reserved
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 text-sm text-white/80 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span>Back to top</span>
            <ChevronUp className="size-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
