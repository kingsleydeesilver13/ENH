import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import {
  ArrowRight,
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  Check,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { db } from '../lib/firebase';
import {
  BRAND_ASSETS,
  EXAMS_COVERED,
  EXAM_OPTIONS,
  EXAM_SERVICES,
  HOW_IT_WORKS,
  JAMB_SERVICES,
  NIGERIAN_STATES,
  WHY_CHOOSE_ENH,
  formatDisplayPhone,
  formatNaira,
  formatWhatsAppUrl,
  type ExamCategoryFilter,
} from '../lib/constants';
import { clampStr, isValidPhone } from '../lib/validation';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { usePublicData } from '../hooks/usePublicData';

const EXAM_FILTERS: ExamCategoryFilter[] = [
  'All Exams',
  "O'Level",
  'UTME & Direct Entry',
  'Junior & Basic',
];

export function HomePage() {
  const { siteConfig, pricing, testimonies } = usePublicData();
  const [examFilter, setExamFilter] = useState<ExamCategoryFilter>('All Exams');
  const [lightboxSrc, setLightboxSrc] = useState<{ src: string; alt: string } | null>(null);

  // Registration form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [examType, setExamType] = useState('JAMB');
  const [stateName, setStateName] = useState('Lagos');
  const [packageChoice, setPackageChoice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const filteredExams =
    examFilter === 'All Exams'
      ? EXAMS_COVERED
      : EXAMS_COVERED.filter((exam) => exam.category === examFilter);

  const handleSelectPackage = (pkgName: string) => {
    setPackageChoice(pkgName);
    const el = document.getElementById('register');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess(false);

    const safeName = clampStr(fullName, 120);
    const safePhone = clampStr(phone, 25);

    if (safeName.length < 2) {
      setSubmitError('Please enter your full name.');
      return;
    }
    if (!isValidPhone(safePhone)) {
      setSubmitError('Please enter a valid Nigerian phone or WhatsApp number.');
      return;
    }

    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        fullName: safeName,
        phone: safePhone,
        examType: clampStr(examType, 60),
        state: clampStr(stateName, 60),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (packageChoice.trim()) {
        payload.packageChoice = clampStr(packageChoice, 60);
      }
      await addDoc(collection(db, 'registrations'), payload);
      setSubmitSuccess(true);
      setFullName('');
      setPhone('');
      setPackageChoice('');
    } catch {
      setSubmitError('We could not save your registration right now. Please try again or reach us directly on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const primaryWaUrl = formatWhatsAppUrl(
    siteConfig.whatsappPrimary,
    'Hello Exam Nest Hub (ENH), I would like to register for exam preparation and assistance.',
  );
  const secondaryWaUrl = siteConfig.whatsappSecondary
    ? formatWhatsAppUrl(
        siteConfig.whatsappSecondary,
        'Hello Exam Nest Hub (ENH), I would like to join the 2027 JAMB online tutorial class.',
      )
    : '';

  return (
    <div className="min-h-screen bg-white text-[#12101a] flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="relative bg-[#f8f7fa] border-b border-[#e9e6ef]">
          <div className="max-w-[1200px] mx-auto px-5 md:px-8 pt-12 pb-14 lg:pt-16 lg:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                <div className="flex items-center gap-3">
                  <img
                    src={BRAND_ASSETS.logo}
                    alt="Exam Nest Hub official logo"
                    className="w-12 h-12 rounded-full object-cover border border-[#e3d7f0] shrink-0"
                  />
                  <div className="text-sm text-[#5a5468]">
                    <span className="font-semibold text-[#4b1d7a]">Exam Nest Hub (ENH)</span>
                    <span aria-hidden="true" className="mx-2 text-[#c8bfd4]">·</span>
                    <span>Your trusted exam network</span>
                  </div>
                </div>

                <h1 className="font-display text-[clamp(2.5rem,4.4vw,3.75rem)] font-bold leading-[1.06] tracking-tight text-[#12101a]">
                  {siteConfig.heroHeadline || 'Pass With Confidence'}
                </h1>

                <p className="text-lg text-[#4d475c] leading-relaxed max-w-xl">
                  {siteConfig.heroSubtext || '109% Top Notch Assistance For All Examinations In Nigeria'}
                </p>

                <p className="text-sm text-[#5a5468] leading-relaxed max-w-lg">
                  Structured tutoring, solved past questions, daily CBT mock drills, and academic guidance for WAEC, GCE, NECO, NABTEB, JAMB, POST-UTME, JUPEB, IJMB, BECE, and Common Entrance.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={primaryWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#4b1d7a] rounded-lg hover:bg-[#351159] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Chat on WhatsApp
                  </a>
                  <a
                    href="#register"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#12101a] bg-white border border-[#d6cee3] rounded-lg hover:border-[#4b1d7a] hover:text-[#4b1d7a] transition-colors whitespace-nowrap"
                  >
                    Register Now
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-[#e9e6ef] bg-[#240b3e]">
                  <img
                    src={siteConfig.heroBannerUrl || BRAND_ASSETS.heroStudents}
                    alt="Nigerian students preparing for exams with laptops and textbooks"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Clean full-width 4-column summary strip directly below hero split */}
            <div className="mt-12 pt-8 border-t border-[#e9e6ef] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              <div>
                <p className="font-display text-2xl font-bold text-[#12101a] tabular-nums">10+</p>
                <p className="text-sm text-[#5a5468] mt-1">Major Nigerian examinations covered</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#12101a]">Daily CBT</p>
                <p className="text-sm text-[#5a5468] mt-1">Timed computer-based mock practice</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#12101a]">Online &amp; Physical</p>
                <p className="text-sm text-[#5a5468] mt-1">Live lessons plus recorded replays</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#4b1d7a] tabular-nums">
                  {formatDisplayPhone(siteConfig.whatsappPrimary)}
                </p>
                <p className="text-sm text-[#5a5468] mt-1">Direct student support line</p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. ABOUT ENH */}
        <section id="about" className="py-20 lg:py-24 bg-white">
          <div className="max-w-[1200px] mx-auto px-5 md:px-8 space-y-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
              <div className="lg:col-span-5">
                <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-[#e9e6ef] bg-[#f8f7fa]">
                  <img
                    src={siteConfig.aboutBannerUrl || BRAND_ASSETS.aboutTutoring}
                    alt="Exam Nest Hub tutor guiding students over mathematics notes"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
                <p className="text-sm font-semibold text-[#4b1d7a]">About Exam Nest Hub</p>
                <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#12101a] leading-tight">
                  Where smart students level up and build lasting exam confidence.
                </h2>
                <p className="text-base text-[#4d475c] leading-relaxed max-w-[65ch]">
                  Exam Nest Hub (ENH) is Nigeria’s dedicated examination preparation network built to help secondary school, UTME, and A’Level candidates pass decisively on their first attempt. Our subject tutors combine plain-language explanations, real past-question walkthroughs, and continuous performance checks across Use of English, Mathematics, Physics, Chemistry, Biology, Government, Literature, and more.
                </p>
                <p className="text-sm text-[#5a5468] leading-relaxed max-w-[65ch]">
                  Fast · Reliable · Secure · Affordable — we support learners in every Nigerian state online and through physical study classes, right from subject revision through admission screening.
                </p>
                <div className="pt-2">
                  <Link
                    to="/portal"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#4b1d7a] hover:text-[#351159] hover:underline underline-offset-4"
                  >
                    Explore the Student Study Portal
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Authentic flyers & past question preview gallery */}
            <div className="pt-10 border-t border-[#e9e6ef]">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#12101a]">
                    From Our Desk &amp; Study Archives
                  </h3>
                  <p className="text-sm text-[#5a5468] mt-1">
                    Click any bulletin or sample booklet to view full size.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    src: BRAND_ASSETS.flyerJamb2027,
                    title: '2027 JAMB Online Tutorial Lesson',
                    meta: 'Free live & recorded sessions · All JAMB subjects',
                  },
                  {
                    src: BRAND_ASSETS.flyerServices,
                    title: 'JAMB & Exam Support Desk',
                    meta: 'Result checkers · Direct Entry e-PIN · Guidance',
                  },
                  {
                    src: BRAND_ASSETS.sampleWaecPaper,
                    title: 'WAEC General Mathematics (Core) 2',
                    meta: 'Sample archive · Section A & B Essay Booklet',
                  },
                ].map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => setLightboxSrc({ src: item.src, alt: item.title })}
                    className="group text-left bg-[#f8f7fa] border border-[#e9e6ef] rounded-xl overflow-hidden hover:border-[#4b1d7a]/40 transition-colors"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-white">
                      <img
                        src={item.src}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      />
                    </div>
                    <div className="p-4">
                      <p className="text-sm font-semibold text-[#12101a]">{item.title}</p>
                      <p className="text-xs text-[#5a5468] mt-1">{item.meta}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. EXAMS WE COVER */}
        <section id="exams" className="py-20 lg:py-24 bg-[#f8f7fa] border-y border-[#e9e6ef]">
          <div className="max-w-[1200px] mx-auto px-5 md:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="max-w-xl">
                <p className="text-sm font-semibold text-[#4b1d7a] mb-2">Exams We Cover</p>
                <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#12101a]">
                  Complete preparation for every major exam in Nigeria.
                </h2>
              </div>

              {/* Interactive segmented filter control */}
              <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#e9e6ef] rounded-lg self-start">
                {EXAM_FILTERS.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setExamFilter(filter)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      examFilter === filter
                        ? 'bg-[#4b1d7a] text-white'
                        : 'text-[#5a5468] hover:text-[#12101a]'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredExams.map((exam) => (
                <article
                  key={exam.code}
                  className="bg-white border border-[#e9e6ef] rounded-xl p-6 flex flex-col justify-between hover:border-[#4b1d7a]/40 transition-colors"
                >
                  <div className="space-y-3">
                    <p className="text-xs font-medium text-[#5a5468]">{exam.category}</p>
                    <h3 className="font-display text-2xl font-bold text-[#12101a] tracking-tight">
                      {exam.code}
                    </h3>
                    <p className="text-xs font-medium text-[#4b1d7a]">{exam.fullName}</p>
                    <p className="text-sm text-[#4d475c] leading-relaxed">{exam.summary}</p>
                  </div>
                  <div className="pt-5 mt-5 border-t border-[#e9e6ef] text-xs text-[#5a5468] leading-relaxed">
                    {exam.highlights.join(' · ')}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. SERVICES FROM FLYER */}
        <section className="py-20 bg-white border-b border-[#e9e6ef]">
          <div className="max-w-[1200px] mx-auto px-5 md:px-8">
            <div className="max-w-2xl mb-10">
              <p className="text-sm font-semibold text-[#4b1d7a] mb-2">Student Support Desk</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#12101a]">
                JAMB and examination services handled remotely.
              </h2>
              <p className="text-sm text-[#5a5468] mt-2 leading-relaxed">
                Get timely academic and portal assistance without queuing at crowded cyber cafes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="border border-[#e9e6ef] rounded-xl p-7 bg-[#f8f7fa]">
                <h3 className="font-display text-xl font-bold text-[#12101a] mb-5">
                  01. JAMB Services
                </h3>
                <ul className="divide-y divide-[#e9e6ef]">
                  {JAMB_SERVICES.map((service) => (
                    <li key={service} className="py-3 text-sm text-[#353042] flex items-center gap-3">
                      <Check className="w-4 h-4 text-[#4b1d7a] shrink-0" />
                      <span>{service}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border border-[#e9e6ef] rounded-xl p-7 bg-[#f8f7fa]">
                <h3 className="font-display text-xl font-bold text-[#12101a] mb-5">
                  02. Exam Services &amp; Certificates
                </h3>
                <ul className="divide-y divide-[#e9e6ef]">
                  {EXAM_SERVICES.map((service) => (
                    <li key={service} className="py-3 text-sm text-[#353042] flex items-center gap-3">
                      <Check className="w-4 h-4 text-[#4b1d7a] shrink-0" />
                      <span>{service}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 5. WHY CHOOSE ENH & HOW IT WORKS */}
        <section className="py-20 lg:py-24 bg-white">
          <div className="max-w-[1200px] mx-auto px-5 md:px-8 space-y-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <div className="lg:col-span-4 space-y-3">
                <p className="text-sm font-semibold text-[#4b1d7a]">Why Choose ENH</p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#12101a]">
                  Built around what actually raises exam scores.
                </h2>
                <p className="text-sm text-[#5a5468] leading-relaxed">
                  Every resource is designed for Nigerian exam syllabuses and marked strictly to standard.
                </p>
              </div>
              <div className="lg:col-span-8 divide-y divide-[#e9e6ef] border-t border-b border-[#e9e6ef]">
                {WHY_CHOOSE_ENH.map((item) => (
                  <div key={item.num} className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline">
                    <span className="sm:col-span-1 font-mono text-xs font-medium text-[#4b1d7a] tabular-nums">
                      {item.num}
                    </span>
                    <h3 className="sm:col-span-4 font-display text-lg font-semibold text-[#12101a]">
                      {item.title}
                    </h3>
                    <p className="sm:col-span-7 text-sm text-[#4d475c] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="max-w-xl mb-10">
                <p className="text-sm font-semibold text-[#4b1d7a] mb-2">How It Works</p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#12101a]">
                  Four clear steps from registration to results day.
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {HOW_IT_WORKS.map((item) => (
                  <div key={item.step} className="border-t-2 border-[#4b1d7a] pt-5 space-y-2">
                    <p className="font-mono text-xs font-semibold text-[#4b1d7a] tabular-nums">
                      Step {item.step}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#12101a]">{item.title}</h3>
                    <p className="text-sm text-[#4d475c] leading-relaxed">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6. TESTIMONIES */}
        <section id="testimonies" className="py-20 lg:py-24 bg-[#f8f7fa] border-y border-[#e9e6ef]">
          <div className="max-w-[1200px] mx-auto px-5 md:px-8">
            <div className="max-w-xl mb-12">
              <p className="text-sm font-semibold text-[#4b1d7a] mb-2">Student Testimonies</p>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#12101a]">
                Real results from students across Nigeria.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonies.slice(0, 8).map((item) => (
                <figure
                  key={item.id}
                  className="bg-white border border-[#e9e6ef] rounded-xl p-7 flex flex-col justify-between gap-6"
                >
                  <blockquote className="text-base text-[#231f2e] leading-relaxed">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="flex items-center gap-3.5 pt-4 border-t border-[#e9e6ef]">
                    {item.photoURL ? (
                      <img
                        src={item.photoURL}
                        alt={item.studentName}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full object-cover border border-[#e3d7f0] shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-[#f5f1fa] border border-[#e3d7f0] text-[#4b1d7a] font-display font-bold text-sm flex items-center justify-center shrink-0">
                        {item.studentName
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-[#12101a]">{item.studentName}</p>
                      <p className="text-xs text-[#5a5468]">
                        <span className="font-medium text-[#4b1d7a]">{item.examType}</span>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span className="tabular-nums">{item.examResult}</span>
                      </p>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* 7. PRICING */}
        <section id="pricing" className="py-20 lg:py-24 bg-white">
          <div className="max-w-[1200px] mx-auto px-5 md:px-8">
            <div className="max-w-xl mb-12">
              <p className="text-sm font-semibold text-[#4b1d7a] mb-2">Pricing Packages</p>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#12101a]">
                Clear, affordable plans for every candidate.
              </h2>
              <p className="text-sm text-[#5a5468] mt-2 leading-relaxed">
                Select a package below to pre-fill your registration. Fees are manageable by ENH administrators anytime.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {pricing.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`rounded-xl p-7 flex flex-col justify-between border ${
                    pkg.highlighted
                      ? 'bg-[#240b3e] text-white border-[#240b3e]'
                      : 'bg-white text-[#12101a] border-[#e9e6ef]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="font-display text-xl font-bold">{pkg.name}</h3>
                      {pkg.highlighted && (
                        <span className="text-xs font-medium text-[#e3d7f0]">Most Popular</span>
                      )}
                    </div>
                    <p
                      className={`text-sm leading-relaxed mb-6 ${
                        pkg.highlighted ? 'text-white/75' : 'text-[#5a5468]'
                      }`}
                    >
                      {pkg.tagline}
                    </p>
                    <p className="font-display text-4xl font-bold tabular-nums mb-6">
                      {formatNaira(pkg.price, pkg.currency)}
                    </p>
                    <ul
                      className={`space-y-3 pt-5 border-t ${
                        pkg.highlighted ? 'border-white/15' : 'border-[#e9e6ef]'
                      }`}
                    >
                      {pkg.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-sm leading-snug">
                          <Check
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              pkg.highlighted ? 'text-[#d8c2f3]' : 'text-[#4b1d7a]'
                            }`}
                          />
                          <span className={pkg.highlighted ? 'text-white/90' : 'text-[#353042]'}>
                            {feat}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectPackage(pkg.name)}
                    className={`mt-8 w-full py-3 px-4 rounded-lg text-sm font-semibold transition-colors ${
                      pkg.highlighted
                        ? 'bg-white text-[#240b3e] hover:bg-[#f5f1fa]'
                        : 'bg-[#4b1d7a] text-white hover:bg-[#351159]'
                    }`}
                  >
                    Choose {pkg.name}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. REGISTRATION FORM + 9. CONTACT SECTION */}
        <section id="register" className="py-20 lg:py-24 bg-[#f8f7fa] border-t border-[#e9e6ef]">
          <div className="max-w-[1200px] mx-auto px-5 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Registration Form */}
            <div className="lg:col-span-7 bg-white border border-[#e9e6ef] rounded-xl p-7 md:p-9">
              <p className="text-sm font-semibold text-[#4b1d7a] mb-1.5">Student Registration</p>
              <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[#12101a] mb-2">
                Register for your next exam.
              </h2>
              <p className="text-sm text-[#5a5468] mb-7">
                Submit your details and an ENH advisor will reach out on WhatsApp or phone with your study plan.
              </p>

              {submitSuccess && (
                <div className="mb-6 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Registration received successfully!
                  </div>
                  <p className="text-xs leading-relaxed text-emerald-800">
                    Our team has your details securely saved. Want an instant reply? Message us on WhatsApp below.
                  </p>
                  <a
                    href={primaryWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-900 underline underline-offset-4"
                  >
                    Open WhatsApp Chat
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {submitError && (
                <div className="mb-6 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-name" className="block text-xs font-semibold text-[#12101a] mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      required
                      maxLength={120}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Chinedu Okeke"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#d9d3e3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4b1d7a]/20 focus:border-[#4b1d7a]"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#12101a] mb-1.5">
                      Phone / WhatsApp Number
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      required
                      maxLength={25}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0802 100 2780"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#d9d3e3] rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#4b1d7a]/20 focus:border-[#4b1d7a]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-exam" className="block text-xs font-semibold text-[#12101a] mb-1.5">
                      Exam Type
                    </label>
                    <select
                      id="reg-exam"
                      value={examType}
                      onChange={(e) => setExamType(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#d9d3e3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4b1d7a]/20 focus:border-[#4b1d7a]"
                    >
                      {EXAM_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="reg-state" className="block text-xs font-semibold text-[#12101a] mb-1.5">
                      State
                    </label>
                    <select
                      id="reg-state"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#d9d3e3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4b1d7a]/20 focus:border-[#4b1d7a]"
                    >
                      {NIGERIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-package" className="block text-xs font-semibold text-[#12101a] mb-1.5">
                    Selected Package (Optional)
                  </label>
                  <select
                    id="reg-package"
                    value={packageChoice}
                    onChange={(e) => setPackageChoice(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#d9d3e3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4b1d7a]/20 focus:border-[#4b1d7a]"
                  >
                    <option value="">Not sure yet — advise me</option>
                    {pricing.map((pkg) => (
                      <option key={pkg.id} value={pkg.name}>
                        {pkg.name} ({formatNaira(pkg.price, pkg.currency)})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-7 py-3 text-sm font-semibold text-white bg-[#4b1d7a] rounded-lg hover:bg-[#351159] transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Registration'}
                </button>
              </form>
            </div>

            {/* Contact Info Column */}
            <div id="contact" className="lg:col-span-5 space-y-6 lg:pt-4">
              <div>
                <p className="text-sm font-semibold text-[#4b1d7a] mb-1.5">Contact ENH</p>
                <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[#12101a]">
                  Speak with our team today.
                </h2>
                <p className="text-sm text-[#5a5468] mt-2 leading-relaxed">
                  Reach out directly for class schedules, exam registration guidance, or past question packs.
                </p>
              </div>

              <div className="divide-y divide-[#e9e6ef] border-t border-b border-[#e9e6ef]">
                <div className="py-4 flex items-start gap-3.5">
                  <Phone className="w-4 h-4 text-[#4b1d7a] shrink-0 mt-1" />
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#5a5468]">Phone &amp; WhatsApp Lines</p>
                    <p className="text-sm font-semibold text-[#12101a] tabular-nums">
                      <a href={`tel:+234${siteConfig.whatsappPrimary.replace(/^0/, '')}`} className="hover:text-[#4b1d7a]">
                        {formatDisplayPhone(siteConfig.whatsappPrimary)}
                      </a>
                      <span className="font-normal text-[#5a5468] ml-2">(Main Desk)</span>
                    </p>
                    {siteConfig.whatsappSecondary && (
                      <p className="text-sm font-semibold text-[#12101a] tabular-nums">
                        <a href={`tel:+234${siteConfig.whatsappSecondary.replace(/^0/, '')}`} className="hover:text-[#4b1d7a]">
                          {formatDisplayPhone(siteConfig.whatsappSecondary)}
                        </a>
                        <span className="font-normal text-[#5a5468] ml-2">(JAMB Tutorials)</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="py-4 flex items-start gap-3.5">
                  <Mail className="w-4 h-4 text-[#4b1d7a] shrink-0 mt-1" />
                  <div>
                    <p className="text-xs font-medium text-[#5a5468]">Email</p>
                    <a
                      href={`mailto:${siteConfig.email}`}
                      className="text-sm font-semibold text-[#12101a] hover:text-[#4b1d7a]"
                    >
                      {siteConfig.email}
                    </a>
                  </div>
                </div>

                <div className="py-4 flex items-start gap-3.5">
                  <MapPin className="w-4 h-4 text-[#4b1d7a] shrink-0 mt-1" />
                  <div>
                    <p className="text-xs font-medium text-[#5a5468]">Coverage &amp; Location</p>
                    <p className="text-sm font-medium text-[#12101a]">{siteConfig.location}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <a
                  href={primaryWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#4b1d7a] rounded-lg hover:bg-[#351159] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Main Desk
                </a>
                {secondaryWaUrl && (
                  <a
                    href={secondaryWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#4b1d7a] bg-white border border-[#e3d7f0] rounded-lg hover:bg-[#f5f1fa] transition-colors"
                  >
                    JAMB Tutorial Line
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 10. SEPARATE SUBSIDIARIES DIRECTORY (distinct from ENH academic content) */}
        <section className="py-16 bg-white border-t border-[#e9e6ef]">
          <div className="max-w-[1200px] mx-auto px-5 md:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-medium text-[#5a5468] mb-1">Independent Sister Ventures</p>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#12101a]">
                  Explore Our Separate Subsidiary Brands
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Link
                to="/nessora-scents"
                className="group grid grid-cols-12 rounded-xl overflow-hidden border border-[#e6dfd5] bg-[#171310] text-[#f6f2ec] hover:border-[#b08d57] transition-colors"
              >
                <div className="col-span-7 p-6 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-[#cbb082] mb-2">Fragrance House · Coming Soon</p>
                    <h3 className="font-display text-2xl font-bold tracking-tight">NESSORA SCENTS</h3>
                    <p className="text-sm text-[#d9d0c3] mt-2 leading-relaxed">
                      Curated fine perfumes and signature scents crafted for lasting impression.
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#e6c993] group-hover:underline">
                    Visit Nessora Scents
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="col-span-5 min-h-[180px] overflow-hidden">
                  <img
                    src={BRAND_ASSETS.nessoraHero}
                    alt="Nessora Scents smoked glass perfume bottle"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </Link>

              <Link
                to="/nessa-stire"
                className="group grid grid-cols-12 rounded-xl overflow-hidden border border-[#e3ddd1] bg-[#faf8f5] text-[#1c1b19] hover:border-[#9a7b4f] transition-colors"
              >
                <div className="col-span-7 p-6 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-[#9a7b4f] mb-2">Fine Jewelry · Coming Soon</p>
                    <h3 className="font-display text-2xl font-bold tracking-tight">NESSA STIRE</h3>
                    <p className="text-sm text-[#565149] mt-2 leading-relaxed">
                      Timeless necklaces, sculptural earrings, and curated accessories.
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#7b5f36] group-hover:underline">
                    Visit Nessa Stire
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="col-span-5 min-h-[180px] overflow-hidden">
                  <img
                    src={BRAND_ASSETS.nessaHero}
                    alt="Nessa Stire layered gold necklace and hoop earrings"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter config={siteConfig} />

      {/* Lightbox for uploaded flyers & sample paper */}
      {lightboxSrc && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxSrc(null)}
          className="fixed inset-0 z-50 bg-[#12101a]/85 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-white rounded-xl overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setLightboxSrc(null)}
              aria-label="Close preview"
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-[#12101a]/80 text-white hover:bg-[#12101a]"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={lightboxSrc.src}
              alt={lightboxSrc.alt}
              className="w-full max-h-[82vh] object-contain bg-[#f8f7fa]"
            />
            <div className="px-5 py-3 border-t border-[#e9e6ef] text-sm font-medium text-[#12101a]">
              {lightboxSrc.alt}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
