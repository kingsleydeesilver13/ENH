import type { ExamMaterial, PricingPackage, SiteConfig, Testimony } from './types';

export const BOOTSTRAPPED_PRIMARY_EMAIL = 'kingsleydeesilver@gmail.com';

// Authentic user-uploaded assets saved under /public/assets/aistudio/
export const BRAND_ASSETS = {
  logo: '/assets/aistudio/WhatsApp_Image_2026-12-26_at_00.43.18_2240fe27.jpeg',
  flyerServices: '/assets/aistudio/705893621_122101676229321036_3150392261357992607_n_95bbb751.jpg',
  flyerJamb2027: '/assets/aistudio/e76bafd5-374b-43ce-85f9-e72e0ebdc4e5_6eb090ad.jfif',
  sampleWaecPaper: '/assets/aistudio/712289456_122103129747321036_2652684130730466465_n_19248ae0.jpg',
  // High-resolution generated photography
  heroStudents: '/src/assets/images/hero_enh_students_1798243851457.jpg',
  aboutTutoring: '/src/assets/images/about_enh_tutoring_1798243852926.jpg',
  nessoraHero: '/src/assets/images/nessora_scents_hero_1798243853000.jpg',
  nessaHero: '/src/assets/images/nessa_stire_hero_1798243853489.jpg',
} as const;

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  heroHeadline: 'Pass With Confidence',
  heroSubtext: '109% Top Notch Assistance For All Examinations In Nigeria',
  heroBannerUrl: BRAND_ASSETS.heroStudents,
  aboutBannerUrl: BRAND_ASSETS.aboutTutoring,
  whatsappPrimary: '08021002780',
  whatsappSecondary: '07071204827',
  email: 'info@examnesthub.ng',
  location: 'Nationwide Online & Physical Study Centers, Nigeria',
};

