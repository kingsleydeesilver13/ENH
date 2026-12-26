import type { Timestamp } from 'firebase/firestore';

export type AdminRole = 'primary' | 'secondary';

export interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: AdminRole;
  slot: 1 | 2 | 3 | 4 | 5;
  addedBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AdminSlot {
  id: string; // '1' | '2' | '3' | '4' | '5'
  slot: 1 | 2 | 3 | 4 | 5;
  role: AdminRole;
  assignedEmail: string;
  assignedUid?: string;
  displayName?: string;
  status: 'invited' | 'active';
  updatedBy: string;
  updatedAt?: Timestamp;
}

export type RegistrationStatus = 'pending' | 'contacted' | 'enrolled' | 'archived';

export interface Registration {
  id: string;
  fullName: string;
  phone: string;
  examType: string;
  state: string;
  packageChoice?: string;
  status: RegistrationStatus;
  notes?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type EnrollmentStatus = 'active' | 'graduated' | 'paused';

export interface Student {
  id: string;
  fullName: string;
  email?: string;
  phone: string;
  examType: string;
  state: string;
  packageName?: string;
  enrollmentStatus: EnrollmentStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type MaterialCategory = 'Past Questions' | 'Study Notes' | 'CBT Practice' | 'Syllabus Guide';

export interface ExamMaterial {
  id: string;
  title: string;
  examType: string;
  subject: string;
  category: MaterialCategory;
  year?: string;
  description: string;
  fileUrl?: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Testimony {
  id: string;
  studentName: string;
  examResult: string;
  examType: string;
  quote: string;
  photoURL?: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PricingPackage {
  id: string;
  name: string;
  tagline: string;
  price: number;
  currency: string;
  features: string[];
  highlighted: boolean;
  sortOrder: number;
  updatedBy?: string;
  updatedAt?: Timestamp;
}

export interface SiteConfig {
  heroHeadline: string;
  heroSubtext: string;
  heroBannerUrl?: string;
  aboutBannerUrl?: string;
  whatsappPrimary: string;
  whatsappSecondary?: string;
  email: string;
  location: string;
  updatedBy?: string;
  updatedAt?: Timestamp;
}

export interface SubsidiaryWaitlistEntry {
  id: string;
  brand: 'nessora-scents' | 'nessa-stire';
  name: string;
  contact: string;
  note?: string;
  createdAt?: Timestamp;
}
