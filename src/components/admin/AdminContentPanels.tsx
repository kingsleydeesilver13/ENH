import React, { useState } from 'react';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { Trash2, Plus, Pencil, Check, X } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { EXAM_OPTIONS, NIGERIAN_STATES, formatNaira } from '../../lib/constants';
import { clampStr, isValidUrlOrEmpty } from '../../lib/validation';
import { ImageUploader } from '../ImageUploader';
import type { ExamMaterial, MaterialCategory, PricingPackage, SiteConfig, Testimony } from '../../lib/types';

/* -------------------------------------------------------------------------- */
/* Testimonies CRUD with Firebase Storage Photo Upload                        */
/* -------------------------------------------------------------------------- */
export function TestimoniesPanel({
  items,
  uid,
  onRefresh,
}: {
  items: Testimony[];
  uid: string;
  onRefresh: () => Promise<void>;
}) {
  const [studentName, setStudentName] = useState('');
  const [examType, setExamType] = useState('JAMB');
  const [examResult, setExamResult] = useState('');
  const [quote, setQuote] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [busy, setBusy] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !examResult.trim() || quote.trim().length < 10) return;
    setBusy(true);
    try {
      const payload: Record<string, unknown> = {
        studentName: clampStr(studentName, 100),
        examType: clampStr(examType, 40),
        examResult: clampStr(examResult, 80),
        quote: clampStr(quote, 600),
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL && isValidUrlOrEmpty(photoURL)) payload.photoURL = photoURL;
      await addDoc(collection(db, 'testimonies'), payload);
      setStudentName('');
      setExamResult('');
      setQuote('');
      setPhotoURL('');
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'testimonies');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'testimonies', id));
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `testimonies/${id}`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-[#e9e6ef]">
        <h2 className="font-display text-2xl font-bold text-[#12101a]">Student Testimonies</h2>
        <p className="text-sm text-[#5a5468] mt-1">Add verified student quotes with results and optional portraits.</p>
      </div>

      <form onSubmit={handleAdd} className="bg-white border border-[#e9e6ef] rounded-xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#12101a]">Add Testimony</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            required
            maxLength={100}
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Student Name"
            className="px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg"
          />
          <select
            value={examType}
            onChange={(e) => setExamType(e.target.value)}
            className="px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg bg-white"
          >
            {EXAM_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          <input
            type="text"
            required
            maxLength={80}
            value={examResult}
            onChange={(e) => setExamResult(e.target.value)}
            placeholder="Result (e.g. Scored 318 / 400)"
            className="px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg"
          />
        </div>
        <textarea
          required
          minLength={10}
          maxLength={600}
          rows={3}
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          placeholder="Student testimony quote..."
          className="w-full px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg"
        />
        <ImageUploader
          label="Student Photo (Optional)"
          folder="testimonies"
          currentUrl={photoURL}
          onUploaded={setPhotoURL}
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#4b1d7a] rounded-lg hover:bg-[#351159] disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          {busy ? 'Saving...' : 'Save Testimony'}
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((t) => (
          <div key={t.id} className="bg-white border border-[#e9e6ef] rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {t.photoURL && (
                    <img
                      src={t.photoURL}
                      alt={t.studentName}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-[#e3d7f0]"
                    />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-[#12101a]">{t.studentName}</p>
                    <p className="text-xs text-[#5a5468]">{t.examType} · {t.examResult}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDelete(t.id)}
                  aria-label="Delete testimony"
                  className="p-1.5 text-[#8a8299] hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[#4d475c] leading-relaxed">“{t.quote}”</p>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-sm text-[#5a5468]">No database testimonies yet. Add one above or load defaults from Overview.</p>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Study Materials CRUD                                                       */
/* -------------------------------------------------------------------------- */
export function MaterialsPanel({
  items,
  uid,
  onRefresh,
}: {
  items: ExamMaterial[];
  uid: string;
  onRefresh: () => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [examType, setExamType] = useState('WAEC');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<MaterialCategory>('Past Questions');
  const [year, setYear] = useState('2026');
  const [description, setDescription] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [busy, setBusy] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !subject.trim() || !description.trim()) return;
    setBusy(true);
    try {
      const payload: Record<string, unknown> = {
        title: clampStr(title, 160),
        examType: clampStr(examType, 60),
        subject: clampStr(subject, 80),
        category,
        year: clampStr(year, 20),
        description: clampStr(description, 800),
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (fileUrl.trim() && isValidUrlOrEmpty(fileUrl)) payload.fileUrl = clampStr(fileUrl, 1000);
      await addDoc(collection(db, 'materials'), payload);
      setTitle('');
      setSubject('');
      setDescription('');
      setFileUrl('');
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'materials');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'materials', id));
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `materials/${id}`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-[#e9e6ef]">
        <h2 className="font-display text-2xl font-bold text-[#12101a]">Protected Exam Materials</h2>
        <p className="text-sm text-[#5a5468] mt-1">Only signed-in students and admins can read these resources on /portal.</p>
      </div>

      <form onSubmit={handleAdd} className="bg-white border border-[#e9e6ef] rounded-xl p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#12101a]">Add Study Resource</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="sm:col-span-2 px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg"
          />
          <select value={examType} onChange={(e) => setExamType(e.target.value)} className="px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg bg-white">
            {EXAM_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          <select value={category} onChange={(e) => setCategory(e.target.value as MaterialCategory)} className="px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg bg-white">
            <option value="Past Questions">Past Questions</option>
            <option value="Study Notes">Study Notes</option>
            <option value="CBT Practice">CBT Practice</option>
            <option value="Syllabus Guide">Syllabus Guide</option>
          </select>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            maxLength={80}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject (e.g. Mathematics)"
            className="px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg"
          />
          <input
            type="text"
            maxLength={20}
            value={year}
            onChange={(e) => setYear(e.target.value)}
            placeholder="Year"
            className="px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg tabular-nums"
          />
          <input
            type="url"
            maxLength={1000}
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            placeholder="https:// link to PDF or Drive (optional)"
            className="px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg"
          />
        </div>
        <textarea
          required
          rows={2}
          maxLength={800}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description of what this pack covers..."
          className="w-full px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg"
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#4b1d7a] rounded-lg hover:bg-[#351159] disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          {busy ? 'Publishing...' : 'Publish Material'}
        </button>
      </form>

      <div className="bg-white border border-[#e9e6ef] rounded-xl overflow-hidden overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#f8f7fa] text-xs font-semibold text-[#5a5468] border-b border-[#e9e6ef]">
            <tr>
              <th className="px-5 py-3">Title</th>
              <th className="px-5 py-3">Exam</th>
              <th className="px-5 py-3">Subject</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e9e6ef]">
            {items.map((m) => (
              <tr key={m.id} className="hover:bg-[#f8f7fa]/60">
                <td className="px-5 py-3 font-medium text-[#12101a]">{m.title}</td>
                <td className="px-5 py-3 text-[#4b1d7a] font-medium whitespace-nowrap">{m.examType}</td>
                <td className="px-5 py-3 text-[#5a5468]">{m.subject}</td>
                <td className="px-5 py-3 text-[#5a5468] whitespace-nowrap">{m.category}</td>
                <td className="px-5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => void handleDelete(m.id)}
                    className="p-1.5 text-[#8a8299] hover:text-red-700"
                    aria-label="Delete material"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-[#5a5468]">
                  No study materials added yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Pricing Editor Panel                                                       */
/* -------------------------------------------------------------------------- */
export function PricingPanel({
  items,
  uid,
  onRefresh,
}: {
  items: PricingPackage[];
  uid: string;
  onRefresh: () => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [price, setPrice] = useState(0);
  const [featuresText, setFeaturesText] = useState('');
  const [highlighted, setHighlighted] = useState(false);
  const [busy, setBusy] = useState(false);

  const startEdit = (pkg: PricingPackage) => {
    setEditingId(pkg.id);
    setName(pkg.name);
    setTagline(pkg.tagline);
    setPrice(pkg.price);
    setFeaturesText(pkg.features.join('\n'));
    setHighlighted(pkg.highlighted);
  };

  const handleSave = async (pkg: PricingPackage) => {
    setBusy(true);
    try {
      const features = featuresText
        .split('\n')
        .map((line) => clampStr(line, 160))
        .filter(Boolean)
        .slice(0, 12);

      await setDoc(doc(db, 'pricing', pkg.id), {
        name: clampStr(name, 80),
        tagline: clampStr(tagline, 160),
        price: Math.max(0, Number(price) || 0),
        currency: pkg.currency || 'NGN',
        features,
        highlighted,
        sortOrder: pkg.sortOrder,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
      setEditingId(null);
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `pricing/${pkg.id}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[#e9e6ef]">
        <h2 className="font-display text-2xl font-bold text-[#12101a]">Editable Pricing Packages</h2>
        <p className="text-sm text-[#5a5468] mt-1">Updates publish directly to the public website pricing cards.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {items.map((pkg) => {
          const isEditing = editingId === pkg.id;
          return (
            <div key={pkg.id} className="bg-white border border-[#e9e6ef] rounded-xl p-6 space-y-4">
              {isEditing ? (
                <>
                  <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm font-semibold border border-[#d9d3e3] rounded-lg" />
                  <input value={tagline} onChange={(e) => setTagline(e.target.value)} className="w-full px-3 py-2 text-xs border border-[#d9d3e3] rounded-lg" />
                  <input type="number" min={0} value={price} onChange={(e) => setPrice(Number(e.target.value))} className="w-full px-3 py-2 text-sm font-mono border border-[#d9d3e3] rounded-lg tabular-nums" />
                  <textarea rows={5} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} placeholder="One feature per line (max 12)" className="w-full px-3 py-2 text-xs border border-[#d9d3e3] rounded-lg" />
                  <label className="flex items-center gap-2 text-xs text-[#12101a]">
                    <input type="checkbox" checked={highlighted} onChange={(e) => setHighlighted(e.target.checked)} />
                    Highlight as Most Popular
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleSave(pkg)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-white bg-[#4b1d7a] rounded-lg"
                    >
                      <Check className="w-3.5 h-3.5" /> Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-3 py-2 text-xs font-medium text-[#5a5468] border border-[#e9e6ef] rounded-lg"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-[#12101a]">{pkg.name}</h3>
                      {pkg.highlighted && <span className="text-xs font-medium text-[#4b1d7a]">Featured</span>}
                    </div>
                    <p className="text-xs text-[#5a5468] mt-1">{pkg.tagline}</p>
                    <p className="font-display text-2xl font-bold text-[#12101a] mt-4 tabular-nums">
                      {formatNaira(pkg.price, pkg.currency)}
                    </p>
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#4d475c] border-t border-[#e9e6ef] pt-4">
                    {pkg.features.map((f) => (
                      <li key={f}>· {f}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => startEdit(pkg)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#4b1d7a] border border-[#e3d7f0] bg-[#f5f1fa] rounded-lg hover:bg-[#ece4f5]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit Package
                  </button>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Site Banners & Contact Settings                                            */
/* -------------------------------------------------------------------------- */
export function SiteSettingsPanel({
  config,
  uid,
  onRefresh,
}: {
  config: SiteConfig;
  uid: string;
  onRefresh: () => Promise<void>;
}) {
  const [heroHeadline, setHeroHeadline] = useState(config.heroHeadline);
  const [heroSubtext, setHeroSubtext] = useState(config.heroSubtext);
  const [heroBannerUrl, setHeroBannerUrl] = useState(config.heroBannerUrl || '');
  const [aboutBannerUrl, setAboutBannerUrl] = useState(config.aboutBannerUrl || '');
  const [whatsappPrimary, setWhatsappPrimary] = useState(config.whatsappPrimary);
  const [whatsappSecondary, setWhatsappSecondary] = useState(config.whatsappSecondary || '');
  const [email, setEmail] = useState(config.email);
  const [location, setLocation] = useState(config.location);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setSaved(false);
    try {
      const payload: Record<string, unknown> = {
        heroHeadline: clampStr(heroHeadline, 120),
        heroSubtext: clampStr(heroSubtext, 240),
        whatsappPrimary: clampStr(whatsappPrimary, 30),
        email: clampStr(email, 200),
        location: clampStr(location, 200),
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      };
      if (whatsappSecondary.trim()) payload.whatsappSecondary = clampStr(whatsappSecondary, 30);
      if (heroBannerUrl && isValidUrlOrEmpty(heroBannerUrl)) payload.heroBannerUrl = heroBannerUrl;
      if (aboutBannerUrl && isValidUrlOrEmpty(aboutBannerUrl)) payload.aboutBannerUrl = aboutBannerUrl;

      await setDoc(doc(db, 'siteConfig', 'main'), payload);
      setSaved(true);
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'siteConfig/main');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="pb-4 border-b border-[#e9e6ef]">
        <h2 className="font-display text-2xl font-bold text-[#12101a]">Site Banners &amp; Contact Info</h2>
        <p className="text-sm text-[#5a5468] mt-1">Upload custom website banners and edit public phone numbers, email, and location.</p>
      </div>

      <div className="bg-white border border-[#e9e6ef] rounded-xl p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#12101a] mb-1">Hero Headline</label>
            <input value={heroHeadline} onChange={(e) => setHeroHeadline(e.target.value)} maxLength={120} required className="w-full px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12101a] mb-1">Hero Subtext</label>
            <input value={heroSubtext} onChange={(e) => setHeroSubtext(e.target.value)} maxLength={240} required className="w-full px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12101a] mb-1">Primary WhatsApp / Phone</label>
            <input value={whatsappPrimary} onChange={(e) => setWhatsappPrimary(e.target.value)} maxLength={30} required className="w-full px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg tabular-nums" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12101a] mb-1">Secondary Line (JAMB Desk)</label>
            <input value={whatsappSecondary} onChange={(e) => setWhatsappSecondary(e.target.value)} maxLength={30} className="w-full px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg tabular-nums" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12101a] mb-1">Public Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} required className="w-full px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#12101a] mb-1">Location / Study Centers</label>
            <input value={location} onChange={(e) => setLocation(e.target.value)} maxLength={200} required className="w-full px-3.5 py-2.5 text-sm border border-[#d9d3e3] rounded-lg" />
          </div>
        </div>

        <div className="pt-4 border-t border-[#e9e6ef] space-y-6">
          <ImageUploader
            label="Hero Banner Image"
            folder="banners"
            currentUrl={heroBannerUrl}
            onUploaded={setHeroBannerUrl}
            aspectHint="Recommended 16:9 landscape · max 5 MB"
          />
          <ImageUploader
            label="About Section Image"
            folder="banners"
            currentUrl={aboutBannerUrl}
            onUploaded={setAboutBannerUrl}
            aspectHint="Recommended 4:3 · max 5 MB"
          />
        </div>

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            disabled={busy}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-[#4b1d7a] rounded-lg hover:bg-[#351159] disabled:opacity-50"
          >
            {busy ? 'Saving...' : 'Publish Settings'}
          </button>
          {saved && <span className="text-xs font-medium text-emerald-700">Site settings updated.</span>}
        </div>
      </div>
    </form>
  );
}

/* -------------------------------------------------------------------------- */
/* Quick Student Add Form Helper Export                                       */
/* -------------------------------------------------------------------------- */
export async function updateAdminAvatarProfile(uid: string, displayName: string, photoURL: string): Promise<void> {
  const payload: Record<string, unknown> = {
    displayName: clampStr(displayName, 120),
    updatedAt: serverTimestamp(),
  };
  if (photoURL && isValidUrlOrEmpty(photoURL)) payload.photoURL = photoURL;
  await updateDoc(doc(db, 'admins', uid), payload);
}

export { EXAM_OPTIONS, NIGERIAN_STATES };
