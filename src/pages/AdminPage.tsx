import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  BookOpen,
  MessageSquareQuote,
  Tag,
  Image as ImageIcon,
  ShieldCheck,
  UserCircle,
  Sparkles,
  LogOut,
  Lock,
  Trash2,
  Download,
  UserPlus,
  Menu,
  X,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  BRAND_ASSETS,
  DEFAULT_MATERIALS,
  DEFAULT_PRICING,
  DEFAULT_SITE_CONFIG,
  DEFAULT_TESTIMONIES,
  EXAM_OPTIONS,
  NIGERIAN_STATES,
} from '../lib/constants';
import { clampStr } from '../lib/validation';
import type {
  AdminSlot,
  AdminUser,
  EnrollmentStatus,
  ExamMaterial,
  PricingPackage,
  Registration,
  RegistrationStatus,
  SiteConfig,
  Student,
  SubsidiaryWaitlistEntry,
  Testimony,
} from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { ImageUploader } from '../components/ImageUploader';
import { AdminTeamPanel } from '../components/admin/AdminTeamPanel';
import {
  MaterialsPanel,
  PricingPanel,
  SiteSettingsPanel,
  TestimoniesPanel,
  updateAdminAvatarProfile,
} from '../components/admin/AdminContentPanels';

type AdminTab =
  | 'overview'
  | 'registrations'
  | 'students'
  | 'materials'
  | 'testimonies'
  | 'pricing'
  | 'site'
  | 'admins'
  | 'waitlist'
  | 'profile';

const NAV_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'registrations', label: 'Registrations', icon: ClipboardList },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'materials', label: 'Exam Materials', icon: BookOpen },
  { id: 'testimonies', label: 'Testimonies', icon: MessageSquareQuote },
  { id: 'pricing', label: 'Pricing', icon: Tag },
  { id: 'site', label: 'Banners & Contact', icon: ImageIcon },
  { id: 'admins', label: 'Admin Team (5 Max)', icon: ShieldCheck },
  { id: 'waitlist', label: 'Subsidiary Waitlist', icon: Sparkles },
  { id: 'profile', label: 'My Profile', icon: UserCircle },
];

