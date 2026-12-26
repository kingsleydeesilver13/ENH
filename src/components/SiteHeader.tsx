import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function SiteHeader() {
  const location = useLocation();
  const { user, isAdmin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const isHome = location.pathname === '/';
  const sectionHref = (hash: string) => (isHome ? hash : `/${hash}`);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#e9e6ef]">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean wordmark */}
        <Link
          to="/"
          className="font-display text-lg font-bold tracking-tight text-[#12101a] whitespace-nowrap shrink-0 hover:text-[#4b1d7a] transition-colors"
        >
          Exam Nest Hub
        </Link>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5a5468]"
        >
          <a
            href={sectionHref('#exams')}
            className="hover:text-[#4b1d7a] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Exams
          </a>
          <a
            href={sectionHref('#pricing')}
            className="hover:text-[#4b1d7a] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Pricing
          </a>
          <Link
            to="/portal"
            className={`hover:text-[#4b1d7a] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
              location.pathname === '/portal' ? 'text-[#4b1d7a]' : ''
            }`}
          >
            Study Portal
          </Link>
          <Link
            to="/nessora-scents"
            className="hover:text-[#4b1d7a] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Nessora Scents
          </Link>
          <Link
            to="/nessa-stire"
            className="hover:text-[#4b1d7a] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Nessa Stire
          </Link>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {isAdmin ? (
            <Link
              to="/admin"
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#4b1d7a] rounded-lg hover:bg-[#351159] transition-colors whitespace-nowrap shrink-0"
            >
              Admin Dashboard
            </Link>
          ) : (
            <a
              href={sectionHref('#register')}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#4b1d7a] rounded-lg hover:bg-[#351159] transition-colors whitespace-nowrap shrink-0"
            >
              Register Now
            </a>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2 text-[#12101a] rounded-lg hover:bg-[#f8f7fa]"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {menuOpen && (
        <div className="md:hidden border-t border-[#e9e6ef] bg-white px-5 py-4 space-y-1">
          <a
            href={sectionHref('#exams')}
            onClick={closeMenu}
            className="block py-2.5 text-sm font-medium text-[#12101a] hover:text-[#4b1d7a]"
          >
            Exams
          </a>
          <a
            href={sectionHref('#pricing')}
            onClick={closeMenu}
            className="block py-2.5 text-sm font-medium text-[#12101a] hover:text-[#4b1d7a]"
          >
            Pricing
          </a>
          <Link
            to="/portal"
            onClick={closeMenu}
            className="block py-2.5 text-sm font-medium text-[#12101a] hover:text-[#4b1d7a]"
          >
            Study Portal
          </Link>
          <div className="pt-2 mt-2 border-t border-[#e9e6ef]">
            <Link
              to="/nessora-scents"
              onClick={closeMenu}
              className="block py-2.5 text-sm font-medium text-[#5a5468] hover:text-[#4b1d7a]"
            >
              Nessora Scents (Perfumes)
            </Link>
            <Link
              to="/nessa-stire"
              onClick={closeMenu}
              className="block py-2.5 text-sm font-medium text-[#5a5468] hover:text-[#4b1d7a]"
            >
              Nessa Stire (Jewelry)
            </Link>
            <Link
              to="/admin"
              onClick={closeMenu}
              className="block py-2.5 text-sm font-medium text-[#5a5468] hover:text-[#4b1d7a]"
            >
              {user && isAdmin ? 'Admin Dashboard' : 'Admin Sign In'}
            </Link>
          </div>
          <a
            href={sectionHref('#register')}
            onClick={closeMenu}
            className="mt-3 block w-full text-center py-3 text-sm font-semibold text-white bg-[#4b1d7a] rounded-lg"
          >
            Register Now
          </a>
        </div>
      )}
    </header>
  );
}