export function formatWhatsAppUrl(rawPhone: string, message?: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  const intl = digits.startsWith('0') ? `234${digits.slice(1)}` : digits.startsWith('234') ? digits : `234${digits}`;
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${intl}${query}`;
}

export function formatDisplayPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('0')) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  return rawPhone;
}

export function formatNaira(amount: number, currency = 'NGN'): string {
  if (currency === 'NGN') {
    return `₦${Number(amount || 0).toLocaleString('en-NG')}`;
  }
  return `${currency} ${Number(amount || 0).toLocaleString()}`;
}

export type ExamCategoryFilter = 'All Exams' | "O'Level" | 'UTME & Direct Entry' | 'Junior & Basic';

export interface ExamItem {
  code: string;
  fullName: string;
  category: Exclude<ExamCategoryFilter, 'All Exams'>;
  summary: string;
  highlights: string[];
}

export const EXAMS_COVERED: ExamItem[] = [
  {
    code: 'WAEC',
    fullName: 'West African Senior School Certificate',
    category: "O'Level",
    summary: 'Complete preparation for May/June school candidates across Science, Art, and Commercial subjects.',
    highlights: ['Live Tutoring', 'Past Questions', 'CBT Practice', 'Study Materials'],
  },
  {
    code: 'GCE',
    fullName: 'General Certificate Examination (Private)',
    category: "O'Level",
    summary: 'Targeted revision and intensive coaching for WAEC and NECO private candidates.',
    highlights: ['Live Tutoring', 'Past Questions', 'CBT Practice', 'Study Materials'],
  },
  {
    code: 'NECO',
    fullName: 'National Examinations Council',
    category: "O'Level",
    summary: 'Structured lessons, solved theory booklets, and practical guidance for SSCE candidates.',
    highlights: ['Live Tutoring', 'Past Questions', 'CBT Practice', 'Study Materials'],
  },
  {
    code: 'NABTEB',
    fullName: 'National Business & Technical Examinations',
    category: "O'Level",
    summary: 'Technical, business, and core O’Level coaching backed by past exam analysis.',
    highlights: ['Live Tutoring', 'Past Questions', 'CBT Practice', 'Study Materials'],
  },
  {
    code: 'JAMB',
    fullName: 'Joint Admissions & Matriculation Board',
    category: 'UTME & Direct Entry',
    summary: 'High-yield UTME lessons covering Use of English, Mathematics, Sciences, and Humanities.',
    highlights: ['Live Tutoring', 'Past Questions', 'CBT Practice', 'Study Materials'],
  },
  {
    code: 'POST-UTME',
    fullName: 'University & Polytechnic Screening Exams',
    category: 'UTME & Direct Entry',
    summary: 'Institution-specific mock exams and speed drills designed to secure your admission score.',
    highlights: ['Live Tutoring', 'Past Questions', 'CBT Practice', 'Study Materials'],
  },
  {
    code: 'JUPEB',
    fullName: 'Joint Universities Preliminary Examinations',
    category: 'UTME & Direct Entry',
    summary: 'Advanced A’Level subject mastery for direct 200-level admission into partner universities.',
    highlights: ['Live Tutoring', 'Past Questions', 'CBT Practice', 'Study Materials'],
  },
  {
    code: 'IJMB',
    fullName: 'Interim Joint Matriculation Board',
    category: 'UTME & Direct Entry',
    summary: 'Comprehensive A’Level coursework, continuous tests, and solved question archives.',
    highlights: ['Live Tutoring', 'Past Questions', 'CBT Practice', 'Study Materials'],
  },
  {
    code: 'BECE',
    fullName: 'Basic Education Certificate Examination',
    category: 'Junior & Basic',
    summary: 'Strong academic foundations for JSS3 students preparing for Junior WAEC.',
    highlights: ['Live Tutoring', 'Past Questions', 'CBT Practice', 'Study Materials'],
  },
  {
    code: 'Common Entrance',
    fullName: 'National Common Entrance Examination',
    category: 'Junior & Basic',
    summary: 'Engaging quantitative, verbal, and general paper coaching for Federal Unity College entry.',
    highlights: ['Live Tutoring', 'Past Questions', 'CBT Practice', 'Study Materials'],
  },
];

export const JAMB_SERVICES = [
  'Sales of JAMB Direct Entry e-PIN',
  'JAMB original result printing',
  'JAMB admission letter printing',
  'JAMB profile code retrieval',
  'JAMB registration number retrieval',
  'JAMB O’Level upload screenshot',
  'Change of course guidance',
];

export const EXAM_SERVICES = [
  'WAEC, NECO, GCE, BECE & NABTEB guidance',
  'JUPEB & IJMB academic preparation',
  'WAEC scratch card & result checker',
  'NECO scratch card & result checker',
  'GCE scratch card & result checker',
  'WAEC original certificate assistance',
  'NECO original certificate assistance',
];

export const WHY_CHOOSE_ENH = [
  {
    num: '01',
    title: 'Experienced Subject Tutors',
    description: 'Dedicated Nigerian educators who break down tough topics in Mathematics, English, Sciences, and Arts step by step.',
  },
  {
    num: '02',
    title: 'Daily CBT Practice',
    description: 'Timed computer-based mock drills with instant score breakdowns so exam day feels familiar and calm.',
  },
  {
    num: '03',
    title: 'Solved Past Questions',
    description: 'Verified past question archives with clear worked solutions across multiple examination boards.',
  },
  {
    num: '04',
    title: 'Online & Physical Classes',
    description: 'Join live and recorded classes from anywhere in Nigeria or attend structured in-person revision sessions.',
  },
  {
    num: '05',
    title: 'Affordable, Transparent Fees',
    description: 'Student-friendly packages with clear deliverables and direct tutor access — no hidden surprises.',
  },
];

export const HOW_IT_WORKS = [
  { step: '1', title: 'Contact Us', description: 'Message us directly on WhatsApp or submit the registration form in under a minute.' },
  { step: '2', title: 'Pick Your Exam', description: 'Select WAEC, NECO, JAMB, GCE, Post-UTME, JUPEB, IJMB, or a combined package.' },
  { step: '3', title: 'Get Your Study Plan', description: 'Receive your class timetable, solved past question packs, and student portal login.' },
  { step: '4', title: 'Prepare and Pass', description: 'Attend live sessions, complete daily CBT drills, and walk into your exam ready.' },
];

export const DEFAULT_TESTIMONIES: Testimony[] = [
  {
    id: 'default-1',
    studentName: 'Chidinma Okafor',
    examType: 'JAMB',
    examResult: 'Scored 318 / 400 in UTME',
    quote: 'The daily CBT drills and Chemistry explanations completely removed my exam tension. I improved by over 70 marks from my first mock.',
    createdBy: 'system',
  },
  {
    id: 'default-2',
    studentName: 'Ibrahim Musa',
    examType: 'WAEC',
    examResult: '7 Distinctions (A1–B2)',
    quote: 'Having solved Mathematics and Physics past questions alongside live tutor walkthroughs helped me clear my papers in one sitting.',
    createdBy: 'system',
  },
  {
    id: 'default-3',
    studentName: 'Adebayo Oluwaseun',
    examType: 'POST-UTME',
    examResult: 'Admitted — Computer Science, UNILAG',
    quote: 'Exam Nest Hub gave me a realistic weekly plan and focused revision sheets. I finished the screening exam with ten minutes to spare.',
    createdBy: 'system',
  },
  {
    id: 'default-4',
    studentName: 'Grace Etim',
    examType: 'JUPEB',
    examResult: '14 Points (200-Level Direct Entry)',
    quote: 'From Biology notes to prompt WhatsApp check-ins when I got stuck on a topic, the tutors genuinely cared about my progress.',
    createdBy: 'system',
  },
];

export const DEFAULT_PRICING: PricingPackage[] = [
  {
    id: 'single-exam',
    name: 'Single Exam',
    tagline: 'Focused preparation for one examination sitting.',
    price: 15000,
    currency: 'NGN',
    features: [
      'Full subject coverage for 1 exam',
      'Solved past questions archive',
      'Weekly CBT practice tests',
      'Student portal study notes',
      'WhatsApp tutor Q&A support',
    ],
    highlighted: false,
    sortOrder: 1,
  },
  {
    id: 'double-exam',
    name: 'Double Exam',
    tagline: 'Ideal for students combining WAEC/NECO with JAMB.',
    price: 25000,
    currency: 'NGN',
    features: [
      'Full preparation for any 2 exams',
      'Daily timed CBT mock drills',
      'Live & recorded revision classes',
      'Performance tracking & feedback',
      'Priority WhatsApp desk support',
    ],
    highlighted: true,
    sortOrder: 2,
  },
  {
    id: 'full-package',
    name: 'Full Package',
    tagline: 'End-to-end academic guidance through admission.',
    price: 45000,
    currency: 'NGN',
    features: [
      'O’Level + UTME + Post-UTME bundle',
      'Personalised study roadmap',
      'All solved archives & syllabus guides',
      'Result checker & JAMB portal guidance',
      'One-on-one mentor check-ins',
    ],
    highlighted: false,
    sortOrder: 3,
  },
];

export const DEFAULT_MATERIALS: Omit<ExamMaterial, 'createdBy'>[] = [
  {
    id: 'waec-2026-core-math',
    title: 'WASSCE General Mathematics (Core) 2 — Essay Booklet',
    examType: 'WAEC',
    subject: 'Mathematics',
    category: 'Past Questions',
    year: '2026',
    description: 'Reference booklet covering Section A compulsory questions and Section B essay problems with structured solving tips.',
    fileUrl: BRAND_ASSETS.sampleWaecPaper,
  },
  {
    id: 'jamb-2027-english-drill',
    title: 'JAMB Use of English — Comprehension & Lexis Practice Pack',
    examType: 'JAMB',
    subject: 'Use of English',
    category: 'CBT Practice',
    year: '2027',
    description: 'Timed passage exercises, oral English vowel contrast drills, and high-frequency synonyms for UTME candidates.',
    fileUrl: BRAND_ASSETS.flyerJamb2027,
  },
  {
    id: 'neco-chemistry-notes',
    title: 'NECO & WAEC Organic Chemistry Summary Notes',
    examType: 'NECO',
    subject: 'Chemistry',
    category: 'Study Notes',
    year: '2026',
    description: 'Concise homologous series tables, functional group tests, and balancing equations cheat sheets.',
    fileUrl: '',
  },
  {
    id: 'post-utme-syllabus-guide',
    title: 'Post-UTME Quantitative & General Paper Strategy Guide',
    examType: 'POST-UTME',
    subject: 'General Paper',
    category: 'Syllabus Guide',
    year: '2026',
    description: 'Speed-solving shortcuts and time-allocation plan for university screening examinations across Nigeria.',
    fileUrl: '',
  },
];

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT - Abuja', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto',
  'Taraba', 'Yobe', 'Zamfara',
];

export const EXAM_OPTIONS = [
  'WAEC', 'GCE', 'NECO', 'NABTEB', 'JAMB', 'POST-UTME', 'JUPEB', 'IJMB', 'BECE', 'Common Entrance', 'Other',
];