export function AdminPage() {
  const { user, authReady, adminProfile, adminLoading, isAdmin, isPrimaryAdmin, openAuthModal, signOut, refreshAdminProfile } =
    useAuth();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedDone, setSeedDone] = useState('');

  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [materials, setMaterials] = useState<ExamMaterial[]>([]);
  const [testimonies, setTestimonies] = useState<Testimony[]>([]);
  const [pricing, setPricing] = useState<PricingPackage[]>(DEFAULT_PRICING);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [slots, setSlots] = useState<AdminSlot[]>([]);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [waitlist, setWaitlist] = useState<SubsidiaryWaitlistEntry[]>([]);

  // Registration filter
  const [regFilter, setRegFilter] = useState<'all' | RegistrationStatus>('all');
  const [regSearch, setRegSearch] = useState('');

  // Add Student form
  const [stName, setStName] = useState('');
  const [stPhone, setStPhone] = useState('');
  const [stEmail, setStEmail] = useState('');
  const [stExam, setStExam] = useState('JAMB');
  const [stState, setStState] = useState('Lagos');
  const [stPackage, setStPackage] = useState('Double Exam');

  // My Profile state
  const [myName, setMyName] = useState('');
  const [myPhoto, setMyPhoto] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (adminProfile) {
      setMyName(adminProfile.displayName || '');
      setMyPhoto(adminProfile.photoURL || '');
    }
  }, [adminProfile]);

  const loadAll = useCallback(async () => {
    if (!isAdmin || !user) return;
    setLoadingData(true);
    try {
      const [regSnap, stuSnap, matSnap, testSnap, priceSnap, cfgSnap, slotSnap, adminSnap, wlSnap] =
        await Promise.all([
          getDocs(query(collection(db, 'registrations'), orderBy('createdAt', 'desc'), limit(100))).catch(() => null),
          getDocs(query(collection(db, 'students'), limit(100))).catch(() => null),
          getDocs(query(collection(db, 'materials'), limit(100))).catch(() => null),
          getDocs(query(collection(db, 'testimonies'), limit(50))).catch(() => null),
          getDocs(query(collection(db, 'pricing'), orderBy('sortOrder', 'asc'), limit(10))).catch(() => null),
          getDoc(doc(db, 'siteConfig', 'main')).catch(() => null),
          getDocs(query(collection(db, 'adminSlots'), limit(10))).catch(() => null),
          getDocs(query(collection(db, 'admins'), limit(10))).catch(() => null),
          getDocs(query(collection(db, 'subsidiaryWaitlist'), limit(100))).catch(() => null),
        ]);

      if (regSnap) setRegistrations(regSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Registration, 'id'>) })));
      if (stuSnap) setStudents(stuSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Student, 'id'>) })));
      if (matSnap) setMaterials(matSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ExamMaterial, 'id'>) })));
      if (testSnap) setTestimonies(testSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Testimony, 'id'>) })));
      if (priceSnap && !priceSnap.empty) {
        setPricing(priceSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PricingPackage, 'id'>) })));
      }
      if (cfgSnap && cfgSnap.exists()) {
        setSiteConfig({ ...DEFAULT_SITE_CONFIG, ...(cfgSnap.data() as Partial<SiteConfig>) });
      }
      if (slotSnap) setSlots(slotSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminSlot, 'id'>) })));
      if (adminSnap) setAdmins(adminSnap.docs.map((d) => ({ ...(d.data() as AdminUser), uid: d.id })));
      if (wlSnap) setWaitlist(wlSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SubsidiaryWaitlistEntry, 'id'>) })));
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin, user]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAll();
    }
  }, [authReady, isAdmin, loadAll]);

  // One-click explicit user-triggered seed of default site data (<= 10 docs)
  const handleSeedDefaults = async () => {
    if (!user) return;
    setSeeding(true);
    setSeedDone('');
    try {
      await setDoc(doc(db, 'siteConfig', 'main'), {
        ...DEFAULT_SITE_CONFIG,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      for (const pkg of DEFAULT_PRICING) {
        await setDoc(doc(db, 'pricing', pkg.id), {
          name: pkg.name,
          tagline: pkg.tagline,
          price: pkg.price,
          currency: pkg.currency,
          features: pkg.features,
          highlighted: pkg.highlighted,
          sortOrder: pkg.sortOrder,
          updatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });
      }
      if (testimonies.length === 0) {
        for (const t of DEFAULT_TESTIMONIES.slice(0, 4)) {
          await setDoc(doc(db, 'testimonies', t.id), {
            studentName: t.studentName,
            examType: t.examType,
            examResult: t.examResult,
            quote: t.quote,
            createdBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      if (materials.length === 0) {
        for (const m of DEFAULT_MATERIALS.slice(0, 4)) {
          await setDoc(doc(db, 'materials', m.id), {
            title: m.title,
            examType: m.examType,
            subject: m.subject,
            category: m.category,
            year: m.year || '2026',
            description: m.description,
            fileUrl: m.fileUrl || '',
            createdBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      setSeedDone('Default site settings, 3 pricing tiers, 4 testimonies, and 4 study materials loaded into Firestore.');
      await loadAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'seed-defaults');
    } finally {
      setSeeding(false);
    }
  };

  const handleRegStatus = async (id: string, status: RegistrationStatus) => {
    try {
      await updateDoc(doc(db, 'registrations', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setRegistrations((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `registrations/${id}`);
    }
  };

  const handleConvertToStudent = async (reg: Registration) => {
    try {
      await addDoc(collection(db, 'students'), {
        fullName: clampStr(reg.fullName, 120),
        phone: clampStr(reg.phone, 25),
        examType: clampStr(reg.examType, 60),
        state: clampStr(reg.state, 60),
        packageName: clampStr(reg.packageChoice || 'Single Exam', 80),
        enrollmentStatus: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'registrations', reg.id), {
        status: 'enrolled',
        updatedAt: serverTimestamp(),
      });
      await loadAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'students');
    }
  };

  const handleDeleteReg = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'registrations', id));
      setRegistrations((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `registrations/${id}`);
    }
  };

  const handleExportCsv = () => {
    const header = ['Name', 'Phone', 'Exam', 'State', 'Package', 'Status'];
    const rows = registrations.map((r) =>
      [r.fullName, r.phone, r.examType, r.state, r.packageChoice || '', r.status]
        .map((c) => `"${String(c).replace(/"/g, '""')}"`)
        .join(','),
    );
    const blob = new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enh-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stName.trim() || !stPhone.trim()) return;
    try {
      const payload: Record<string, unknown> = {
        fullName: clampStr(stName, 120),
        phone: clampStr(stPhone, 25),
        examType: clampStr(stExam, 60),
        state: clampStr(stState, 60),
        packageName: clampStr(stPackage, 80),
        enrollmentStatus: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (stEmail.trim()) payload.email = clampStr(stEmail, 200);
      await addDoc(collection(db, 'students'), payload);
      setStName('');
      setStPhone('');
      setStEmail('');
      await loadAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'students');
    }
  };

  const handleStudentStatus = async (id: string, enrollmentStatus: EnrollmentStatus) => {
    try {
      await updateDoc(doc(db, 'students', id), {
        enrollmentStatus,
        updatedAt: serverTimestamp(),
      });
      setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, enrollmentStatus } : s)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `students/${id}`);
    }
  };

  const handleDeleteStudent = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'students', id));
      setStudents((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `students/${id}`);
    }
  };

  const handleSaveMyProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setProfileSaved(false);
    try {
      await updateAdminAvatarProfile(user.uid, myName, myPhoto);
      setProfileSaved(true);
      await refreshAdminProfile();
      await loadAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `admins/${user.uid}`);
    }
  };

  // Protected Route Gates
  if (!authReady || adminLoading) {
    return (
      <div className="min-h-screen bg-[#f8f7fa] flex items-center justify-center p-6 text-sm text-[#5a5468]">
        Verifying administrator access...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#f8f7fa] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#e9e6ef] rounded-xl p-8 text-center space-y-5">
          <img
            src={BRAND_ASSETS.logo}
            alt="Exam Nest Hub"
            className="w-14 h-14 rounded-full mx-auto object-cover border border-[#e3d7f0]"
          />
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-[#12101a]">ENH Admin Dashboard</h1>
            <p className="text-sm text-[#5a5468] leading-relaxed">
              Protected area restricted to the 5 authorized Exam Nest Hub administrators.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openAuthModal('Sign in with your authorized admin account.')}
            className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#4b1d7a] rounded-lg hover:bg-[#351159] transition-colors"
          >
            Sign In to Continue
          </button>
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5a5468] hover:text-[#4b1d7a]">
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to public website
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#f8f7fa] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#e9e6ef] rounded-xl p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-red-50 border border-red-200 text-red-700 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-[#12101a]">Access Restricted</h1>
            <p className="text-sm text-[#5a5468] leading-relaxed">
              Your account ({user.email || user.phoneNumber}) is not assigned to any of the 5 authorized admin seats.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Link
              to="/portal"
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#4b1d7a] rounded-lg hover:bg-[#351159]"
            >
              Go to Student Study Portal
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              className="w-full py-2.5 px-4 text-sm font-medium text-[#5a5468] border border-[#e9e6ef] rounded-lg hover:bg-[#f8f7fa]"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredRegs = registrations.filter((r) => {
    const matchStatus = regFilter === 'all' || r.status === regFilter;
    const q = regSearch.trim().toLowerCase();
    const matchQ =
      !q ||
      r.fullName.toLowerCase().includes(q) ||
      r.phone.toLowerCase().includes(q) ||
      r.examType.toLowerCase().includes(q) ||
      r.state.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const activeTabLabel = NAV_ITEMS.find((i) => i.id === tab)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-[#f8f7fa] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#12101a] text-white border-r border-white/10">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-white/10">
          <img
            src={BRAND_ASSETS.logo}
            alt="ENH"
            className="w-8 h-8 rounded-full object-cover border border-white/20"
          />
          <div className="min-w-0">
            <p className="font-display text-sm font-bold truncate">ENH Admin</p>
            <p className="text-[11px] text-[#cbb8e6] truncate">
              {isPrimaryAdmin ? 'Primary Admin' : 'Secondary Admin'} · Seat {adminProfile?.slot || 1}
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors text-left ${
                tab === id
                  ? 'bg-[#4b1d7a] text-white'
                  : 'text-white/70 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-2 text-xs text-white/70 hover:text-white px-2 py-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            View Public Website
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            className="w-full flex items-center gap-2 text-xs text-white/70 hover:text-white px-2 py-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-[#12101a] text-white flex flex-col p-4 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="font-display font-bold">ENH Admin</span>
              <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close menu">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setTab(id);
                    setDrawerOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg ${
                    tab === id ? 'bg-[#4b1d7a] text-white' : 'text-white/75'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => void signOut()} className="flex items-center gap-2 text-xs text-white/70 pt-3 border-t border-white/10">
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#e9e6ef] px-5 md:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 -ml-2 text-[#12101a]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-sm text-[#5a5468] truncate">
              <span>Admin</span>
              <span className="mx-2 text-[#c8bfd4]">/</span>
              <span className="font-semibold text-[#12101a]">{activeTabLabel}</span>
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-[#5a5468]">{user.email}</span>
            {adminProfile?.photoURL ? (
              <img
                src={adminProfile.photoURL}
                alt={adminProfile.displayName}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-[#e3d7f0]"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#f5f1fa] border border-[#e3d7f0] text-[#4b1d7a] text-xs font-bold flex items-center justify-center">
                {(adminProfile?.displayName || user.email || 'A').slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-5 md:p-8 max-w-[1160px] w-full mx-auto">
          {tab === 'overview' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#e9e6ef]">
                <div>
                  <h1 className="font-display text-2xl md:text-3xl font-bold text-[#12101a]">
                    Welcome back, {adminProfile?.displayName || 'Admin'}
                  </h1>
                  <p className="text-sm text-[#5a5468] mt-1">
                    {isPrimaryAdmin
                      ? 'Primary Administrator — full content and team seat control.'
                      : 'Secondary Administrator — content, students, and materials access.'}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleSeedDefaults()}
                  className="px-4 py-2 text-xs font-semibold text-[#4b1d7a] bg-[#f5f1fa] border border-[#e3d7f0] rounded-lg hover:bg-[#ece4f5] disabled:opacity-50 whitespace-nowrap"
                >
                  {seeding ? 'Syncing...' : 'Load Default Site Content'}
                </button>
              </div>

              {seedDone && (
                <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {seedDone}
                </div>
              )}

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Pending Registrations', value: registrations.filter((r) => r.status === 'pending').length },
                  { label: 'Enrolled Students', value: students.length },
                  { label: 'Study Materials', value: materials.length },
                  { label: 'Admin Seats Used', value: `${Math.max(slots.length, 1)} / 5` },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white border border-[#e9e6ef] rounded-xl p-5">
                    <p className="text-xs font-medium text-[#5a5468]">{kpi.label}</p>
                    <p className="font-display text-3xl font-bold text-[#12101a] mt-2 tabular-nums">
                      {loadingData ? '—' : kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-[#e9e6ef] rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-[#e9e6ef] flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#12101a]">Recent Registrations</h2>
                  <button
                    type="button"
                    onClick={() => setTab('registrations')}
                    className="text-xs font-semibold text-[#4b1d7a] hover:underline"
                  >
                    View all
                  </button>
                </div>
                <div className="divide-y divide-[#e9e6ef]">
                  {registrations.slice(0, 5).map((r) => (
                    <div key={r.id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm">
                      <div>
                        <p className="font-semibold text-[#12101a]">{r.fullName}</p>
                        <p className="text-xs text-[#5a5468] tabular-nums">
                          {r.phone} · {r.examType} · {r.state}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-[#4b1d7a] capitalize">{r.status}</span>
                    </div>
                  ))}
                  {registrations.length === 0 && (
                    <p className="px-5 py-8 text-sm text-[#5a5468] text-center">
                      No registration submissions yet. New public signups appear here automatically.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'registrations' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#e9e6ef]">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#12101a]">Student Registrations</h2>
                  <p className="text-sm text-[#5a5468]">Review public submissions and convert leads into enrolled students.</p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#12101a] bg-white border border-[#d9d3e3] rounded-lg hover:bg-[#f8f7fa]"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-between">
                <div className="flex flex-wrap gap-1 p-1 bg-white border border-[#e9e6ef] rounded-lg">
                  {(['all', 'pending', 'contacted', 'enrolled', 'archived'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRegFilter(s)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md capitalize ${
                        regFilter === s ? 'bg-[#4b1d7a] text-white' : 'text-[#5a5468]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <input
                  type="search"
                  value={regSearch}
                  onChange={(e) => setRegSearch(e.target.value)}
                  placeholder="Search name, phone, state..."
                  className="px-3.5 py-2 text-sm bg-white border border-[#e9e6ef] rounded-lg sm:w-64"
                />
              </div>

              <div className="bg-white border border-[#e9e6ef] rounded-xl overflow-hidden overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#f8f7fa] text-xs font-semibold text-[#5a5468] border-b border-[#e9e6ef]">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Exam</th>
                      <th className="px-4 py-3">State</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e9e6ef]">
                    {filteredRegs.map((r) => (
                      <tr key={r.id}>
                        <td className="px-4 py-3 font-medium text-[#12101a]">{r.fullName}</td>
                        <td className="px-4 py-3 tabular-nums text-[#5a5468]">{r.phone}</td>
                        <td className="px-4 py-3 text-[#4b1d7a] font-medium">{r.examType}</td>
                        <td className="px-4 py-3 text-[#5a5468]">{r.state}</td>
                        <td className="px-4 py-3">
                          <select
                            value={r.status}
                            onChange={(e) => void handleRegStatus(r.id, e.target.value as RegistrationStatus)}
                            className="text-xs border border-[#e9e6ef] rounded-md px-2 py-1 bg-white"
                          >
                            <option value="pending">pending</option>
                            <option value="contacted">contacted</option>
                            <option value="enrolled">enrolled</option>
                            <option value="archived">archived</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                          {r.status !== 'enrolled' && (
                            <button
                              type="button"
                              onClick={() => void handleConvertToStudent(r)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#4b1d7a] bg-[#f5f1fa] border border-[#e3d7f0] rounded-md"
                            >
                              <UserPlus className="w-3 h-3" /> Enroll
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleDeleteReg(r.id)}
                            aria-label="Delete registration"
                            className="p-1 text-[#8a8299] hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredRegs.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-[#5a5468]">
                          No registrations match your filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'students' && (
            <div className="space-y-8">
              <div className="pb-4 border-b border-[#e9e6ef]">
                <h2 className="font-display text-2xl font-bold text-[#12101a]">Enrolled Students</h2>
                <p className="text-sm text-[#5a5468] mt-1">Manage active candidates, assigned exams, and enrollment status.</p>
              </div>

              <form onSubmit={handleAddStudent} className="bg-white border border-[#e9e6ef] rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input required value={stName} onChange={(e) => setStName(e.target.value)} placeholder="Student Name" className="px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg" />
                <input required value={stPhone} onChange={(e) => setStPhone(e.target.value)} placeholder="Phone Number" className="px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg tabular-nums" />
                <input type="email" value={stEmail} onChange={(e) => setStEmail(e.target.value)} placeholder="Email (optional)" className="px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg" />
                <select value={stExam} onChange={(e) => setStExam(e.target.value)} className="px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg bg-white">
                  {EXAM_OPTIONS.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                </select>
                <select value={stState} onChange={(e) => setStState(e.target.value)} className="px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg bg-white">
                  {NIGERIAN_STATES.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
                <select value={stPackage} onChange={(e) => setStPackage(e.target.value)} className="px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg bg-white">
                  {pricing.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
                </select>
                <button type="submit" className="sm:col-span-2 lg:col-span-3 justify-self-start px-5 py-2.5 text-sm font-semibold text-white bg-[#4b1d7a] rounded-lg hover:bg-[#351159]">
                  Add Enrolled Student
                </button>
              </form>

              <div className="bg-white border border-[#e9e6ef] rounded-xl overflow-hidden overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#f8f7fa] text-xs font-semibold text-[#5a5468] border-b border-[#e9e6ef]">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Exam</th>
                      <th className="px-4 py-3">Package</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e9e6ef]">
                    {students.map((s) => (
                      <tr key={s.id}>
                        <td className="px-4 py-3 font-medium text-[#12101a]">{s.fullName}</td>
                        <td className="px-4 py-3 tabular-nums text-[#5a5468]">{s.phone}</td>
                        <td className="px-4 py-3 text-[#4b1d7a] font-medium">{s.examType}</td>
                        <td className="px-4 py-3 text-[#5a5468]">{s.packageName || '—'}</td>
                        <td className="px-4 py-3">
                          <select
                            value={s.enrollmentStatus}
                            onChange={(e) => void handleStudentStatus(s.id, e.target.value as EnrollmentStatus)}
                            className="text-xs border border-[#e9e6ef] rounded-md px-2 py-1 bg-white"
                          >
                            <option value="active">active</option>
                            <option value="graduated">graduated</option>
                            <option value="paused">paused</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button type="button" onClick={() => void handleDeleteStudent(s.id)} className="p-1 text-[#8a8299] hover:text-red-700" aria-label="Delete student">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {students.length === 0 && (
                      <tr><td colSpan={6} className="px-4 py-10 text-center text-[#5a5468]">No enrolled students yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'materials' && <MaterialsPanel items={materials} uid={user.uid} onRefresh={loadAll} />}
          {tab === 'testimonies' && <TestimoniesPanel items={testimonies} uid={user.uid} onRefresh={loadAll} />}
          {tab === 'pricing' && <PricingPanel items={pricing} uid={user.uid} onRefresh={loadAll} />}
          {tab === 'site' && <SiteSettingsPanel config={siteConfig} uid={user.uid} onRefresh={loadAll} />}
          {tab === 'admins' && (
            <AdminTeamPanel
              slots={slots}
              admins={admins}
              isPrimaryAdmin={isPrimaryAdmin}
              currentUid={user.uid}
              onRefresh={loadAll}
            />
          )}

          {tab === 'waitlist' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-[#e9e6ef]">
                <h2 className="font-display text-2xl font-bold text-[#12101a]">Subsidiary Waitlist</h2>
                <p className="text-sm text-[#5a5468] mt-1">Early-access signups from Nessora Scents and Nessa Stire.</p>
              </div>
              <div className="bg-white border border-[#e9e6ef] rounded-xl overflow-hidden overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#f8f7fa] text-xs font-semibold text-[#5a5468] border-b border-[#e9e6ef]">
                    <tr>
                      <th className="px-4 py-3">Brand</th>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Contact</th>
                      <th className="px-4 py-3">Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e9e6ef]">
                    {waitlist.map((w) => (
                      <tr key={w.id}>
                        <td className="px-4 py-3 font-medium text-[#12101a]">
                          {w.brand === 'nessora-scents' ? 'Nessora Scents' : 'Nessa Stire'}
                        </td>
                        <td className="px-4 py-3">{w.name}</td>
                        <td className="px-4 py-3 text-[#5a5468]">{w.contact}</td>
                        <td className="px-4 py-3 text-[#5a5468]">{w.note || '—'}</td>
                      </tr>
                    ))}
                    {waitlist.length === 0 && (
                      <tr><td colSpan={4} className="px-4 py-10 text-center text-[#5a5468]">No waitlist signups yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'profile' && (
            <form onSubmit={handleSaveMyProfile} className="max-w-xl space-y-6">
              <div className="pb-4 border-b border-[#e9e6ef]">
                <h2 className="font-display text-2xl font-bold text-[#12101a]">My Admin Profile</h2>
                <p className="text-sm text-[#5a5468] mt-1">Update your display name and profile photo stored in Firebase Storage.</p>
              </div>
              <div className="bg-white border border-[#e9e6ef] rounded-xl p-6 space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-[#12101a] mb-1">Display Name</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={myName}
                    onChange={(e) => setMyName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg"
                  />
                </div>
                <ImageUploader
                  label="Admin Profile Picture"
                  folder="avatars"
                  subPath={user.uid}
                  currentUrl={myPhoto}
                  onUploaded={setMyPhoto}
                />
                <div className="flex items-center gap-4 pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 text-sm font-semibold text-white bg-[#4b1d7a] rounded-lg hover:bg-[#351159]"
                  >
                    Save Profile
                  </button>
                  {profileSaved && <span className="text-xs font-medium text-emerald-700">Profile updated.</span>}
                </div>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
