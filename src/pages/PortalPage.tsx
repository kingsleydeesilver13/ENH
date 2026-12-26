import React, { useEffect, useState } from 'react';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { Lock, Search, ExternalLink, LogOut, BookOpen } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { DEFAULT_MATERIALS } from '../lib/constants';
import type { ExamMaterial } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { usePublicData } from '../hooks/usePublicData';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';

export function PortalPage() {
  const { user, authReady, openAuthModal, signOut } = useAuth();
  const { siteConfig } = usePublicData();
  const [materials, setMaterials] = useState<ExamMaterial[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [examFilter, setExamFilter] = useState('All');

  useEffect(() => {
    if (!authReady || !user) {
      setMaterials([]);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const loadMaterials = async () => {
      try {
        const snap = await getDocs(query(collection(db, 'materials'), limit(60)));
        if (cancelled) return;
        if (snap.empty) {
          setMaterials(
            DEFAULT_MATERIALS.map((m) => ({
              ...m,
              createdBy: 'enh',
            })),
          );
        } else {
          setMaterials(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ExamMaterial, 'id'>) })),
          );
        }
      } catch (err) {
        if (!cancelled) {
          handleFirestoreError(err, OperationType.LIST, 'materials');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadMaterials().catch(() => {
      if (!cancelled) {
        setMaterials(DEFAULT_MATERIALS.map((m) => ({ ...m, createdBy: 'enh' })));
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const examTabs = ['All', 'WAEC', 'JAMB', 'NECO', 'GCE', 'POST-UTME', 'JUPEB', 'IJMB'];

  const filtered = materials.filter((item) => {
    const matchesExam = examFilter === 'All' || item.examType.toUpperCase() === examFilter.toUpperCase();
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.subject.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesExam && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#f8f7fa] text-[#12101a] flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-5 md:px-8 py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#e9e6ef]">
          <div className="space-y-2 max-w-xl">
            <p className="text-sm font-semibold text-[#4b1d7a]">Protected Student Area</p>
            <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#12101a]">
              Student Study Portal
            </h1>
            <p className="text-sm text-[#5a5468] leading-relaxed">
              Access solved past questions, CBT practice packs, study notes, and syllabus guides for Nigerian examinations.
            </p>
          </div>

          {user && (
            <div className="flex items-center gap-4 text-sm">
              <div className="text-right">
                <p className="font-semibold text-[#12101a]">{user.displayName || 'Student'}</p>
                <p className="text-xs text-[#5a5468]">{user.email || user.phoneNumber}</p>
              </div>
              <button
                type="button"
                onClick={() => void signOut()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#5a5468] bg-white border border-[#e9e6ef] rounded-lg hover:text-[#12101a]"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </div>

        {!authReady ? (
          <div className="py-20 text-center text-sm text-[#5a5468]">Checking session...</div>
        ) : !user ? (
          <div className="my-12 max-w-lg mx-auto bg-white border border-[#e9e6ef] rounded-xl p-8 md:p-10 text-center space-y-5">
            <div className="w-12 h-12 rounded-full bg-[#f5f1fa] border border-[#e3d7f0] flex items-center justify-center mx-auto text-[#4b1d7a]">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#12101a]">
              Sign in to unlock protected materials
            </h2>
            <p className="text-sm text-[#5a5468] leading-relaxed">
              Public visitors can browse our website freely. Sign in with Google, Email, or Phone Number to access ENH study resources and past question booklets.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal('Sign in to access protected ENH study materials.')}
              className="px-6 py-3 text-sm font-semibold text-white bg-[#4b1d7a] rounded-lg hover:bg-[#351159] transition-colors"
            >
              Sign In to Study Portal
            </button>
          </div>
        ) : (
          <div className="pt-8 space-y-6">
            <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
              <div className="flex flex-wrap gap-1 p-1 bg-white border border-[#e9e6ef] rounded-lg">
                {examTabs.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setExamFilter(tab)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      examFilter === tab
                        ? 'bg-[#4b1d7a] text-white'
                        : 'text-[#5a5468] hover:text-[#12101a]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-[#8a8299] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search subject or title..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#e9e6ef] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4b1d7a]/20 focus:border-[#4b1d7a]"
                />
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-44 rounded-xl bg-white border border-[#e9e6ef] animate-pulse" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="bg-white border border-[#e9e6ef] rounded-xl p-12 text-center space-y-2">
                <BookOpen className="w-6 h-6 text-[#8a8299] mx-auto" />
                <p className="text-sm font-semibold text-[#12101a]">No matching study materials</p>
                <p className="text-xs text-[#5a5468]">Try clearing your search or selecting All exams.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filtered.map((mat) => (
                  <article
                    key={mat.id}
                    className="bg-white border border-[#e9e6ef] rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-[#4b1d7a]/40 transition-colors"
                  >
                    <div className="space-y-2.5">
                      <p className="text-xs text-[#5a5468]">
                        <span className="font-semibold text-[#4b1d7a]">{mat.examType}</span>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span>{mat.subject}</span>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span>{mat.category}</span>
                        {mat.year && (
                          <>
                            <span aria-hidden="true" className="mx-1.5">·</span>
                            <span className="tabular-nums">{mat.year}</span>
                          </>
                        )}
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#12101a] leading-snug">
                        {mat.title}
                      </h3>
                      <p className="text-sm text-[#4d475c] leading-relaxed">{mat.description}</p>
                    </div>

                    <div className="pt-4 border-t border-[#e9e6ef]">
                      {mat.fileUrl ? (
                        <a
                          href={mat.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b1d7a] hover:text-[#351159] hover:underline underline-offset-4"
                        >
                          Open Resource
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <p className="text-xs text-[#5a5468]">
                          Full booklet shared inside your assigned ENH study group.
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <SiteFooter config={siteConfig} />
    </div>
  );
}
