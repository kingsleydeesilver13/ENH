import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ArrowLeft, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { db } from '../lib/firebase';
import { BRAND_ASSETS } from '../lib/constants';
import { clampStr } from '../lib/validation';

const JEWELRY_PILLARS = [
  { num: '01', name: 'Necklaces & Chains', detail: 'Everyday layered pieces and delicate pendants finished in warm gold tones.' },
  { num: '02', name: 'Earrings', detail: 'Sculptural hoops, minimalist studs, and statement drops for any occasion.' },
  { num: '03', name: 'Bracelets & Rings', detail: 'Stackable cuffs and fine bands built to pair effortlessly.' },
  { num: '04', name: 'Curated Gift Sets', detail: 'Matched jewelry boxes prepared for birthdays, weddings, and personal treats.' },
];

export function NessaStirePage() {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setDone(false);
    const safeName = clampStr(name, 100);
    const safeContact = clampStr(contact, 160);
    if (safeName.length < 2 || safeContact.length < 5) {
      setError('Please enter your name and email or phone number.');
      return;
    }
    setBusy(true);
    try {
      const payload: Record<string, unknown> = {
        brand: 'nessa-stire',
        name: safeName,
        contact: safeContact,
        createdAt: serverTimestamp(),
      };
      if (note.trim()) payload.note = clampStr(note, 300);
      await addDoc(collection(db, 'subsidiaryWaitlist'), payload);
      setDone(true);
      setName('');
      setContact('');
      setNote('');
    } catch {
      setError('Could not join the waitlist right now. Please try again shortly.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#1c1b19] flex flex-col">
      {/* Standalone subsidiary navigation */}
      <header className="border-b border-[#e5ded2] bg-[#faf8f5]/95 sticky top-0 z-30 backdrop-blur-sm">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
          <span className="font-display text-lg font-semibold tracking-[0.08em] text-[#1c1b19] whitespace-nowrap shrink-0">
            NESSA STIRE
          </span>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[#615b52]">
            <a href="#categories" className="hover:text-[#9a7b4f] transition-colors whitespace-nowrap shrink-0">
              Categories
            </a>
            <a href="#waitlist" className="hover:text-[#9a7b4f] transition-colors whitespace-nowrap shrink-0">
              Launch List
            </a>
            <Link to="/nessora-scents" className="hover:text-[#9a7b4f] transition-colors whitespace-nowrap shrink-0">
              Nessora Scents
            </Link>
            <Link to="/" className="hover:text-[#9a7b4f] transition-colors whitespace-nowrap shrink-0">
              Exam Nest Hub
            </Link>
          </nav>

          <a
            href="#waitlist"
            className="px-4 py-2 text-xs font-semibold text-[#faf8f5] bg-[#1c1b19] rounded-lg hover:bg-[#3a3630] transition-colors whitespace-nowrap shrink-0"
          >
            Join Waitlist
          </a>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-xl overflow-hidden border border-[#e5ded2] bg-[#f1ece3]">
                <img
                  src={BRAND_ASSETS.nessaHero}
                  alt="Nessa Stire layered gold necklace and sculptural earrings"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium tracking-[0.12em] text-[#9a7b4f]">
                Jewelry &amp; More · Placeholder Preview
              </p>
              <h1 className="font-display text-[clamp(2.5rem,4.5vw,3.75rem)] font-bold leading-[1.06] tracking-tight text-[#1c1b19]">
                Timeless pieces designed to be worn daily.
              </h1>
              <p className="text-base text-[#5a544c] leading-relaxed max-w-lg">
                Nessa Stire is our dedicated jewelry and lifestyle accessories house. We are preparing the full storefront, custom theme, and curated drop calendar — coming soon.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="#waitlist"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#faf8f5] bg-[#1c1b19] rounded-lg hover:bg-[#3a3630] transition-colors"
                >
                  Get First Look
                  <ArrowRight className="w-4 h-4" />
                </a>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#1c1b19] border border-[#d6cebf] rounded-lg hover:border-[#9a7b4f] transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to ENH
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Placeholder Categories */}
        <section id="categories" className="border-t border-[#e5ded2] bg-[#f4f0e8]">
          <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 lg:py-20">
            <div className="max-w-xl mb-10">
              <p className="text-xs font-medium text-[#9a7b4f] mb-2">Shop Structure</p>
              <h2 className="font-display text-3xl font-bold text-[#1c1b19]">
                Categories arriving soon.
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {JEWELRY_PILLARS.map((item) => (
                <div
                  key={item.num}
                  className="bg-[#faf8f5] border border-[#e5ded2] rounded-xl p-6 space-y-2.5"
                >
                  <p className="font-mono text-xs text-[#9a7b4f] tabular-nums">{item.num}</p>
                  <h3 className="font-display text-lg font-semibold text-[#1c1b19]">{item.name}</h3>
                  <p className="text-sm text-[#5a544c] leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Waitlist Form */}
        <section id="waitlist" className="border-t border-[#e5ded2]">
          <div className="max-w-[640px] mx-auto px-5 md:px-8 py-16 lg:py-20 space-y-6">
            <div className="text-center space-y-2">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-[#1c1b19]">
                Join the Nessa Stire launch list.
              </h2>
              <p className="text-sm text-[#5a544c]">
                Receive private previews when our inaugural jewelry collection opens.
              </p>
            </div>

            {done && (
              <div className="p-4 rounded-lg bg-white border border-[#9a7b4f]/50 text-[#1c1b19] text-sm flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#9a7b4f] shrink-0" />
                You’re on the Nessa Stire launch list.
              </div>
            )}
            {error && (
              <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-4 py-3 text-sm bg-white border border-[#ddd5c7] rounded-lg text-[#1c1b19] placeholder:text-[#8c8478] focus:outline-none focus:border-[#9a7b4f]"
                />
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Email or WhatsApp number"
                  className="w-full px-4 py-3 text-sm bg-white border border-[#ddd5c7] rounded-lg text-[#1c1b19] placeholder:text-[#8c8478] focus:outline-none focus:border-[#9a7b4f]"
                />
              </div>
              <input
                type="text"
                maxLength={300}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What pieces interest you most? (optional)"
                className="w-full px-4 py-3 text-sm bg-white border border-[#ddd5c7] rounded-lg text-[#1c1b19] placeholder:text-[#8c8478] focus:outline-none focus:border-[#9a7b4f]"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 text-sm font-semibold text-[#faf8f5] bg-[#1c1b19] rounded-lg hover:bg-[#3a3630] transition-colors disabled:opacity-50"
              >
                {busy ? 'Saving...' : 'Notify Me on Launch'}
              </button>
            </form>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e5ded2] py-6 px-5 md:px-8">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6e675d]">
          <p>© {new Date().getFullYear()} NESSA STIRE — Jewelry &amp; Accessories.</p>
          <div className="flex items-center gap-5">
            <Link to="/nessora-scents" className="hover:text-[#9a7b4f]">Visit Nessora Scents</Link>
            <Link to="/" className="hover:text-[#9a7b4f]">Return to Exam Nest Hub</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
