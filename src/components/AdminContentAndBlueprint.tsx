import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  GraduationCap,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  Save,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  deleteBranch,
  deleteGalleryItem,
  deleteInquiry,
  deleteNotice,
  saveBranch,
  saveGalleryItem,
  saveNotice,
  saveSiteConfig,
  saveStudentWithCredential,
  updateInquiryStatus,
} from '../services/collegeService';
import type {
  Branch,
  GalleryItem,
  Inquiry,
  Notice,
  Section,
  SiteConfig,
} from '../types/college';
import { ResilientImage } from './ResilientImage';

const FIELD_CLS =
  'mt-1 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827] focus:border-[#D94E1F] focus:outline-none';
const CARD_CLS = 'rounded-2xl border border-[#EAE3DA] bg-white p-5 shadow-xs';
const BTN_ORANGE =
  'inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#D94E1F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#B83B14] disabled:opacity-60';

// --- Website CMS Editor ---
export function CmsEditor({
  config,
  onReload,
}: {
  config: SiteConfig;
  onReload: () => Promise<void>;
}) {
  const [form, setForm] = useState<SiteConfig>(config);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await saveSiteConfig(form);
      await onReload();
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-5 rounded-2xl border border-[#EAE3DA] bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE3DA] pb-3">
        <div>
          <h3 className="font-display text-lg font-bold text-[#111827]">
            Public Website &amp; About Page CMS
          </h3>
          <p className="text-xs text-[#6B7280]">
            Control homepage hero text, Principal &amp; Director Shahzad messages, Vision, Mission, and contact info.
          </p>
        </div>
        <button type="submit" disabled={saving} className={BTN_ORANGE}>
          <Save className="h-3.5 w-3.5" />
          {saving ? 'Saving...' : 'Publish Changes'}
        </button>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Website content updated live across all public pages.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-[#374151]">College Name</label>
          <input
            type="text"
            value={form.collegeName}
            onChange={(e) => setForm({ ...form, collegeName: e.target.value })}
            className={FIELD_CLS}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#374151]">Tagline</label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className={FIELD_CLS}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-[#374151]">Hero Headline</label>
          <input
            type="text"
            value={form.heroTitle}
            onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            className={FIELD_CLS}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-[#374151]">Hero Subtitle</label>
          <textarea
            rows={2}
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            className={FIELD_CLS}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#374151]">Principal Name</label>
          <input
            type="text"
            value={form.principalName}
            onChange={(e) => setForm({ ...form, principalName: e.target.value })}
            className={FIELD_CLS}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#374151]">College Director Name</label>
          <input
            type="text"
            value={form.directorName}
            onChange={(e) => setForm({ ...form, directorName: e.target.value })}
            className={FIELD_CLS}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#374151]">Principal Message</label>
          <textarea
            rows={3}
            value={form.principalMessage}
            onChange={(e) => setForm({ ...form, principalMessage: e.target.value })}
            className={FIELD_CLS}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#374151]">Director Message</label>
          <textarea
            rows={3}
            value={form.directorMessage}
            onChange={(e) => setForm({ ...form, directorMessage: e.target.value })}
            className={FIELD_CLS}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#374151]">College Vision</label>
          <textarea
            rows={2}
            value={form.vision}
            onChange={(e) => setForm({ ...form, vision: e.target.value })}
            className={FIELD_CLS}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#374151]">College Mission</label>
          <textarea
            rows={2}
            value={form.mission}
            onChange={(e) => setForm({ ...form, mission: e.target.value })}
            className={FIELD_CLS}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#374151]">Admissions Banner Text</label>
          <input
            type="text"
            value={form.admissionStatus}
            onChange={(e) => setForm({ ...form, admissionStatus: e.target.value })}
            className={FIELD_CLS}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#374151]">WhatsApp Number</label>
          <input
            type="text"
            value={form.whatsappNumber}
            onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            className={`${FIELD_CLS} font-mono`}
          />
        </div>
      </div>
    </form>
  );
}

// --- Photo Gallery Manager ---
export function GalleryManager({
  items,
  onReload,
}: {
  items: GalleryItem[];
  onReload: () => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [album, setAlbum] = useState('Campus');
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [eventDate, setEventDate] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 110 * 1024) {
      setUploadError('Please select an image under 110 KB or paste an external image URL.');
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim()) {
      setUploadError('Please provide an image URL or upload an image file.');
      return;
    }
    setUploadError(null);
    setSaving(true);
    try {
      await saveGalleryItem({ title, album, caption, imageUrl, eventDate });
      setTitle('');
      setCaption('');
      setImageUrl('');
      await onReload();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className={CARD_CLS}>
        <h3 className="font-display text-lg font-bold text-[#111827]">
          Upload Gallery Photograph
        </h3>
        {uploadError && (
          <div className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {uploadError}
          </div>
        )}
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Photograph Title"
            className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827] focus:border-[#D94E1F] focus:outline-none"
          />
          <select
            value={album}
            onChange={(e) => setAlbum(e.target.value)}
            className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827] focus:border-[#D94E1F] focus:outline-none"
          >
            <option value="Campus">Campus</option>
            <option value="Classrooms & Labs">Classrooms &amp; Labs</option>
            <option value="Teachers & Staff">Teachers &amp; Staff</option>
            <option value="Annual Functions">Annual Functions</option>
            <option value="Sports Events">Sports Events</option>
            <option value="Educational Activities">Educational Activities</option>
            <option value="Student Achievements">Student Achievements</option>
          </select>
          <input
            type="date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 font-mono text-xs text-[#111827] focus:border-[#D94E1F] focus:outline-none"
          />
          <input
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Paste Image URL or upload file ->"
            className="sm:col-span-2 rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827] focus:border-[#D94E1F] focus:outline-none"
          />
          <input
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="rounded-lg border border-[#D1D5DB] bg-[#FAF9F7] px-2 py-1.5 text-xs text-[#374151]"
          />
          <input
            type="text"
            required
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Event caption..."
            className="sm:col-span-2 rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827] focus:border-[#D94E1F] focus:outline-none"
          />
          <button type="submit" disabled={saving} className={BTN_ORANGE}>
            {saving ? 'Uploading...' : 'Add to Gallery'}
          </button>
        </div>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className="overflow-hidden rounded-2xl border border-[#EAE3DA] bg-white shadow-xs">
            <ResilientImage src={item.imageUrl} alt={item.title} className="h-44 w-full object-cover" />
            <div className="p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[#D94E1F]">
                <span>{item.album}</span>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteGalleryItem(item.id);
                    await onReload();
                  }}
                  className="text-[#6B7280] hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1 font-display text-sm font-bold text-[#111827]">{item.title}</p>
              <p className="mt-1 text-xs text-[#6B7280]">{item.caption}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Notices & Branch Manager ---
export function NoticesAndBranchesManager({
  notices,
  branches,
  inquiries,
  onReload,
  onOpenInquiries,
}: {
  notices: Notice[];
  branches: Branch[];
  inquiries: Inquiry[];
  onReload: () => Promise<void>;
  onOpenInquiries?: () => void;
}) {
  const [nTitle, setNTitle] = useState('');
  const [nCategory, setNCategory] = useState('Admissions');
  const [nSummary, setNSummary] = useState('');
  const [nPinned, setNPinned] = useState(true);

  const [bName, setBName] = useState('');
  const [bCity, setBCity] = useState('');
  const [bRegion, setBRegion] = useState('Central Punjab');
  const [bAddress, setBAddress] = useState('');
  const [bPhone, setBPhone] = useState('');
  const [bLat, setBLat] = useState('30.66');
  const [bLng, setBLng] = useState('73.11');

  const handleAddNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveNotice({
      title: nTitle,
      category: nCategory,
      summary: nSummary,
      publishedDate: new Date().toISOString().slice(0, 10),
      pinned: nPinned,
    });
    setNTitle('');
    setNSummary('');
    await onReload();
  };

  const handleAddBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveBranch({
      name: bName,
      city: bCity,
      region: bRegion,
      address: bAddress,
      phone: bPhone,
      lat: Number(bLat) || 30.66,
      lng: Number(bLng) || 73.11,
      mapX: 55,
      mapY: 50,
    });
    setBName('');
    setBCity('');
    setBAddress('');
    setBPhone('');
    await onReload();
  };

  return (
    <div className="space-y-8">
      {/* Quick jump to Admissions & Inquiries */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D94E1F]/30 bg-[#FFF4EE] p-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#B83B14]">
            Student Admissions &amp; Inquiries ({inquiries.length})
          </p>
          <p className="mt-1 text-xs text-[#7C2D12]">
            {inquiries.filter((i) => i.status === 'pending').length} pending application(s) waiting for Admin follow-up via WhatsApp, Call, Email, or direct Section Enrollment.
          </p>
        </div>
        {onOpenInquiries && (
          <button type="button" onClick={onOpenInquiries} className={BTN_ORANGE}>
            Open Admissions Inbox
          </button>
        )}
      </div>

      {/* Notices */}
      <div className={CARD_CLS}>
        <h3 className="font-display text-lg font-bold text-[#111827]">
          Public Notices &amp; News
        </h3>
        <form onSubmit={handleAddNotice} className="mt-4 grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            required
            value={nTitle}
            onChange={(e) => setNTitle(e.target.value)}
            placeholder="Notice Title"
            className="sm:col-span-2 rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
          />
          <input
            type="text"
            required
            value={nCategory}
            onChange={(e) => setNCategory(e.target.value)}
            placeholder="Category"
            className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
          />
          <label className="flex items-center gap-2 text-xs font-medium text-[#374151]">
            <input
              type="checkbox"
              checked={nPinned}
              onChange={(e) => setNPinned(e.target.checked)}
              className="accent-[#D94E1F]"
            />
            Priority Pin
          </label>
          <textarea
            rows={2}
            required
            value={nSummary}
            onChange={(e) => setNSummary(e.target.value)}
            placeholder="Notice details..."
            className="sm:col-span-3 rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
          />
          <button type="submit" className={BTN_ORANGE}>
            Publish Notice
          </button>
        </form>

        <div className="mt-4 space-y-2">
          {notices.map((n) => (
            <div
              key={n.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-[#EAE3DA] bg-[#FAF9F7] px-4 py-2.5 text-xs"
            >
              <div>
                <p className="font-semibold text-[#111827]">{n.title}</p>
                <p className="text-[#6B7280]">
                  {n.category} · {n.publishedDate}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await deleteNotice(n.id);
                  await onReload();
                }}
                className="text-[#6B7280] hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Concordia Branches */}
      <div className={CARD_CLS}>
        <h3 className="font-display text-lg font-bold text-[#111827]">
          Concordia Branch Locations Manager
        </h3>
        <form onSubmit={handleAddBranch} className="mt-4 grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={bName}
            onChange={(e) => setBName(e.target.value)}
            placeholder="Branch Name"
            className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
          />
          <input
            type="text"
            required
            value={bCity}
            onChange={(e) => setBCity(e.target.value)}
            placeholder="City (e.g., Okara)"
            className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
          />
          <input
            type="text"
            value={bRegion}
            onChange={(e) => setBRegion(e.target.value)}
            placeholder="Region"
            className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
          />
          <input
            type="text"
            required
            value={bAddress}
            onChange={(e) => setBAddress(e.target.value)}
            placeholder="Full Address"
            className="sm:col-span-2 rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
          />
          <input
            type="text"
            required
            value={bPhone}
            onChange={(e) => setBPhone(e.target.value)}
            placeholder="Phone"
            className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 font-mono text-xs text-[#111827]"
          />
          <input
            type="text"
            value={bLat}
            onChange={(e) => setBLat(e.target.value)}
            placeholder="Latitude"
            className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 font-mono text-xs text-[#111827]"
          />
          <input
            type="text"
            value={bLng}
            onChange={(e) => setBLng(e.target.value)}
            placeholder="Longitude"
            className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 font-mono text-xs text-[#111827]"
          />
          <button type="submit" className={BTN_ORANGE}>
            <Plus className="h-3.5 w-3.5" />
            Add Branch
          </button>
        </form>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {branches.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-[#EAE3DA] bg-[#FAF9F7] px-4 py-2.5 text-xs"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-[#111827]">{b.name}</p>
                <p className="truncate text-[#6B7280]">
                  {b.city} · {b.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await deleteBranch(b.id);
                  await onReload();
                }}
                className="text-[#6B7280] hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// --- Student Admissions & Contact Applications Inbox ---
function normalizePakWhatsAppDigits(rawPhone: string): string {
  const digits = rawPhone.replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0092')) return digits.slice(2);
  if (digits.startsWith('92')) return digits;
  if (digits.startsWith('03')) return `92${digits.slice(1)}`;
  if (digits.startsWith('3') && digits.length === 10) return `92${digits}`;
  return digits;
}

function formatInquiryDate(createdAt: unknown): string {
  if (!createdAt || typeof createdAt !== 'object') return 'Just now';
  const maybe = createdAt as { toDate?: () => Date; seconds?: number };
  let date: Date | null = null;
  if (typeof maybe.toDate === 'function') {
    date = maybe.toDate();
  } else if (typeof maybe.seconds === 'number') {
    date = new Date(maybe.seconds * 1000);
  }
  if (!date || Number.isNaN(date.getTime())) return 'Recently submitted';
  return date.toLocaleString('en-PK', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AdmissionInquiriesManager({
  inquiries,
  sections,
  onReload,
}: {
  inquiries: Inquiry[];
  sections: Section[];
  onReload: () => Promise<void>;
}) {
  const [statusFilter, setStatusFilter] = useState<'all' | Inquiry['status']>('all');
  const [searchText, setSearchText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [enrollingInq, setEnrollingInq] = useState<Inquiry | null>(null);
  const [enrollRollNo, setEnrollRollNo] = useState('');
  const [enrollSectionId, setEnrollSectionId] = useState(sections[0]?.id || 'sec_1y_i1');
  const [enrollPasscode, setEnrollPasscode] = useState('pass101');
  const [enrollingBusy, setEnrollingBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      all: inquiries.length,
      pending: inquiries.filter((i) => i.status === 'pending').length,
      reviewed: inquiries.filter((i) => i.status === 'reviewed').length,
      admitted: inquiries.filter((i) => i.status === 'admitted').length,
      archived: inquiries.filter((i) => i.status === 'archived').length,
    }),
    [inquiries],
  );

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (statusFilter !== 'all' && inq.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inq.applicantName.toLowerCase().includes(q) ||
        (inq.guardianName || '').toLowerCase().includes(q) ||
        inq.phone.toLowerCase().includes(q) ||
        (inq.email || '').toLowerCase().includes(q) ||
        (inq.program || '').toLowerCase().includes(q) ||
        (inq.branch || '').toLowerCase().includes(q)
      );
    });
  }, [inquiries, statusFilter, searchText]);

  const handleCopyPhone = async (id: string, phone: string) => {
    try {
      await navigator.clipboard?.writeText(phone);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard blocked in restricted context; tel:/WhatsApp links remain active
    }
  };

  const openEnrollForm = (inq: Inquiry) => {
    const matchingSection =
      sections.find(
        (s) =>
          (!inq.year || s.year === inq.year) &&
          (!inq.program ||
            inq.program.toLowerCase().includes(s.stream.toLowerCase()) ||
            s.stream.toLowerCase().includes(inq.program.replace('F.Sc ', '').toLowerCase())),
      ) ||
      sections.find((s) => !inq.year || s.year === inq.year) ||
      sections[0];

    setEnrollingInq(inq);
    setEnrollSectionId(matchingSection?.id || 'sec_1y_i1');
    setEnrollRollNo(`SWL-${Math.floor(300 + Math.random() * 699)}`);
    setEnrollPasscode('concordia101');
    setStatusMessage(null);
  };

  const handleQuickEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollingInq) return;
    const sec = sections.find((s) => s.id === enrollSectionId) || sections[0];
    if (!sec) return;

    setEnrollingBusy(true);
    try {
      await saveStudentWithCredential(
        {
          studentCode: enrollRollNo.trim().toUpperCase(),
          rollNo: enrollRollNo.trim().toUpperCase(),
          name: enrollingInq.applicantName,
          guardianName: enrollingInq.guardianName || '',
          year: sec.year,
          sectionId: sec.id,
          sectionName: sec.name,
          stream: enrollingInq.program || sec.stream,
          phone: enrollingInq.phone,
          email: enrollingInq.email || '',
          address: enrollingInq.branch || '',
          admissionDate: new Date().toISOString().slice(0, 10),
          status: 'active',
        },
        enrollPasscode,
      );
      await updateInquiryStatus(enrollingInq.id, 'admitted');
      setStatusMessage(
        `${enrollingInq.applicantName} has been enrolled into ${sec.year} · ${sec.name} (Roll No: ${enrollRollNo.trim().toUpperCase()}) and marked as Admitted.`,
      );
      setEnrollingInq(null);
      await onReload();
    } finally {
      setEnrollingBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className={CARD_CLS}>
        <div className="flex flex-col justify-between gap-4 border-b border-[#EAE3DA] pb-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D94E1F]">
              Admissions Desk &amp; Student Follow-Up
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-[#111827]">
              Student Admission Applications &amp; Contact Inquiries ({inquiries.length})
            </h3>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              Every application or message submitted from the public Admissions &amp; Contact page appears here live. Contact applicants directly via WhatsApp, Call, or Email, or enroll them straight into a class section.
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search name, phone, stream..."
              className="w-full rounded-lg border border-[#D1D5DB] bg-white py-2 pl-9 pr-3 text-xs text-[#111827] focus:border-[#D94E1F] focus:outline-none"
            />
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'pending', label: `Pending (${counts.pending})` },
              { id: 'reviewed', label: `Contacted / Reviewed (${counts.reviewed})` },
              { id: 'admitted', label: `Admitted (${counts.admitted})` },
              { id: 'archived', label: `Archived (${counts.archived})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-[#D94E1F] text-white'
                  : 'border border-[#EAE3DA] bg-[#FAF9F7] text-[#374151] hover:border-[#D94E1F]/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {statusMessage && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Quick Enroll Modal / Inline Form */}
        {enrollingInq && (
          <form
            onSubmit={handleQuickEnroll}
            className="mt-5 rounded-xl border border-[#D94E1F]/40 bg-[#FFF4EE] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D94E1F]/20 pb-2.5">
              <p className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-[#9A3412]">
                <GraduationCap className="h-4 w-4" />
                Enroll Applicant: {enrollingInq.applicantName} ({enrollingInq.phone})
              </p>
              <button
                type="button"
                onClick={() => setEnrollingInq(null)}
                className="text-xs font-semibold text-[#6B7280] hover:text-[#111827]"
              >
                Cancel
              </button>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#374151]">
                  Assign Roll No *
                </label>
                <input
                  type="text"
                  required
                  value={enrollRollNo}
                  onChange={(e) => setEnrollRollNo(e.target.value)}
                  placeholder="e.g., SWL-305"
                  className={FIELD_CLS}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#374151]">
                  Assign Class &amp; Section *
                </label>
                <select
                  value={enrollSectionId}
                  onChange={(e) => setEnrollSectionId(e.target.value)}
                  className={FIELD_CLS}
                >
                  {sections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.year} · {s.name} ({s.stream})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#374151]">
                  Student Portal Passcode *
                </label>
                <input
                  type="text"
                  required
                  value={enrollPasscode}
                  onChange={(e) => setEnrollPasscode(e.target.value)}
                  className={`${FIELD_CLS} font-mono`}
                />
              </div>
            </div>

            <div className="mt-3 flex justify-end">
              <button type="submit" disabled={enrollingBusy} className={BTN_ORANGE}>
                <UserPlus className="h-3.5 w-3.5" />
                {enrollingBusy ? 'Enrolling...' : 'Confirm Enrollment & Mark Admitted'}
              </button>
            </div>
          </form>
        )}

        {/* Applications List */}
        <div className="mt-5 space-y-4">
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#EAE3DA] bg-[#FAF9F7] py-10 text-center">
              <p className="font-display text-sm font-bold text-[#111827]">
                No admission applications found
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                When students submit the Admission Form or Contact Inquiry on the public website, their full contact card will appear here.
              </p>
            </div>
          ) : (
            filtered.map((inq) => {
              const waDigits = normalizePakWhatsAppDigits(inq.phone);
              const waMessage = encodeURIComponent(
                `Assalam-o-Alaikum ${inq.applicantName}, this is Concordia College Sahiwal Admissions Office regarding your ${
                  inq.type === 'admission_application'
                    ? `${inq.year || ''} ${inq.program || ''} admission application`
                    : 'campus inquiry'
                } (Ref: ${inq.id}).`,
              );
              const waHref = waDigits ? `https://wa.me/${waDigits}?text=${waMessage}` : '';
              const telHref = `tel:${inq.phone.replace(/[^0-9+]/g, '')}`;
              const mailSubject = encodeURIComponent(
                `Concordia College Sahiwal — Follow-up on your ${inq.type === 'admission_application' ? 'Admission Application' : 'Inquiry'} (${inq.id})`,
              );
              const mailBody = encodeURIComponent(
                `Assalam-o-Alaikum ${inq.applicantName},\n\nThank you for applying to Concordia College Sahiwal${inq.program ? ` for ${inq.year || ''} ${inq.program}` : ''}.\n\nPlease visit the campus or reply with your preferred time so our Admissions Counselor can guide you.\n\nRegards,\nAdmissions Office — Concordia College Sahiwal`,
              );

              return (
                <article
                  key={inq.id}
                  className={`rounded-2xl border p-5 text-xs transition-all ${
                    inq.status === 'pending'
                      ? 'border-[#D94E1F]/35 bg-gradient-to-br from-white to-[#FFF8F4]'
                      : 'border-[#EAE3DA] bg-[#FAF9F7]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EAE3DA] pb-3.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold text-[#111827]">
                          {inq.applicantName}
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            inq.type === 'admission_application'
                              ? 'bg-[#FFF4EE] text-[#B83B14] border border-[#D94E1F]/25'
                              : 'bg-white text-[#4B5563] border border-[#EAE3DA]'
                          }`}
                        >
                          {inq.type === 'admission_application' ? 'Admission Application' : 'Contact Inquiry'}
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            inq.status === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : inq.status === 'admitted'
                              ? 'bg-emerald-100 text-emerald-800'
                              : inq.status === 'reviewed'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-gray-200 text-gray-700'
                          }`}
                        >
                          {inq.status}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#6B7280]">
                        {inq.guardianName ? `Father / Guardian: ${inq.guardianName} · ` : ''}
                        Ref: <span className="font-mono font-semibold text-[#374151]">{inq.id}</span> ·{' '}
                        {formatInquiryDate(inq.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={inq.status}
                        onChange={async (e) => {
                          await updateInquiryStatus(inq.id, e.target.value as Inquiry['status']);
                          await onReload();
                        }}
                        className="rounded-lg border border-[#D1D5DB] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111827]"
                      >
                        <option value="pending">Pending</option>
                        <option value="reviewed">Contacted / Reviewed</option>
                        <option value="admitted">Admitted</option>
                        <option value="archived">Archived</option>
                      </select>

                      {inq.status !== 'admitted' && (
                        <button
                          type="button"
                          onClick={() => openEnrollForm(inq)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#D94E1F] bg-white px-2.5 py-1.5 text-xs font-bold text-[#B83B14] hover:bg-[#D94E1F] hover:text-white transition-colors"
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                          Enroll Student
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={async () => {
                          await deleteInquiry(inq.id);
                          await onReload();
                        }}
                        aria-label={`Delete inquiry from ${inq.applicantName}`}
                        className="rounded-lg border border-[#EAE3DA] bg-white p-1.5 text-[#6B7280] hover:border-red-300 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Academic & Campus Metadata Grid */}
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-lg border border-[#EAE3DA] bg-white px-3 py-2">
                      <p className="text-[10px] uppercase tracking-wider text-[#6B7280]">Phone / WhatsApp</p>
                      <p className="mt-0.5 font-mono font-bold text-[#111827]">{inq.phone}</p>
                    </div>
                    <div className="rounded-lg border border-[#EAE3DA] bg-white px-3 py-2">
                      <p className="text-[10px] uppercase tracking-wider text-[#6B7280]">Class &amp; Stream</p>
                      <p className="mt-0.5 font-semibold text-[#D94E1F]">
                        {[inq.year, inq.program].filter(Boolean).join(' · ') || 'General Inquiry'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#EAE3DA] bg-white px-3 py-2">
                      <p className="text-[10px] uppercase tracking-wider text-[#6B7280]">Matric Marks / %</p>
                      <p className="mt-0.5 font-mono font-semibold text-[#111827]">
                        {inq.matricMarks || '—'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#EAE3DA] bg-white px-3 py-2">
                      <p className="text-[10px] uppercase tracking-wider text-[#6B7280]">Campus Branch</p>
                      <p className="mt-0.5 truncate font-semibold text-[#111827]">
                        {inq.branch || 'Sahiwal Flagship'}
                      </p>
                    </div>
                  </div>

                  {inq.email && (
                    <p className="mt-2.5 text-xs text-[#4B5563]">
                      <span className="font-semibold text-[#111827]">Email: </span>
                      {inq.email}
                    </p>
                  )}

                  {inq.message && (
                    <div className="mt-2.5 rounded-lg border border-[#EAE3DA] bg-white p-3 text-xs leading-relaxed text-[#374151]">
                      <span className="font-semibold text-[#111827]">Notes / Message: </span>
                      {inq.message}
                    </div>
                  )}

                  {/* Direct Contact Action Bar */}
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#EAE3DA] pt-3">
                    <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                      Contact Student:
                    </span>
                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    )}
                    <a
                      href={telHref}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#D94E1F] px-3 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#B83B14]"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call Now
                    </a>
                    {inq.email && (
                      <a
                        href={`mailto:${inq.email}?subject=${mailSubject}&body=${mailBody}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#D94E1F]/40 bg-white px-3 py-1.5 text-xs font-semibold text-[#B83B14] transition-colors hover:bg-[#FFF4EE]"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Send Email
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopyPhone(inq.id, inq.phone)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE3DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#374151] hover:border-[#D94E1F]/50"
                    >
                      {copiedId === inq.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Phone
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

// --- SQL Schema, RLS & Deployment Guide Reference ---
const POSTGRES_RLS_SQL = `-- Concordia College Sahiwal — Complete PostgreSQL + RLS Reference Schema
CREATE TYPE app_role AS ENUM ('super_admin', 'admin', 'teacher', 'incharge', 'result_editor', 'student');

CREATE TABLE sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  year TEXT NOT NULL CHECK (year IN ('1st Year', '2nd Year')),
  name TEXT NOT NULL,
  stream TEXT NOT NULL,
  incharge_id UUID,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_uid UUID UNIQUE,
  student_code TEXT UNIQUE NOT NULL,
  roll_no TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  section_id UUID NOT NULL REFERENCES sections(id),
  phone TEXT,
  admission_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attendance_date DATE NOT NULL,
  section_id UUID NOT NULL REFERENCES sections(id),
  student_id UUID NOT NULL REFERENCES students(id),
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'leave')),
  marked_by UUID NOT NULL,
  UNIQUE (attendance_date, student_id)
);

CREATE TABLE section_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID NOT NULL REFERENCES sections(id),
  sender_uid UUID NOT NULL,
  message_type TEXT NOT NULL CHECK (message_type IN ('text', 'photo', 'file', 'link', 'announcement')),
  body TEXT NOT NULL,
  attachment_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE section_messages ENABLE ROW LEVEL SECURITY;

-- Strict Section Isolation Policy
CREATE POLICY "Students read own section messages" ON section_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM students s WHERE s.auth_uid = auth.uid() AND s.section_id = section_messages.section_id
    )
  );
`;

export function SqlAndDeployReference() {
  const handleDownloadSql = () => {
    const blob = new Blob([POSTGRES_RLS_SQL], { type: 'text/sql;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'concordia_college_schema_rls.sql';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 rounded-2xl border border-[#EAE3DA] bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE3DA] pb-4">
        <div className="flex items-center gap-2.5">
          <Code2 className="h-5 w-5 text-[#D94E1F]" />
          <div>
            <h3 className="font-display text-lg font-bold text-[#111827]">
              Database SQL, Security &amp; Deployment Blueprint
            </h3>
            <p className="text-xs text-[#6B7280]">
              Live cloud database is active on Firebase Firestore with hardened Role &amp; Section Security Rules. Reference SQL &amp; GitHub Pages setup included below.
            </p>
          </div>
        </div>
        <button type="button" onClick={handleDownloadSql} className={BTN_ORANGE}>
          <Download className="h-3.5 w-3.5" />
          Download SQL Blueprint
        </button>
      </div>

      <pre className="max-h-72 overflow-auto rounded-lg border border-[#EAE3DA] bg-[#FAF9F7] p-4 font-mono text-xs text-[#1F2937]">
        {POSTGRES_RLS_SQL}
      </pre>

      <div className="grid gap-4 text-xs text-[#374151] sm:grid-cols-2">
        <div className="rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] p-4">
          <h4 className="font-bold text-[#B83B14]">Authorized Super Admins &amp; Starter Credentials</h4>
          <ul className="mt-2 space-y-1 font-mono text-[11px] text-[#4B5563]">
            <li>Super Admin: Authorized Super Admin Google Account</li>
            <li>Admin Desk: College Admin Desk · ID: ADM-101 · Pass: admin101</li>
            <li>Class Incharge (2nd Yr K1 &amp; K2): Mr. Imtiaz · ID: INC-101 · Pass: concordia101</li>
            <li>Additional Teachers: Add or remove anytime in Teachers &amp; Staff tab</li>
            <li>Sample Student (1st Yr I1): Hamza Tariq · Roll: SWL-101 · Pass: pass101</li>
          </ul>
        </div>
        <div className="rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] p-4">
          <h4 className="font-bold text-[#B83B14]">GitHub Pages Static Deployment</h4>
          <ol className="mt-2 list-inside list-decimal space-y-1 text-[#4B5563]">
            <li>Run <code className="font-semibold text-[#111827]">npm run build</code> to generate the production <code className="font-semibold text-[#111827]">dist/</code> bundle.</li>
            <li>Set <code className="font-semibold text-[#111827]">base: &apos;./&apos;</code> in <code className="font-semibold text-[#111827]">vite.config.ts</code> if hosting on a project subpath.</li>
            <li>Add your GitHub Pages domain to Firebase Console → Authentication → Authorized Domains.</li>
            <li>Deploy <code className="font-semibold text-[#111827]">dist/</code> via GitHub Actions or <code className="font-semibold text-[#111827]">gh-pages</code>.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
