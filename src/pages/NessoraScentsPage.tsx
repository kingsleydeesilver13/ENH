import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ArrowLeft, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { db } from '../lib/firebase';
import { BRAND_ASSETS } from '../lib/constants';
import { clampStr } from '../lib/validation';

const PLACEHOLDER_NOTES = [
  { num: '01', name: 'Extrait de Parfum', detail: 'Long-wear signature blends crafted for day-to-evening presence.' },
  { num: '02', name: 'Discovery Sets', detail: 'Curated miniature vials to explore woody, floral, and amber accords.' },
  { num: '03', name: 'Private Gifting', detail: 'Minimalist boxed fragrances prepared for celebrations and milestones.' },
];

export function NessoraScentsPage() {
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
        brand: 'nessora-scents',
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
    <div className="min-h-screen bg-[#14110e] text-[#f6f2ec] flex flex-col">
      {/* Standalone subsidiary navigation */}
      <header className="border-b border-[#f6f2ec]/10 bg-[#14110e]/95 sticky top-0 z-30 backdrop-blur-sm">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
          <span className="font-display text-lg font-semibold tracking-[0.08em] text-[#f6f2ec] whitespace-nowrap shrink-0">
            NESSORA SCENTS
          </span>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[#cfc5b5]">
            <a href="#collections" className="hover:text-[#e6c993] transition-colors whitespace-nowrap shrink-0">
              Collections
            </a>
            <a href="#waitlist" className="hover:text-[#e6c993] transition-colors whitespace-nowrap shrink-0">
              Launch List
            </a>
            <Link to="/nessa-stire" className="hover:text-[#e6c993] transition-colors whitespace-nowrap shrink-0">
              Nessa Stire
            </Link>
            <Link to="/" className="hover:text-[#e6c993] transition-colors whitespace-nowrap shrink-0">
              Exam Nest Hub
            </Link>
          </nav>

          <a
            href="#waitlist"
            className="px-4 py-2 text-xs font-semibold text-[#14110e] bg-[#e6c993] rounded-lg hover:bg-[#f0d8a8] transition-colors whitespace-nowrap shrink-0"
          >
            Join Waitlist
          </a>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium tracking-[0.12em] text-[#d5b882]">
                Fine Perfumes · Placeholder Preview
              </p>
              <h1 className="font-display text-[clamp(2.5rem,4.5vw,3.75rem)] font-bold leading-[1.06] tracking-tight text-[#f6f2ec]">
                Quiet luxury bottled for lasting presence.
              </h1>
              <p className="text-base text-[#cfc5b5] leading-relaxed max-w-lg">
                Nessora Scents is an independent fragrance house currently preparing its debut collection. Our full brand identity, bespoke catalog, and storefront experience are coming soon.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="#waitlist"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#14110e] bg-[#e6c993] rounded-lg hover:bg-[#f0d8a8] transition-colors"
                >
                  Request Early Access
                  <ArrowRight className="w-4 h-4" />
                </a>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#f6f2ec] border border-[#f6f2ec]/20 rounded-lg hover:border-[#e6c993]/60 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to ENH
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-xl overflow-hidden border border-[#f6f2ec]/10 bg-[#211b15]">
                <img
                  src={BRAND_ASSETS.nessoraHero}
                  alt="Nessora Scents luxury smoked glass perfume bottle"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Placeholder Collection Structure */}
        <section id="collections" className="border-t border-[#f6f2ec]/10 bg-[#1a1612]">
          <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 lg:py-20">
            <div className="max-w-xl mb-10">
              <p className="text-xs font-medium text-[#d5b882] mb-2">Upcoming Editions</p>
              <h2 className="font-display text-3xl font-bold text-[#f6f2ec]">
                First collection structure.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PLACEHOLDER_NOTES.map((item) => (
                <div
                  key={item.num}
                  className="border border-[#f6f2ec]/12 rounded-xl p-6 bg-[#14110e] space-y-3"
                >
                  <p className="font-mono text-xs text-[#d5b882] tabular-nums">{item.num}</p>
                  <h3 className="font-display text-xl font-semibold text-[#f6f2ec]">{item.name}</h3>
                  <p className="text-sm text-[#c4b9a8] leading-relaxed">{item.detail}</p>
                  <p className="text-xs text-[#8f8373] pt-2">Launching soon</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Waitlist Form */}
        <section id="waitlist" className="border-t border-[#f6f2ec]/10">
          <div className="max-w-[640px] mx-auto px-5 md:px-8 py-16 lg:py-20 space-y-6">
            <div className="text-center space-y-2">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-[#f6f2ec]">
                Be the first to know when we open.
              </h2>
              <p className="text-sm text-[#cfc5b5]">
                Leave your contact below for launch updates and private pre-order access.
              </p>
            </div>

            {done && (
              <div className="p-4 rounded-lg bg-[#e6c993]/15 border border-[#e6c993]/40 text-[#f3dfba] text-sm flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                You’re on the Nessora Scents launch list.
              </div>
            )}
            {error && (
              <div className="p-3.5 rounded-lg bg-red-950/60 border border-red-800/60 text-red-200 text-xs flex items-center gap-2">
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
                  className="w-full px-4 py-3 text-sm bg-[#1f1a15] border border-[#f6f2ec]/15 rounded-lg text-[#f6f2ec] placeholder:text-[#8f8373] focus:outline-none focus:border-[#e6c993]"
                />
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Email or WhatsApp number"
                  className="w-full px-4 py-3 text-sm bg-[#1f1a15] border border-[#f6f2ec]/15 rounded-lg text-[#f6f2ec] placeholder:text-[#8f8373] focus:outline-none focus:border-[#e6c993]"
                />
              </div>
              <input
                type="text"
                maxLength={300}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Preferred scent profile (optional: oud, floral, fresh, sweet)"
                className="w-full px-4 py-3 text-sm bg-[#1f1a15] border border-[#f6f2ec]/15 rounded-lg text-[#f6f2ec] placeholder:text-[#8f8373] focus:outline-none focus:border-[#e6c993]"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 text-sm font-semibold text-[#14110e] bg-[#e6c993] rounded-lg hover:bg-[#f0d8a8] transition-colors disabled:opacity-50"
              >
                {busy ? 'Saving...' : 'Notify Me on Launch'}
              </button>
            </form>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#f6f2ec]/10 py-6 px-5 md:px-8">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#9e9282]">
          <p>© {new Date().getFullYear()} NESSORA SCENTS — Fine Perfumes.</p>
          <div className="flex items-center gap-5">
            <Link to="/nessa-stire" className="hover:text-[#e6c993]">Visit Nessa Stire</Link>
            <Link to="/" className="hover:text-[#e6c993]">Return to Exam Nest Hub</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
