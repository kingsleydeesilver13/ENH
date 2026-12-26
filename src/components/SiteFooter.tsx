import React from 'react';
import { Link } from 'react-router-dom';
import { BRAND_ASSETS, formatDisplayPhone, formatWhatsAppUrl } from '../lib/constants';
import type { SiteConfig } from '../lib/types';

export function SiteFooter({ config }: { config: SiteConfig }) {
  return (
    <footer className="bg-[#12101a] text-white border-t border-white/10">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center gap-3">
            <img
              src={BRAND_ASSETS.logo}
              alt="Exam Nest Hub Logo"
              className="w-11 h-11 rounded-full object-cover border border-white/15"
            />
            <div>
              <p className="font-display text-lg font-bold tracking-tight text-white">
                EXAM NEST HUB (ENH)
              </p>
              <p className="text-xs text-[#cbb8e6]">Where Success Is Built.</p>
            </div>
          </div>
          <p className="text-sm text-white/70 leading-relaxed max-w-sm">
            Your trusted exam network for WAEC, GCE, NECO, NABTEB, JAMB, POST-UTME, JUPEB, IJMB,
            BECE, and Common Entrance preparation across Nigeria.
          </p>
          <div className="text-sm text-white/80 space-y-1 tabular-nums">
            <p>
              <a
                href={formatWhatsAppUrl(config.whatsappPrimary, 'Hello Exam Nest Hub, I need exam assistance.')}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white underline-offset-4 hover:underline"
              >
                {formatDisplayPhone(config.whatsappPrimary)}
              </a>
              {config.whatsappSecondary && (
                <>
                  <span className="mx-2 text-white/40">·</span>
                  <a
                    href={formatWhatsAppUrl(config.whatsappSecondary, 'Hello Exam Nest Hub, I have a JAMB inquiry.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white underline-offset-4 hover:underline"
                  >
                    {formatDisplayPhone(config.whatsappSecondary)}
                  </a>
                </>
              )}
            </p>
            <p className="text-white/65">{config.email}</p>
          </div>
        </div>

        <div className="md:col-span-3 space-y-3">
          <h3 className="text-sm font-semibold text-white">Explore ENH</h3>
          <ul className="space-y-2 text-sm text-white/70">
            <li><a href="/#about" className="hover:text-white transition-colors">About ENH</a></li>
            <li><a href="/#exams" className="hover:text-white transition-colors">Exams We Cover</a></li>
            <li><a href="/#pricing" className="hover:text-white transition-colors">Pricing Packages</a></li>
            <li><Link to="/portal" className="hover:text-white transition-colors">Student Study Portal</Link></li>
            <li><a href="/#register" className="hover:text-white transition-colors">Register Now</a></li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h3 className="text-sm font-semibold text-white">Our Ventures</h3>
          <ul className="space-y-2 text-sm text-white/70">
            <li><Link to="/nessora-scents" className="hover:text-white transition-colors">Nessora Scents</Link></li>
            <li><Link to="/nessa-stire" className="hover:text-white transition-colors">Nessa Stire</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h3 className="text-sm font-semibold text-white">Administration</h3>
          <ul className="space-y-2 text-sm text-white/70">
            <li><Link to="/admin" className="hover:text-white transition-colors">Admin Dashboard</Link></li>
            <li><Link to="/portal" className="hover:text-white transition-colors">Member Sign In</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-white/55">
          <p>© {new Date().getFullYear()} EXAM NEST HUB (ENH) — Where Success Is Built.</p>
          <p>Your trusted exam network</p>
        </div>
      </div>
    </footer>
  );
}
