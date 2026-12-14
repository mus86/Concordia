import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  Edit3,
  Eye,
  Folder,
  FolderOpen,
  KeyRound,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  deleteSection,
  deleteStaffPublic,
  deleteStaffRecord,
  deleteStudent,
  fetchStaffPublic,
  resetCredentialClaim,
  saveSection,
  saveStaffPublic,
  saveStaffWithCredential,
  saveStudentWithCredential,
  syncOfficialClassesAndFaculty,
} from '../services/collegeService';
import type {
  AttendanceRecord,
  ResultRecord,
  Section,
  StaffPublic,
  StaffRecord,
  StudentRecord,
} from '../types/college';

const INPUT_CLS =
  'mt-1 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827] focus:border-[#D94E1F] focus:outline-none';
const CARD_CLS = 'rounded-2xl border border-[#EAE3DA] bg-white p-5 shadow-xs';
const BTN_PRIMARY =
  'inline-flex items-center gap-1.5 rounded-lg bg-[#D94E1F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#B83B14] disabled:opacity-50';

// --- Luxury SVG Dashboard Charts ---
export function AdminAnalyticsCharts({
  sections,
  students,
  attendance,
  results,
}: {
  sections: Section[];
  students: StudentRecord[];
  attendance: AttendanceRecord[];
  results: ResultRecord[];
}) {
  const year1Count = students.filter((s) => s.year === '1st Year').length;
  const year2Count = students.filter((s) => s.year === '2nd Year').length;

  const attCounts = useMemo(() => {
    const present = attendance.filter((a) => a.status === 'present').length;
    const late = attendance.filter((a) => a.status === 'late').length;
    const absent = attendance.filter((a) => a.status === 'absent').length;
    const leave = attendance.filter((a) => a.status === 'leave').length;
    const total = Math.max(1, present + late + absent + leave);
    return { present, late, absent, leave, total };
  }, [attendance]);

  const sectionBars = useMemo(() => {
    return sections.slice(0, 8).map((sec) => {
      const count = students.filter((s) => s.sectionId === sec.id).length;
      return { label: `${sec.year === '1st Year' ? '1Y' : '2Y'} ${sec.name}`, count };
    });
  }, [sections, students]);

  const maxBar = Math.max(1, ...sectionBars.map((b) => b.count));

  const presentPct = Math.round((attCounts.present / attCounts.total) * 100);
  const avgScore =
    results.length > 0
      ? (results.reduce((sum, r) => sum + r.percentage, 0) / results.length).toFixed(1)
      : '0.0';

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const presentDash = (presentPct / 100) * circumference;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Section Enrollment Bar Chart */}
      <div className="rounded-2xl border border-[#EAE3DA] bg-white p-5 shadow-xs lg:col-span-7">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#D94E1F]">
              Section Distribution
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-[#111827]">
              1st Year ({year1Count}) vs 2nd Year ({year2Count}) Enrollment
            </h3>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#6B7280]">
            {students.length} Total Students
          </span>
        </div>

        <div className="mt-6 space-y-3">
          {sectionBars.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#6B7280]">
              Create sections and enroll students to view distribution.
            </p>
          ) : (
            sectionBars.map((bar) => (
              <div key={bar.label} className="grid grid-cols-12 items-center gap-3 text-xs">
                <span className="col-span-4 truncate font-medium text-[#374151]">{bar.label}</span>
                <div className="col-span-7 h-3 overflow-hidden rounded bg-[#FAF9F7] border border-[#EAE3DA]">
                  <div
                    className="h-full rounded bg-gradient-to-r from-[#D94E1F] to-[#F97316]"
                    style={{ width: `${Math.max(8, (bar.count / maxBar) * 100)}%` }}
                  />
                </div>
                <span className="col-span-1 text-right font-mono font-bold tabular-nums text-[#D94E1F]">
                  {bar.count}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Attendance & Result Donut */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#EAE3DA] bg-white p-5 shadow-xs lg:col-span-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#D94E1F]">
            Campus Standing
          </p>
          <h3 className="mt-1 font-display text-lg font-bold text-[#111827]">
            Attendance &amp; Academic Average
          </h3>
        </div>

        <div className="my-4 flex items-center gap-6">
          <svg width="116" height="116" viewBox="0 0 116 116" className="shrink-0">
            <circle
              cx="58"
              cy="58"
              r={radius}
              fill="none"
              stroke="#F3ECE3"
              strokeWidth="10"
            />
            <circle
              cx="58"
              cy="58"
              r={radius}
              fill="none"
              stroke="#D94E1F"
              strokeWidth="10"
              strokeDasharray={`${presentDash} ${circumference}`}
              strokeLinecap="round"
              transform="rotate(-90 58 58)"
            />
            <text
              x="58"
              y="55"
              textAnchor="middle"
              className="fill-[#111827] font-mono text-lg font-bold"
            >
              {presentPct}%
            </text>
            <text
              x="58"
              y="72"
              textAnchor="middle"
              className="fill-[#6B7280] text-[9px]"
            >
              Present
            </text>
          </svg>

          <dl className="flex-1 space-y-2 text-xs">
            <div className="flex justify-between">
              <dt className="text-[#6B7280]">Present Marks</dt>
              <dd className="font-mono font-semibold tabular-nums text-emerald-600">{attCounts.present}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6B7280]">Late Arrivals</dt>
              <dd className="font-mono font-semibold tabular-nums text-amber-600">{attCounts.late}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6B7280]">Absent / Leave</dt>
              <dd className="font-mono font-semibold tabular-nums text-red-600">
                {attCounts.absent + attCounts.leave}
              </dd>
            </div>
            <div className="flex justify-between border-t border-[#EAE3DA] pt-2">
              <dt className="font-medium text-[#374151]">Avg Exam Score</dt>
              <dd className="font-mono font-bold tabular-nums text-[#D94E1F]">{avgScore}%</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

// --- Student Manager ---
export function StudentManager({
  sections,
  students,
  attendance,
  results,
  onReload,
}: {
  sections: Section[];
  students: StudentRecord[];
  attendance: AttendanceRecord[];
  results: ResultRecord[];
  onReload: () => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState<'All' | '1st Year' | '2nd Year'>('All');
  const [sectionFilter, setSectionFilter] = useState('All');
  const [editing, setEditing] = useState<StudentRecord | null>(null);
  const [inspectStudent, setInspectStudent] = useState<StudentRecord | null>(null);

  const [name, setName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [sectionId, setSectionId] = useState(sections[0]?.id || '');
  const [stream, setStream] = useState('F.Sc Pre-Medical');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [passcode, setPasscode] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (sections.length > 0 && !sections.some((s) => s.id === sectionId)) {
      setSectionId(sections[0].id);
    }
  }, [sections, sectionId]);

  const filtered = useMemo(() => {
    return students.filter((st) => {
      const mYear = yearFilter === 'All' || st.year === yearFilter;
      const mSec = sectionFilter === 'All' || st.sectionId === sectionFilter;
      const q = search.trim().toLowerCase();
      const mSearch =
        !q ||
        st.name.toLowerCase().includes(q) ||
        st.rollNo.toLowerCase().includes(q) ||
        st.studentCode.toLowerCase().includes(q);
      return mYear && mSec && mSearch;
    });
  }, [students, yearFilter, sectionFilter, search]);

  const startNew = () => {
    setEditing(null);
    setName('');
    setRollNo(`SWL-${Math.floor(100 + Math.random() * 899)}`);
    setGuardianName('');
    setSectionId(sections[0]?.id || '');
    setStream('F.Sc Pre-Medical');
    setPhone('');
    setEmail('');
    setAddress('');
    setPhotoUrl('');
    setPasscode('pass123');
  };

  const startEdit = (st: StudentRecord) => {
    setEditing(st);
    setName(st.name);
    setRollNo(st.rollNo);
    setGuardianName(st.guardianName || '');
    setSectionId(st.sectionId);
    setStream(st.stream || 'F.Sc Pre-Medical');
    setPhone(st.phone || '');
    setEmail(st.email || '');
    setAddress(st.address || '');
    setPhotoUrl(st.photoUrl || '');
    setPasscode('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const sec = sections.find((s) => s.id === sectionId) || sections[0];
    if (!sec) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      await saveStudentWithCredential(
        {
          id: editing?.id,
          studentCode: editing?.studentCode || rollNo.toUpperCase(),
          rollNo,
          name,
          guardianName,
          year: sec.year,
          sectionId: sec.id,
          sectionName: sec.name,
          stream: stream || sec.stream,
          phone,
          email,
          address,
          admissionDate: editing?.admissionDate || new Date().toISOString().slice(0, 10),
          photoUrl,
          status: editing?.status || 'active',
        },
        passcode || undefined,
      );
      const savedName = name;
      startNew();
      await onReload();
      setStatusMsg(`Student "${savedName}" saved to ${sec.year} · ${sec.name}.`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Add / Edit Student Form */}
      <form onSubmit={handleSave} className={CARD_CLS}>
        <div className="flex items-center justify-between border-b border-[#EAE3DA] pb-3">
          <h3 className="font-display text-lg font-bold text-[#111827]">
            {editing ? `Edit Student — ${editing.rollNo}` : 'Enroll New Student'}
          </h3>
          {editing && (
            <button type="button" onClick={startNew} className="text-xs font-semibold text-[#D94E1F] hover:underline">
              Cancel Edit
            </button>
          )}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-[#374151]">Full Name *</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={INPUT_CLS} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151]">Roll Number *</label>
            <input type="text" required value={rollNo} onChange={(e) => setRollNo(e.target.value)} placeholder="SWL-109" className={`${INPUT_CLS} font-mono`} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151]">Assign Year &amp; Section *</label>
            <select
              value={sectionId}
              onChange={(e) => {
                const nextId = e.target.value;
                setSectionId(nextId);
                const found = sections.find((s) => s.id === nextId);
                if (found && !editing) {
                  setStream(found.stream);
                }
              }}
              className={INPUT_CLS}
            >
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.year} · {s.name} ({s.stream})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151]">Guardian Name</label>
            <input type="text" value={guardianName} onChange={(e) => setGuardianName(e.target.value)} className={INPUT_CLS} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151]">Contact Phone</label>
            <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className={`${INPUT_CLS} font-mono`} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151]">
              Portal Passcode {editing ? '(leave blank to keep)' : '*'}
            </label>
            <input type="text" required={!editing} value={passcode} onChange={(e) => setPasscode(e.target.value)} placeholder="e.g., pass109" className={`${INPUT_CLS} font-mono`} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151]">Academic Stream</label>
            <input type="text" value={stream} onChange={(e) => setStream(e.target.value)} className={INPUT_CLS} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151]">Address</label>
            <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className={INPUT_CLS} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151]">Photo URL (Optional)</label>
            <input type="text" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="https://..." className={INPUT_CLS} />
          </div>
        </div>

        <button type="submit" disabled={saving || sections.length === 0} className={`mt-4 ${BTN_PRIMARY}`}>
          <Plus className="h-3.5 w-3.5" />
          {saving ? 'Saving...' : editing ? 'Update Student Record' : 'Add Student'}
        </button>
      </form>

      {/* Search & Directory Table */}
      <div className={CARD_CLS}>
        {statusMsg && (
          <div className="mb-3 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900">
            {statusMsg}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student name or roll number..."
              className="w-full rounded-lg border border-[#D1D5DB] bg-white py-2 pl-9 pr-3 text-xs text-[#111827] focus:border-[#D94E1F] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value as 'All' | '1st Year' | '2nd Year')}
              className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
            >
              <option value="All">All Years</option>
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
            </select>
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
            >
              <option value="All">All Sections</option>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.year} · {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#EAE3DA] uppercase text-[#6B7280]">
                <th className="py-2.5 pr-3">Roll No</th>
                <th className="px-3 py-2.5">Name</th>
                <th className="px-3 py-2.5">Year &amp; Section</th>
                <th className="px-3 py-2.5">Stream</th>
                <th className="px-3 py-2.5">Phone</th>
                <th className="py-2.5 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE3DA]">
              {filtered.map((st) => (
                <tr key={st.id} className="hover:bg-[#FAF9F7]">
                  <td className="py-2.5 pr-3 font-mono font-bold tabular-nums text-[#D94E1F]">{st.rollNo}</td>
                  <td className="px-3 py-2.5 font-semibold text-[#111827]">{st.name}</td>
                  <td className="px-3 py-2.5 text-[#374151]">
                    {st.year} · {st.sectionName}
                  </td>
                  <td className="px-3 py-2.5 text-[#6B7280]">{st.stream}</td>
                  <td className="px-3 py-2.5 font-mono tabular-nums text-[#6B7280]">{st.phone}</td>
                  <td className="py-2.5 pl-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setInspectStudent(st)}
                        title="View History"
                        className="text-[#D94E1F] hover:text-[#9A3412]"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(st)}
                        title="Edit Student"
                        className="text-[#4B5563] hover:text-[#111827]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await resetCredentialClaim('student', st.rollNo);
                          setStatusMsg(`Google account link reset for ${st.name} (${st.rollNo}).`);
                        }}
                        title="Reset Google Link"
                        className="text-amber-600 hover:text-amber-800"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteStudent(st.id, st.rollNo);
                          setStatusMsg(`Removed student ${st.name} (${st.rollNo}).`);
                          await onReload();
                        }}
                        title="Remove Student"
                        className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-600 hover:text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="py-6 text-center text-sm text-[#6B7280]">No matching students found.</p>
          )}
        </div>
      </div>

      {/* Student Profile & History Inspector Modal */}
      <AnimatePresence>
        {inspectStudent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setInspectStudent(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EAE3DA] bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between border-b border-[#EAE3DA] pb-4">
                <div>
                  <p className="font-mono text-xs font-bold text-[#D94E1F]">
                    {inspectStudent.studentCode} · {inspectStudent.rollNo}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-[#111827]">{inspectStudent.name}</h3>
                  <p className="text-xs text-[#6B7280]">
                    {inspectStudent.year} · {inspectStudent.sectionName} · {inspectStudent.stream}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectStudent(null)}
                  className="rounded-lg border border-[#EAE3DA] p-1.5 text-[#374151] hover:text-[#D94E1F]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid gap-3 text-xs text-[#374151] sm:grid-cols-2">
                <p><span className="text-[#6B7280]">Guardian:</span> {inspectStudent.guardianName || '—'}</p>
                <p><span className="text-[#6B7280]">Phone:</span> {inspectStudent.phone || '—'}</p>
                <p><span className="text-[#6B7280]">Admission Date:</span> {inspectStudent.admissionDate || '—'}</p>
                <p><span className="text-[#6B7280]">Address:</span> {inspectStudent.address || '—'}</p>
              </div>

              <div className="mt-5 border-t border-[#EAE3DA] pt-4">
                <h4 className="text-xs font-bold uppercase tracking-widest text-[#D94E1F]">
                  Attendance History
                </h4>
                <div className="mt-2 space-y-1 text-xs">
                  {attendance
                    .filter((a) => a.studentId === inspectStudent.id)
                    .slice(0, 8)
                    .map((a) => (
                      <div key={a.id} className="flex justify-between rounded bg-[#FAF9F7] px-3 py-1.5">
                        <span className="font-mono text-[#374151]">{a.date}</span>
                        <span className="capitalize font-semibold text-[#111827]">{a.status}</span>
                      </div>
                    ))}
                </div>
              </div>

              <div className="mt-5 border-t border-[#EAE3DA] pt-4">
                <h4 className="text-xs font-bold uppercase tracking-widest text-[#D94E1F]">
                  Results History
                </h4>
                <div className="mt-2 space-y-1 text-xs">
                  {results
                    .filter((r) => r.studentId === inspectStudent.id)
                    .map((r) => (
                      <div key={r.id} className="flex justify-between rounded bg-[#FAF9F7] px-3 py-1.5">
                        <span className="text-[#374151]">{r.examName}</span>
                        <span className="font-mono font-bold text-[#D94E1F]">
                          {r.obtainedMarks}/{r.totalMarks} ({r.percentage.toFixed(1)}% · {r.grade})
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Staff, Teachers & Result Editors Manager ---
export function StaffManager({
  sections,
  staffRecords,
  onReload,
  onRefreshPublic,
}: {
  sections: Section[];
  staffRecords: StaffRecord[];
  onReload: () => Promise<void>;
  onRefreshPublic?: () => Promise<void>;
}) {
  const [subTab, setSubTab] = useState<'portal' | 'public'>('portal');
  const [syncing, setSyncing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Portal Staff Account Form State
  const [editing, setEditing] = useState<StaffRecord | null>(null);
  const [specialId, setSpecialId] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<StaffRecord['role']>('teacher');
  const [designation, setDesignation] = useState('Lecturer');
  const [department, setDepartment] = useState('Sciences');
  const [qualification, setQualification] = useState('');
  const [phone, setPhone] = useState('');
  const [assignedSections, setAssignedSections] = useState<string[]>([]);
  const [password, setPassword] = useState('');
  const [alsoPublishPublic, setAlsoPublishPublic] = useState(true);
  const [saving, setSaving] = useState(false);

  // Public Faculty Directory State
  const [publicList, setPublicList] = useState<StaffPublic[]>([]);
  const [pubEditing, setPubEditing] = useState<StaffPublic | null>(null);
  const [pubName, setPubName] = useState('');
  const [pubDesignation, setPubDesignation] = useState('');
  const [pubDepartment, setPubDepartment] = useState('');
  const [pubQualification, setPubQualification] = useState('');
  const [pubCategory, setPubCategory] = useState<StaffPublic['category']>('faculty');
  const [pubBio, setPubBio] = useState('');
  const [pubPhotoUrl, setPubPhotoUrl] = useState('');
  const [pubSaving, setPubSaving] = useState(false);

  const loadPublicStaff = async () => {
    const rows = await fetchStaffPublic();
    setPublicList(rows);
  };

  useEffect(() => {
    loadPublicStaff();
  }, []);

  const handleSyncOfficial = async () => {
    setSyncing(true);
    setStatusMsg(null);
    try {
      await syncOfficialClassesAndFaculty();
      await Promise.all([onReload(), loadPublicStaff(), onRefreshPublic ? onRefreshPublic() : Promise.resolve()]);
      setStatusMsg(
        'Official faculty directory (Principal Irfan Ahmad, Vice Principal Mr. Imran, Class Incharge Mr. Imtiaz) and I1–I7 / K1–K7 classes synced!',
      );
    } finally {
      setSyncing(false);
    }
  };

  const toggleSection = (secId: string) => {
    setAssignedSections((prev) =>
      prev.includes(secId) ? prev.filter((id) => id !== secId) : [...prev, secId],
    );
  };

  const resetForm = () => {
    setEditing(null);
    setSpecialId('');
    setName('');
    setRole('teacher');
    setDesignation('Lecturer');
    setDepartment('Sciences');
    setQualification('');
    setPhone('');
    setAssignedSections([]);
    setPassword('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      const savedId = await saveStaffWithCredential(
        {
          id: editing?.id,
          specialId,
          name,
          role,
          designation,
          department,
          qualification,
          phone,
          assignedSections,
        },
        password || undefined,
      );
      if (alsoPublishPublic && role !== 'admin') {
        await saveStaffPublic({
          id: `pub_stf_${savedId}`,
          name: name.trim(),
          designation: designation.trim(),
          department: department.trim(),
          qualification: qualification.trim() || designation.trim(),
          category: role === 'result_editor' ? 'admin_staff' : 'faculty',
          bio: `${designation.trim()} · ${department.trim()}`,
          photoUrl: '',
        });
        await Promise.all([loadPublicStaff(), onRefreshPublic ? onRefreshPublic() : Promise.resolve()]);
      }
      const savedName = name;
      resetForm();
      await onReload();
      setStatusMsg(`Saved teacher/staff "${savedName}" (${specialId.toUpperCase()}).`);
    } finally {
      setSaving(false);
    }
  };

  const resetPublicForm = () => {
    setPubEditing(null);
    setPubName('');
    setPubDesignation('');
    setPubDepartment('');
    setPubQualification('');
    setPubCategory('faculty');
    setPubBio('');
    setPubPhotoUrl('');
  };

  const handleSavePublic = async (e: React.FormEvent) => {
    e.preventDefault();
    setPubSaving(true);
    try {
      await saveStaffPublic({
        id: pubEditing?.id,
        name: pubName,
        designation: pubDesignation,
        department: pubDepartment,
        qualification: pubQualification,
        category: pubCategory,
        bio: pubBio,
        photoUrl: pubPhotoUrl,
      });
      resetPublicForm();
      await Promise.all([loadPublicStaff(), onRefreshPublic ? onRefreshPublic() : Promise.resolve()]);
      setStatusMsg('Public Website Faculty & Staff directory updated.');
    } finally {
      setPubSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation & Official Sync Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-[#EAE3DA] bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setSubTab('portal')}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
              subTab === 'portal' ? 'bg-[#D94E1F] text-white' : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            Portal Staff Accounts ({staffRecords.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('public')}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
              subTab === 'public' ? 'bg-[#D94E1F] text-white' : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            Public Website Faculty ({publicList.length})
          </button>
        </div>

        <button
          type="button"
          disabled={syncing}
          onClick={handleSyncOfficial}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D94E1F]/40 bg-[#FFF4EE] px-4 py-2 text-xs font-semibold text-[#B83B14] hover:bg-[#D94E1F] hover:text-white disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Syncing...' : 'Sync Official Faculty & Classes'}
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
          {statusMsg}
        </div>
      )}

      {subTab === 'portal' ? (
        <>
          <form onSubmit={handleSave} className={CARD_CLS}>
            <div className="flex items-center justify-between border-b border-[#EAE3DA] pb-3">
              <h3 className="font-display text-lg font-bold text-[#111827]">
                {editing ? `Edit Staff — ${editing.specialId}` : 'Add Teacher, Incharge, Result Editor or Admin'}
              </h3>
              {editing && (
                <button type="button" onClick={resetForm} className="text-xs font-semibold text-[#D94E1F]">
                  Cancel
                </button>
              )}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-[#374151]">Special Staff ID *</label>
                <input type="text" required value={specialId} onChange={(e) => setSpecialId(e.target.value)} placeholder="e.g., INC-101, T-105, RES-102" className={`${INPUT_CLS} font-mono`} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151]">Full Name *</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Mr. Imtiaz" className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151]">Portal Role *</label>
                <select value={role} onChange={(e) => setRole(e.target.value as StaffRecord['role'])} className={INPUT_CLS}>
                  <option value="teacher">Teacher</option>
                  <option value="incharge">Class Incharge</option>
                  <option value="result_editor">Result Editor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151]">Designation</label>
                <input type="text" required value={designation} onChange={(e) => setDesignation(e.target.value)} className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151]">Department</label>
                <input type="text" required value={department} onChange={(e) => setDepartment(e.target.value)} className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151]">
                  Portal Password {editing ? '(leave blank to keep)' : '*'}
                </label>
                <input type="text" required={!editing} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Assign secure password" className={`${INPUT_CLS} font-mono`} />
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#374151]">Qualification</label>
                <input type="text" value={qualification} onChange={(e) => setQualification(e.target.value)} placeholder="e.g., M.Phil. Physics" className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151]">Contact Phone</label>
                <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className={`${INPUT_CLS} font-mono`} />
              </div>
            </div>

            <div className="mt-4">
              <p className="text-xs font-semibold text-[#374151]">Assign Sections</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {sections.map((sec) => {
                  const active = assignedSections.includes(sec.id);
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => toggleSection(sec.id)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        active
                          ? 'border-[#D94E1F] bg-[#D94E1F] text-white'
                          : 'border-[#EAE3DA] bg-[#FAF9F7] text-[#374151]'
                      }`}
                    >
                      {sec.year} · {sec.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#EAE3DA] pt-4">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#374151]">
                <input
                  type="checkbox"
                  checked={alsoPublishPublic}
                  onChange={(e) => setAlsoPublishPublic(e.target.checked)}
                  className="accent-[#D94E1F]"
                />
                Also display this Teacher on the Public Website (About &amp; Faculty page)
              </label>

              <button type="submit" disabled={saving} className={BTN_PRIMARY}>
                <KeyRound className="h-3.5 w-3.5" />
                {saving ? 'Saving...' : editing ? 'Update Teacher / Staff' : 'Add Teacher / Staff'}
              </button>
            </div>
          </form>

          <div className={CARD_CLS}>
            <h3 className="font-display text-lg font-bold text-[#111827]">
              Faculty, Incharges &amp; Result Editors
            </h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EAE3DA] uppercase text-[#6B7280]">
                    <th className="py-2.5 pr-3">Special ID</th>
                    <th className="px-3 py-2.5">Name</th>
                    <th className="px-3 py-2.5">Role</th>
                    <th className="px-3 py-2.5">Department</th>
                    <th className="px-3 py-2.5">Sections</th>
                    <th className="py-2.5 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE3DA]">
                  {staffRecords.map((st) => (
                    <tr key={st.id} className="hover:bg-[#FAF9F7]">
                      <td className="py-2.5 pr-3 font-mono font-bold text-[#D94E1F]">{st.specialId}</td>
                      <td className="px-3 py-2.5 font-semibold text-[#111827]">{st.name}</td>
                      <td className="px-3 py-2.5 capitalize font-semibold text-[#B83B14]">{st.role.replace('_', ' ')}</td>
                      <td className="px-3 py-2.5 text-[#374151]">{st.department}</td>
                      <td className="px-3 py-2.5 font-mono text-[11px] text-[#6B7280]">
                        {st.assignedSections.length} assigned
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(st);
                              setSpecialId(st.specialId);
                              setName(st.name);
                              setRole(st.role);
                              setDesignation(st.designation);
                              setDepartment(st.department);
                              setQualification(st.qualification || '');
                              setPhone(st.phone || '');
                              setAssignedSections(st.assignedSections || []);
                              setPassword('');
                            }}
                            className="text-[#4B5563] hover:text-[#111827]"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => resetCredentialClaim('staff', st.specialId)}
                            title="Reset Google Link"
                            className="text-amber-600 hover:text-amber-800"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteStaffRecord(st.id, st.specialId);
                              try {
                                await deleteStaffPublic(`pub_stf_${st.id}`);
                              } catch {
                                // Ignore if no public card was linked
                              }
                              setStatusMsg(`Removed teacher/staff "${st.name}" (${st.specialId}).`);
                              await Promise.all([
                                onReload(),
                                loadPublicStaff(),
                                onRefreshPublic ? onRefreshPublic() : Promise.resolve(),
                              ]);
                            }}
                            className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-600 hover:text-white"
                          >
                            <Trash2 className="h-3 w-3" />
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <>
          <form onSubmit={handleSavePublic} className={CARD_CLS}>
            <div className="flex items-center justify-between border-b border-[#EAE3DA] pb-3">
              <h3 className="font-display text-lg font-bold text-[#111827]">
                {pubEditing ? `Edit Public Profile — ${pubEditing.name}` : 'Add Public Faculty / Staff Card (About Page)'}
              </h3>
              {pubEditing && (
                <button type="button" onClick={resetPublicForm} className="text-xs font-semibold text-[#D94E1F]">
                  Cancel
                </button>
              )}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-[#374151]">Full Name *</label>
                <input type="text" required value={pubName} onChange={(e) => setPubName(e.target.value)} placeholder="e.g., Mr. Imtiaz" className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151]">Designation *</label>
                <input type="text" required value={pubDesignation} onChange={(e) => setPubDesignation(e.target.value)} placeholder="e.g., Class Incharge (2nd Year K1 & K2)" className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151]">Category *</label>
                <select value={pubCategory} onChange={(e) => setPubCategory(e.target.value as StaffPublic['category'])} className={INPUT_CLS}>
                  <option value="leadership">Leadership</option>
                  <option value="faculty">Faculty</option>
                  <option value="admin_staff">Administration</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151]">Department *</label>
                <input type="text" required value={pubDepartment} onChange={(e) => setPubDepartment(e.target.value)} placeholder="e.g., Pre-Medical & Pre-Engineering" className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151]">Qualification *</label>
                <input type="text" required value={pubQualification} onChange={(e) => setPubQualification(e.target.value)} placeholder="e.g., M.Phil. Sciences" className={INPUT_CLS} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151]">Portrait Photo URL (Optional)</label>
                <input type="text" value={pubPhotoUrl} onChange={(e) => setPubPhotoUrl(e.target.value)} placeholder="Leave blank for clean monogram avatar" className={INPUT_CLS} />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-[#374151]">Short Bio</label>
                <input type="text" value={pubBio} onChange={(e) => setPubBio(e.target.value)} placeholder="Brief teaching or administrative note..." className={INPUT_CLS} />
              </div>
            </div>

            <button type="submit" disabled={pubSaving} className={`mt-4 ${BTN_PRIMARY}`}>
              <Plus className="h-3.5 w-3.5" />
              {pubSaving ? 'Saving...' : pubEditing ? 'Update Public Profile' : 'Add to Public Directory'}
            </button>
          </form>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {publicList.map((sp) => (
              <div key={sp.id} className="flex flex-col justify-between rounded-2xl border border-[#EAE3DA] bg-white p-4 shadow-xs">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[#D94E1F]">
                    <span>{sp.category.replace('_', ' ')}</span>
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPubEditing(sp);
                          setPubName(sp.name);
                          setPubDesignation(sp.designation);
                          setPubDepartment(sp.department);
                          setPubQualification(sp.qualification);
                          setPubCategory(sp.category);
                          setPubBio(sp.bio || '');
                          setPubPhotoUrl(sp.photoUrl || '');
                        }}
                        className="text-[#4B5563] hover:text-[#111827]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteStaffPublic(sp.id);
                          setStatusMsg(`Removed "${sp.name}" from Public Faculty directory.`);
                          await Promise.all([loadPublicStaff(), onRefreshPublic ? onRefreshPublic() : Promise.resolve()]);
                        }}
                        className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700 hover:bg-red-600 hover:text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                  <h4 className="mt-1 font-display text-base font-bold text-[#111827]">{sp.name}</h4>
                  <p className="text-xs font-medium text-[#374151]">{sp.designation}</p>
                  <p className="mt-1 text-[11px] text-[#6B7280]">{sp.department} · {sp.qualification}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// --- Classes & Unlimited Sections Manager (1st Year & 2nd Year) ---
export function SectionManager({
  sections,
  staffRecords,
  students,
  onReload,
  onRefreshPublic,
  onOpenSectionChat,
}: {
  sections: Section[];
  staffRecords: StaffRecord[];
  students: StudentRecord[];
  onReload: () => Promise<void>;
  onRefreshPublic?: () => Promise<void>;
  onOpenSectionChat?: (sectionId: string) => void;
}) {
  const [yearTab, setYearTab] = useState<'All' | '1st Year' | '2nd Year'>('All');
  const [folder1Open, setFolder1Open] = useState(true);
  const [folder2Open, setFolder2Open] = useState(true);
  const [createYear, setCreateYear] = useState<'1st Year' | '2nd Year'>('2nd Year');
  const [name, setName] = useState('');
  const [stream, setStream] = useState('Pre-Medical + Pre-Engineering (Merged)');
  const [room, setRoom] = useState('');
  const [inchargeStaffId, setInchargeStaffId] = useState('');
  const [teacherNames, setTeacherNames] = useState('');
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);

  const targetYear: '1st Year' | '2nd Year' = yearTab === 'All' ? createYear : yearTab;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const incharge = staffRecords.find((s) => s.id === inchargeStaffId);
    setSaving(true);
    try {
      await saveSection({
        name,
        year: targetYear,
        stream,
        room,
        inchargeStaffId: incharge?.id || '',
        inchargeName: incharge?.name || '',
        teacherNames,
      });
      setName('');
      setRoom('');
      setTeacherNames('');
      await onReload();
    } finally {
      setSaving(false);
    }
  };

  const handleSyncOfficial = async () => {
    setSyncing(true);
    setSyncMsg(null);
    try {
      await syncOfficialClassesAndFaculty();
      await Promise.all([onReload(), onRefreshPublic ? onRefreshPublic() : Promise.resolve()]);
      setSyncMsg(
        'Synced 1st Year Folder (I1–I7 Separate) and 2nd Year Folder (K1 & K2 Merged under Class Incharge Mr. Imtiaz, K3–K7 Separate).',
      );
    } finally {
      setSyncing(false);
    }
  };

  const year1Sections = sections.filter((s) => s.year === '1st Year');
  const year2Sections = sections.filter((s) => s.year === '2nd Year');

  const renderAdminSectionCard = (sec: Section) => {
    const count = students.filter((s) => s.sectionId === sec.id).length;
    const isMergedK = sec.year === '2nd Year' && (sec.name === 'K1' || sec.name === 'K2' || sec.stream.includes('Merged'));
    return (
      <div
        key={sec.id}
        className="flex flex-col justify-between rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] p-4 shadow-xs"
      >
        <div>
          <div className="flex items-center justify-between text-xs font-bold text-[#D94E1F]">
            <div className="flex items-center gap-2">
              <span>{sec.year}</span>
              {isMergedK ? (
                <span className="rounded bg-[#FFF4EE] px-2 py-0.5 text-[10px] font-semibold text-[#B83B14] border border-[#D94E1F]/20">
                  Merged K1 &amp; K2
                </span>
              ) : (
                <span className="rounded bg-white px-2 py-0.5 text-[10px] font-medium text-[#6B7280] border border-[#EAE3DA]">
                  Separate
                </span>
              )}
            </div>
            <span className="font-mono tabular-nums">{count} Students</span>
          </div>
          <h4 className="mt-1.5 font-display text-lg font-bold text-[#111827]">
            {sec.name} · {sec.stream}
          </h4>
          {sec.inchargeName ? (
            <p className="mt-2 text-xs font-semibold text-[#B83B14]">
              Class Incharge: {sec.inchargeName}
            </p>
          ) : null}
          {sec.room && <p className="mt-1 text-xs text-[#6B7280]">Room: {sec.room}</p>}
          {sec.teacherNames && (
            <p className="mt-2 text-xs text-[#6B7280]">Teachers: {sec.teacherNames}</p>
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE3DA] pt-3">
          {onOpenSectionChat && (
            <button
              type="button"
              onClick={() => onOpenSectionChat(sec.id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00A884] px-3 py-1.5 text-xs font-bold text-white shadow-2xs hover:bg-[#008069]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Open Class Chat
            </button>
          )}
          <button
            type="button"
            onClick={async () => {
              await deleteSection(sec.id);
              await onReload();
            }}
            className="ml-auto inline-flex items-center gap-1 text-xs text-[#6B7280] hover:text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove Section
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-[#EAE3DA] bg-white p-1 shadow-xs">
          {(
            [
              { id: 'All', label: `All Folders (${sections.length})` },
              { id: '1st Year', label: `1st Year Folder (${year1Sections.length})` },
              { id: '2nd Year', label: `2nd Year Folder (${year2Sections.length})` },
            ] as const
          ).map((yr) => (
            <button
              key={yr.id}
              type="button"
              onClick={() => setYearTab(yr.id)}
              className={`rounded-md px-4 py-2 text-xs font-semibold ${
                yearTab === yr.id ? 'bg-[#D94E1F] text-white' : 'text-[#4B5563]'
              }`}
            >
              {yr.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={syncing}
          onClick={handleSyncOfficial}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D94E1F]/40 bg-[#FFF4EE] px-4 py-2 text-xs font-semibold text-[#B83B14] hover:bg-[#D94E1F] hover:text-white disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Syncing Official Classes...' : 'Sync Official I1–I7 & K1–K7 Classes'}
        </button>
      </div>

      {syncMsg && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
          {syncMsg}
        </div>
      )}

      <form onSubmit={handleCreate} className={CARD_CLS}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-bold text-[#111827]">
            Create Unlimited Section — {targetYear}
          </h3>
          {yearTab === 'All' && (
            <select
              value={createYear}
              onChange={(e) => setCreateYear(e.target.value as '1st Year' | '2nd Year')}
              className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827]"
            >
              <option value="1st Year">1st Year Folder</option>
              <option value="2nd Year">2nd Year Folder</option>
            </select>
          )}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-4">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={targetYear === '1st Year' ? 'Class Name (e.g., I8)' : 'Class Name (e.g., K8)'}
            className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
          />
          <input
            type="text"
            required
            value={stream}
            onChange={(e) => setStream(e.target.value)}
            placeholder="Stream (e.g., ICS)"
            className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
          />
          <select
            value={inchargeStaffId}
            onChange={(e) => setInchargeStaffId(e.target.value)}
            className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
          >
            <option value="">Class Incharge (Optional)</option>
            {staffRecords.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name} ({st.specialId})
              </option>
            ))}
          </select>
          <input
            type="text"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            placeholder="Room (e.g., Block B · 204)"
            className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-3">
          <input
            type="text"
            value={teacherNames}
            onChange={(e) => setTeacherNames(e.target.value)}
            placeholder="Assigned subject teachers (comma separated)"
            className="min-w-[220px] flex-1 rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
          />
          <button type="submit" disabled={saving} className={BTN_PRIMARY}>
            {saving ? 'Creating...' : `Add to ${targetYear} Folder`}
          </button>
        </div>
      </form>

      {/* 1st Year Folder */}
      {(yearTab === 'All' || yearTab === '1st Year') && (
        <div className="overflow-hidden rounded-2xl border border-[#EAE3DA] bg-white shadow-xs">
          <button
            type="button"
            onClick={() => setFolder1Open((p) => !p)}
            className="flex w-full items-center justify-between border-b border-[#EAE3DA] bg-[#FFFDFB] px-5 py-4 text-left hover:bg-[#FFF4EE]/40 active:scale-100"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D94E1F]/30 bg-[#FFF4EE] text-[#D94E1F]">
                {folder1Open ? <FolderOpen className="h-5 w-5" /> : <Folder className="h-5 w-5" />}
              </div>
              <div>
                <h4 className="font-display text-base font-bold text-[#111827]">
                  1st Year Folder ({year1Sections.length} Sections)
                </h4>
                <p className="text-xs text-[#6B7280]">I1–I7 Separate Intermediate Classes</p>
              </div>
            </div>
            <ChevronDown
              className={`h-5 w-5 transition-transform duration-200 ${
                folder1Open ? 'rotate-0 text-[#D94E1F]' : '-rotate-90 text-[#6B7280]'
              }`}
            />
          </button>
          <AnimatePresence initial={false}>
            {folder1Open && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
                  {year1Sections.map(renderAdminSectionCard)}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* 2nd Year Folder */}
      {(yearTab === 'All' || yearTab === '2nd Year') && (
        <div className="overflow-hidden rounded-2xl border border-[#D94E1F]/30 bg-white shadow-xs">
          <button
            type="button"
            onClick={() => setFolder2Open((p) => !p)}
            className="flex w-full items-center justify-between border-b border-[#EAE3DA] bg-[#FFF8F4] px-5 py-4 text-left hover:bg-[#FFF4EE] active:scale-100"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D94E1F] text-white">
                {folder2Open ? <FolderOpen className="h-5 w-5" /> : <Folder className="h-5 w-5" />}
              </div>
              <div>
                <h4 className="font-display text-base font-bold text-[#111827]">
                  2nd Year Folder ({year2Sections.length} Sections)
                </h4>
                <p className="text-xs font-medium text-[#9A3412]">
                  K1 &amp; K2 Merged (Mr. Imtiaz) · K3–K7 Separate
                </p>
              </div>
            </div>
            <ChevronDown
              className={`h-5 w-5 transition-transform duration-200 ${
                folder2Open ? 'rotate-0 text-[#D94E1F]' : '-rotate-90 text-[#6B7280]'
              }`}
            />
          </button>
          <AnimatePresence initial={false}>
            {folder2Open && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
                  {year2Sections.map(renderAdminSectionCard)}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
