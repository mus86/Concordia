import { useEffect, useMemo, useRef, useState } from 'react';
import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Bell,
  Check,
  CheckCheck,
  CheckCircle2,
  Download,
  FileText,
  Image as ImageIcon,
  Link2,
  Megaphone,
  MessageCircle,
  Paperclip,
  Printer,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { CAMPUS_IMAGES } from '../data/defaultData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  createNotification,
  deleteResultRecord,
  deleteSectionMessage,
  markNotificationRead,
  reviewLeaveApplication,
  saveAttendanceBatch,
  saveResultRecord,
  sendSectionMessage,
  submitLeaveApplication,
} from '../services/collegeService';
import type {
  AttendanceRecord,
  AttendanceStatus,
  LeaveApplication,
  NotificationItem,
  ResultRecord,
  Section,
  SectionMessage,
  StudentRecord,
  SubjectMark,
  UserAccount,
} from '../types/college';

// --- Printable Result Card Modal ---
export function PrintableResultCardModal({
  result,
  onClose,
}: {
  result: ResultRecord;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
      <div className="print-surface relative w-full max-w-3xl rounded-2xl border border-[#D94E1F]/35 bg-white p-6 text-[#111827] shadow-2xl sm:p-10">
        <div className="no-print mb-6 flex items-center justify-between border-b border-[#EAE3DA] pb-4">
          <p className="text-xs font-bold uppercase tracking-widest text-[#D94E1F]">
            Official Examination Transcript
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#D94E1F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B83B14]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close result card"
              className="rounded-lg border border-[#EAE3DA] p-2 text-[#4B5563] hover:text-[#111827]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Certificate Header */}
        <div className="border-b-2 border-[#D94E1F] pb-5 text-center">
          <img
            src={CAMPUS_IMAGES.logo}
            alt="Concordia College Logo"
            className="mx-auto mb-3 h-11 w-auto object-contain"
          />
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D94E1F]">
            Excellence in Education · 76 Pakpattan Road, Sahiwal
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-wide text-[#111827] sm:text-3xl">
            CONCORDIA COLLEGE SAHIWAL
          </h2>
          <p className="mt-1 text-sm font-medium text-[#4B5563]">
            Academic Result Card — {result.examName}
          </p>
        </div>

        {/* Student Identity Grid */}
        <div className="mt-6 grid gap-3 rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] p-4 text-xs sm:grid-cols-3">
          <div>
            <span className="text-[#6B7280]">Student Name</span>
            <p className="mt-0.5 text-sm font-bold text-[#111827]">{result.studentName}</p>
          </div>
          <div>
            <span className="text-[#6B7280]">Roll Number</span>
            <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#D94E1F]">{result.rollNo}</p>
          </div>
          <div>
            <span className="text-[#6B7280]">Class &amp; Section</span>
            <p className="mt-0.5 text-sm font-bold text-[#111827]">
              {result.year} · {result.sectionName || result.sectionId}
            </p>
          </div>
        </div>

        {/* Subject Table */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#D94E1F]/40 text-xs uppercase tracking-wider text-[#B83B14]">
                <th className="py-2.5 pr-4">Subject</th>
                <th className="px-4 py-2.5 text-right">Max Marks</th>
                <th className="px-4 py-2.5 text-right">Obtained</th>
                <th className="py-2.5 pl-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE3DA]">
              {result.subjects.map((sub, idx) => {
                const pct = sub.maxMarks > 0 ? (sub.obtainedMarks / sub.maxMarks) * 100 : 0;
                return (
                  <tr key={idx}>
                    <td className="py-2.5 pr-4 font-medium">{sub.subject}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">{sub.maxMarks}</td>
                    <td className="px-4 py-2.5 text-right font-mono font-bold tabular-nums">
                      {sub.obtainedMarks}
                    </td>
                    <td className="py-2.5 pl-4 text-right text-xs font-semibold">
                      {pct >= 33 ? 'Pass' : 'Fail'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#D94E1F]/40 pt-5 sm:grid-cols-5">
          <div>
            <span className="text-xs text-[#6B7280]">Total Marks</span>
            <p className="font-mono text-lg font-bold tabular-nums">{result.totalMarks}</p>
          </div>
          <div>
            <span className="text-xs text-[#6B7280]">Obtained</span>
            <p className="font-mono text-lg font-bold tabular-nums text-[#D94E1F]">
              {result.obtainedMarks}
            </p>
          </div>
          <div>
            <span className="text-xs text-[#6B7280]">Percentage</span>
            <p className="font-mono text-lg font-bold tabular-nums">{result.percentage.toFixed(1)}%</p>
          </div>
          <div>
            <span className="text-xs text-[#6B7280]">Grade</span>
            <p className="font-mono text-lg font-bold">{result.grade}</p>
          </div>
          <div>
            <span className="text-xs text-[#6B7280]">Result</span>
            <p className={`text-sm font-bold ${result.passed ? 'text-emerald-600' : 'text-red-600'}`}>
              {result.passed ? 'PASSED' : 'FAIL'} {result.position ? `· ${result.position}` : ''}
            </p>
          </div>
        </div>

        {result.remarks && (
          <p className="mt-4 text-xs italic text-[#4B5563]">
            Remarks: {result.remarks}
          </p>
        )}

        <div className="mt-10 flex flex-wrap justify-between gap-6 border-t border-[#EAE3DA] pt-6 text-xs text-[#6B7280]">
          <div>
            <p className="font-bold text-[#111827]">
              {result.editorName || 'Controller of Examinations'}
            </p>
            <p>Verified Result Authority</p>
          </div>
          <div className="text-right">
            <p className="font-bold text-[#111827]">
              Principal &amp; Director Shahzad
            </p>
            <p>Concordia College Sahiwal · Powered by Zelqavi Web Studio</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- WhatsApp-Style Real-Time Class Message Page ---
export function SectionChatRoom({
  user,
  sections,
  canBroadcastAll,
  initialSectionId,
  onBack,
  fullHeight = false,
}: {
  user: UserAccount;
  sections: Section[];
  canBroadcastAll: boolean;
  initialSectionId?: string;
  onBack?: () => void;
  fullHeight?: boolean;
}) {
  const allowedSections = useMemo(() => {
    if (user.role === 'student') return sections.filter((s) => s.id === user.sectionId);
    return sections;
  }, [sections, user]);

  const [activeSectionId, setActiveSectionId] = useState<string>(
    initialSectionId && allowedSections.some((s) => s.id === initialSectionId)
      ? initialSectionId
      : user.sectionId || allowedSections[0]?.id || '',
  );
  const [sidebarYearFilter, setSidebarYearFilter] = useState<'all' | '1st Year' | '2nd Year'>('all');
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [mobileShowList, setMobileShowList] = useState(false);
  const [showMsgSearch, setShowMsgSearch] = useState(false);
  const [msgSearch, setMsgSearch] = useState('');
  const [lightboxImage, setLightboxImage] = useState<{ url: string; name: string } | null>(null);

  const [messages, setMessages] = useState<SectionMessage[]>([]);
  const [text, setText] = useState('');
  const [msgType, setMsgType] = useState<SectionMessage['messageType']>('text');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [broadcastAll, setBroadcastAll] = useState(false);
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const feedScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialSectionId && allowedSections.some((s) => s.id === initialSectionId)) {
      setActiveSectionId(initialSectionId);
      setMobileShowList(false);
    }
  }, [initialSectionId, allowedSections]);

  useEffect(() => {
    if (
      (!activeSectionId || !allowedSections.some((s) => s.id === activeSectionId)) &&
      allowedSections[0]?.id
    ) {
      setActiveSectionId(allowedSections[0].id);
    }
  }, [activeSectionId, allowedSections]);

  useEffect(() => {
    if (!activeSectionId) return;
    const path = 'sectionMessages';
    const q = query(
      collection(db, path),
      where('sectionId', '==', activeSectionId),
      limit(150),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SectionMessage, 'id'>),
        }));
        list.sort((a, b) => {
          const tA = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? Math.floor(Date.now() / 1000);
          const tB = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? Math.floor(Date.now() / 1000);
          return tA - tB;
        });
        setMessages(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      },
    );
    return unsub;
  }, [activeSectionId]);

  const prevSectionRef = useRef<string>('');

  // Scroll only inside the message container (never scroll the outer page window)
  useEffect(() => {
    const el = feedScrollRef.current;
    if (!el) return;
    const isSectionSwitch = prevSectionRef.current !== activeSectionId;
    prevSectionRef.current = activeSectionId;
    if (isSectionSwitch) {
      el.scrollTop = el.scrollHeight;
    } else {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [messages.length, activeSectionId]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 95 * 1024) {
      setChatError('For fast cloud sync, attached files/photos must be under 95 KB or shared via an HTTPS link.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachmentUrl(reader.result);
        setAttachmentName(file.name);
        setMsgType(file.type.startsWith('image/') ? 'photo' : 'file');
        setChatError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSectionId) return;
    if (!text.trim() && !attachmentUrl.trim()) return;
    setSending(true);
    setChatError(null);

    try {
      if (broadcastAll && canBroadcastAll) {
        for (const sec of sections) {
          await sendSectionMessage({
            sectionId: sec.id,
            senderUid: user.uid,
            senderName: user.displayName,
            senderRole: user.role,
            messageType: 'announcement',
            text: text.trim(),
            attachmentUrl,
            attachmentName,
          });
        }
        await createNotification({
          title: 'All-Section Announcement',
          body: text.trim().slice(0, 220),
          category: 'announcement',
          targetScope: 'all',
          targetSectionId: '',
          targetUid: '',
        });
      } else {
        await sendSectionMessage({
          sectionId: activeSectionId,
          senderUid: user.uid,
          senderName: user.displayName,
          senderRole: user.role,
          messageType: user.role === 'student' && msgType === 'announcement' ? 'text' : msgType,
          text: text.trim() || attachmentName || 'Shared attachment',
          attachmentUrl,
          attachmentName,
        });
        if (msgType === 'announcement') {
          await createNotification({
            title: 'Section Announcement',
            body: text.trim().slice(0, 220),
            category: 'announcement',
            targetScope: 'section',
            targetSectionId: activeSectionId,
            targetUid: '',
          });
        }
      }
      setText('');
      setAttachmentUrl('');
      setAttachmentName('');
      setMsgType('text');
      setBroadcastAll(false);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  const activeSection = allowedSections.find((s) => s.id === activeSectionId);
  const filteredSidebarSections = useMemo(() => {
    return allowedSections.filter((s) => {
      if (sidebarYearFilter !== 'all' && s.year !== sidebarYearFilter) return false;
      if (sidebarSearch.trim()) {
        const q = sidebarSearch.trim().toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.stream.toLowerCase().includes(q) ||
          s.year.toLowerCase().includes(q) ||
          (s.inchargeName || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allowedSections, sidebarYearFilter, sidebarSearch]);

  const displayedMessages = useMemo(() => {
    if (!msgSearch.trim()) return messages;
    const q = msgSearch.trim().toLowerCase();
    return messages.filter(
      (m) =>
        m.text.toLowerCase().includes(q) ||
        m.senderName.toLowerCase().includes(q),
    );
  }, [messages, msgSearch]);

  const getRoleColor = (role: string) => {
    if (role === 'super_admin' || role === 'admin') return 'text-[#D94E1F]';
    if (role === 'teacher' || role === 'incharge' || role === 'result_editor') return 'text-[#008069]';
    return 'text-[#1D4ED8]';
  };

  const getRoleBadge = (role: string) => {
    if (role === 'super_admin') return 'Super Admin';
    if (role === 'admin') return 'Admin';
    if (role === 'incharge') return 'Class Incharge';
    if (role === 'teacher') return 'Teacher';
    if (role === 'result_editor') return 'Faculty';
    return 'Student';
  };

  const getDateChip = (seconds?: number) => {
    if (!seconds) return 'Today';
    const d = new Date(seconds * 1000);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const hasSidebar = allowedSections.length > 1;

  return (
    <div
      className={`flex overflow-hidden rounded-2xl border border-[#D1D7DB] bg-white shadow-lg ${
        fullHeight ? 'h-[78vh] min-h-[580px]' : 'h-[660px]'
      }`}
    >
      {/* Left WhatsApp Classes List (Teachers, Incharges & Admins see all classes) */}
      {hasSidebar && (
        <aside
          className={`flex w-full flex-col border-r border-[#D1D7DB] bg-white md:w-80 md:shrink-0 ${
            mobileShowList ? 'flex' : 'hidden md:flex'
          }`}
        >
          <div className="flex items-center justify-between bg-[#075E54] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-bold uppercase">
                {user.displayName.slice(0, 2)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold leading-tight">{user.displayName}</p>
                <p className="truncate text-[10px] text-emerald-100">
                  {getRoleBadge(user.role)} · All {allowedSections.length} Classes Open
                </p>
              </div>
            </div>
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/25 whitespace-nowrap"
              >
                All Classes
              </button>
            )}
          </div>

          {/* Search & Folder Filter */}
          <div className="border-b border-[#EAE3DA] bg-[#F0F2F5] p-2.5 space-y-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
              <input
                type="text"
                value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
                placeholder="Search I1–K7 or Incharge..."
                className="w-full rounded-lg bg-white py-1.5 pl-8 pr-3 text-xs text-[#111827] placeholder-[#6B7280] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-3 gap-1">
              {(['all', '1st Year', '2nd Year'] as const).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSidebarYearFilter(yr)}
                  className={`rounded-md py-1 text-[11px] font-semibold transition-colors ${
                    sidebarYearFilter === yr
                      ? 'bg-[#008069] text-white'
                      : 'bg-white text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  {yr === 'all' ? 'All' : yr}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 divide-y divide-[#F0F2F5] overflow-y-auto">
            {filteredSidebarSections.map((sec) => {
              const isSelected = sec.id === activeSectionId;
              const isMergedK =
                sec.year === '2nd Year' &&
                (sec.name === 'K1' || sec.name === 'K2' || sec.stream.toLowerCase().includes('merged'));
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    setActiveSectionId(sec.id);
                    setMobileShowList(false);
                  }}
                  className={`flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors ${
                    isSelected
                      ? 'border-l-4 border-[#008069] bg-[#F0F2F5]'
                      : 'hover:bg-[#FAF9F7]'
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-mono text-sm font-bold text-white ${
                      sec.year === '2nd Year' ? 'bg-[#D94E1F]' : 'bg-[#008069]'
                    }`}
                  >
                    {sec.name}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="truncate text-sm font-bold text-[#111827]">
                        {sec.year} · {sec.name}
                      </p>
                      {isMergedK && (
                        <span className="shrink-0 rounded bg-[#FFF4EE] px-1.5 py-0.5 text-[9px] font-bold text-[#B83B14]">
                          Merged
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-[#6B7280]">
                      {sec.stream}
                      {sec.inchargeName ? ` · ${sec.inchargeName}` : ''}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
          <div className="border-t border-[#EAE3DA] bg-[#FAF9F7] px-3 py-2 text-center text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
            Powered by <span className="text-[#075E54]">Zelqavi Web Studio</span>
          </div>
        </aside>
      )}

      {/* Right Main WhatsApp Chat Conversation Pane */}
      <div
        className={`flex min-w-0 flex-1 flex-col ${
          hasSidebar && mobileShowList ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* WhatsApp Emerald Header */}
        <header className="flex items-center justify-between gap-3 bg-[#075E54] px-4 py-3 text-white shadow-xs">
          <div className="flex min-w-0 items-center gap-2.5">
            {(onBack || hasSidebar) && (
              <button
                type="button"
                onClick={() => {
                  if (hasSidebar && !onBack) {
                    setMobileShowList(true);
                  } else if (hasSidebar && onBack) {
                    onBack();
                  } else if (onBack) {
                    onBack();
                  }
                }}
                aria-label="Back"
                className={`inline-flex items-center gap-1 rounded-full p-1.5 text-white hover:bg-white/15 ${
                  !onBack ? 'md:hidden' : ''
                }`}
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}

            {hasSidebar && onBack && (
              <button
                type="button"
                onClick={() => setMobileShowList(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2 py-1 text-[11px] font-semibold text-white hover:bg-white/25 md:hidden"
              >
                <Users className="h-3.5 w-3.5" />
                Classes
              </button>
            )}

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20 font-mono text-sm font-bold text-white ring-2 ring-white/25">
              {activeSection?.name || 'CC'}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="truncate font-display text-base font-bold text-white">
                  {activeSection
                    ? `${activeSection.year} · ${activeSection.name} (${activeSection.stream})`
                    : 'Class Group Chat'}
                </h3>
              </div>
              <p className="truncate text-[11px] text-emerald-100">
                {activeSection?.inchargeName ? `Incharge: ${activeSection.inchargeName} · ` : ''}
                {activeSection?.name || 'Class'} Students, All Teachers &amp; Admins
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowMsgSearch((p) => !p)}
              title="Search messages in this class"
              className={`rounded-full p-2 transition-colors ${
                showMsgSearch ? 'bg-white/25 text-white' : 'text-emerald-100 hover:bg-white/15 hover:text-white'
              }`}
            >
              <Search className="h-4 w-4" />
            </button>
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="hidden items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25 sm:inline-flex"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                All Sections
              </button>
            )}
          </div>
        </header>

        {/* Optional In-Chat Search Strip */}
        {showMsgSearch && (
          <div className="flex items-center gap-2 border-b border-[#D1D7DB] bg-[#F0F2F5] px-4 py-2">
            <Search className="h-3.5 w-3.5 text-[#6B7280]" />
            <input
              type="text"
              value={msgSearch}
              onChange={(e) => setMsgSearch(e.target.value)}
              placeholder="Search messages or sender name..."
              className="flex-1 bg-transparent text-xs text-[#111827] focus:outline-none"
            />
            {msgSearch && (
              <button
                type="button"
                onClick={() => setMsgSearch('')}
                className="text-xs font-semibold text-[#008069]"
              >
                Clear
              </button>
            )}
          </div>
        )}

        {/* WhatsApp Message Feed with Warm Textured Wallpaper */}
        <div
          ref={feedScrollRef}
          className="flex-1 space-y-2.5 overflow-y-auto px-3 py-4 sm:px-6"
          style={{
            backgroundColor: '#EFEAE2',
            backgroundImage:
              'radial-gradient(rgba(7, 94, 84, 0.055) 1px, transparent 1px), radial-gradient(rgba(217, 78, 31, 0.04) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            backgroundPosition: '0 0, 13px 13px',
          }}
        >
          {/* Encrypted / Group Scope Banner */}
          <div className="mx-auto mb-3 flex max-w-md items-center justify-center gap-1.5 rounded-lg bg-[#FFEECD]/95 px-3 py-1.5 text-center text-[11px] font-medium text-[#54656F] shadow-xs">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#D94E1F]" />
            <span>
              Class WhatsApp Room: Only <strong>{activeSection?.name || 'this class'}</strong> students, College Teachers &amp; Admins can message here.
            </span>
          </div>

          {displayedMessages.length === 0 ? (
            <div className="flex h-[55%] flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/80 text-[#008069] shadow-xs">
                <MessageCircle className="h-7 w-7" />
              </div>
              <p className="mt-3 rounded-lg bg-white/85 px-4 py-2 text-xs font-medium text-[#54656F] shadow-xs">
                {msgSearch
                  ? 'No messages match your search.'
                  : `Welcome to ${activeSection?.year || ''} ${activeSection?.name || ''} WhatsApp Chat! Send the first message below.`}
              </p>
            </div>
          ) : (
            displayedMessages.map((m, idx) => {
              const isOwn = m.senderUid === user.uid;
              const isAnnouncement = m.messageType === 'announcement';
              const ts = (m.createdAt as { seconds?: number } | undefined)?.seconds;
              const prevTs =
                idx > 0
                  ? (displayedMessages[idx - 1].createdAt as { seconds?: number } | undefined)?.seconds
                  : undefined;
              const dateLabel = getDateChip(ts);
              const showDateChip = idx === 0 || getDateChip(prevTs) !== dateLabel;

              const formattedTime = ts
                ? new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : 'Just now';

              return (
                <div key={m.id}>
                  {showDateChip && (
                    <div className="my-2 flex justify-center">
                      <span className="rounded-lg bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#54656F] shadow-xs">
                        {dateLabel}
                      </span>
                    </div>
                  )}

                  {isAnnouncement ? (
                    <div className="mx-auto my-2 max-w-xl rounded-xl border border-[#F5D061] bg-[#FFF8DB] px-4 py-3 shadow-xs">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#B83B14]">
                          <Megaphone className="h-3.5 w-3.5" />
                          Class Notice · {m.senderName} ({getRoleBadge(m.senderRole)})
                        </span>
                        <div className="flex items-center gap-2 text-[#6B7280]">
                          <span className="font-mono text-[10px]">{formattedTime}</span>
                          {(user.role === 'super_admin' || user.role === 'admin' || isOwn) && (
                            <button
                              type="button"
                              onClick={() => deleteSectionMessage(m.id)}
                              title="Delete notice"
                              className="hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      {m.text && (
                        <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[#111827]">
                          {m.text}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`relative max-w-[85%] rounded-2xl px-3.5 py-2 shadow-xs sm:max-w-[72%] ${
                          isOwn
                            ? 'rounded-tr-xs bg-[#D9FDD3] text-[#111B21]'
                            : 'rounded-tl-xs bg-white text-[#111B21]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-4 text-[11px]">
                          <span className={`font-bold ${getRoleColor(m.senderRole)}`}>
                            {isOwn ? 'You' : m.senderName} · {getRoleBadge(m.senderRole)}
                          </span>
                          {(user.role === 'super_admin' || user.role === 'admin' || isOwn) && (
                            <button
                              type="button"
                              onClick={() => deleteSectionMessage(m.id)}
                              title="Delete message"
                              className="text-[#667781] hover:text-red-600"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>

                        {m.text && (
                          <p className="mt-1 whitespace-pre-wrap break-words text-[13.5px] leading-relaxed text-[#111B21]">
                            {m.text}
                          </p>
                        )}

                        {m.attachmentUrl && m.messageType === 'photo' && (
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxImage({
                                url: m.attachmentUrl || '',
                                name: m.attachmentName || 'Shared class photo',
                              })
                            }
                            className="mt-2 block overflow-hidden rounded-lg border border-black/10"
                          >
                            <img
                              src={m.attachmentUrl}
                              alt={m.attachmentName || 'Shared photo'}
                              className="max-h-60 w-auto object-contain"
                            />
                          </button>
                        )}

                        {m.attachmentUrl && m.messageType === 'file' && (
                          <a
                            href={m.attachmentUrl}
                            download={m.attachmentName || 'attachment'}
                            className="mt-2 inline-flex items-center gap-2 rounded-lg border border-black/10 bg-black/5 px-3 py-1.5 text-xs font-semibold text-[#075E54] hover:bg-black/10"
                          >
                            <FileText className="h-3.5 w-3.5 text-[#D94E1F]" />
                            {m.attachmentName || 'Download File'}
                          </a>
                        )}

                        {m.attachmentUrl && m.messageType === 'link' && /^https?:\/\//i.test(m.attachmentUrl) && (
                          <a
                            href={m.attachmentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#027EB5] underline break-all"
                          >
                            <Link2 className="h-3.5 w-3.5 shrink-0" />
                            {m.attachmentUrl}
                          </a>
                        )}

                        <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#667781]">
                          <span className="font-mono tabular-nums">{formattedTime}</span>
                          {isOwn && <CheckCheck className="h-3.5 w-3.5 text-[#53BDEB]" />}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* WhatsApp Bottom Composer Bar */}
        <form onSubmit={handleSend} className="border-t border-[#D1D7DB] bg-[#F0F2F5] px-3 py-2.5 sm:px-4">
          {chatError && <p className="mb-2 text-xs font-medium text-red-600">{chatError}</p>}

          {(attachmentUrl || msgType === 'link') && (
            <div className="mb-2 flex flex-wrap items-center gap-2 rounded-lg border border-[#D1D7DB] bg-white px-3 py-2 text-xs">
              {msgType === 'link' ? (
                <input
                  type="url"
                  value={attachmentUrl}
                  onChange={(e) => setAttachmentUrl(e.target.value)}
                  placeholder="https://example.com/notes"
                  className="flex-1 bg-transparent text-[#111827] focus:outline-none"
                />
              ) : (
                <span className="font-medium text-[#075E54]">Attached: {attachmentName || 'Photo/File'}</span>
              )}
              <button
                type="button"
                onClick={() => {
                  setAttachmentUrl('');
                  setAttachmentName('');
                  setMsgType('text');
                }}
                className="text-[#6B7280] hover:text-[#111827]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {user.role !== 'student' && (
            <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => setMsgType(msgType === 'announcement' ? 'text' : 'announcement')}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold transition-colors ${
                  msgType === 'announcement'
                    ? 'bg-[#D94E1F] text-white'
                    : 'bg-white text-[#54656F] hover:text-[#111827]'
                }`}
              >
                <Megaphone className="h-3 w-3" />
                {msgType === 'announcement' ? 'Sending as Notice' : 'Mark as Notice'}
              </button>

              {canBroadcastAll && (
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-2.5 py-1 font-medium text-[#374151]">
                  <input
                    type="checkbox"
                    checked={broadcastAll}
                    onChange={(e) => setBroadcastAll(e.target.checked)}
                    className="accent-[#008069]"
                  />
                  Broadcast to All Classes
                </label>
              )}
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf,.doc,.docx,.txt"
              onChange={handleFilePick}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Attach file or photo"
              className="rounded-full p-2 text-[#54656F] hover:bg-black/5 hover:text-[#075E54]"
            >
              <Paperclip className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setMsgType('photo');
                fileInputRef.current?.click();
              }}
              title="Send photo"
              className="hidden rounded-full p-2 text-[#54656F] hover:bg-black/5 hover:text-[#075E54] sm:inline-flex"
            >
              <ImageIcon className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setMsgType(msgType === 'link' ? 'text' : 'link')}
              title="Share link"
              className={`rounded-full p-2 ${
                msgType === 'link'
                  ? 'bg-[#008069]/15 text-[#008069]'
                  : 'text-[#54656F] hover:bg-black/5 hover:text-[#075E54]'
              }`}
            >
              <Link2 className="h-5 w-5" />
            </button>

            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Message ${activeSection?.name || 'class'}...`}
              className="min-w-[140px] flex-1 rounded-full bg-white px-4 py-2.5 text-sm text-[#111B21] placeholder-[#667781] shadow-2xs focus:outline-none"
            />

            <button
              type="submit"
              disabled={sending || (!text.trim() && !attachmentUrl.trim())}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#00A884] text-white shadow-sm transition-colors hover:bg-[#008069] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Image Lightbox Modal */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div className="relative max-h-[90vh] max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close photo preview"
              className="absolute -right-2 -top-10 rounded-full bg-white/15 p-2 text-white hover:bg-white/30"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.name}
              className="max-h-[82vh] rounded-xl object-contain shadow-2xl"
            />
            <p className="mt-2 text-center text-xs text-white/80">{lightboxImage.name}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// --- Attendance Panel (Mark, View History, Print & CSV Reports) ---
export function AttendancePanel({
  user,
  sections,
  students,
  attendance,
  onReload,
}: {
  user: UserAccount;
  sections: Section[];
  students: StudentRecord[];
  attendance: AttendanceRecord[];
  onReload: () => Promise<void>;
}) {
  const canMark = user.role !== 'student';
  const availableSections = useMemo(() => {
    if (user.role === 'student') return sections.filter((s) => s.id === user.sectionId);
    return sections;
  }, [sections, user]);

  const [selectedSectionId, setSelectedSectionId] = useState(
    user.sectionId || availableSections[0]?.id || '',
  );
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [draftStatuses, setDraftStatuses] = useState<Record<string, AttendanceStatus>>({});
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (availableSections.length > 0 && !availableSections.some((s) => s.id === selectedSectionId)) {
      setSelectedSectionId(user.sectionId || availableSections[0].id);
    }
  }, [availableSections, selectedSectionId, user.sectionId]);

  const sectionStudents = useMemo(
    () => students.filter((s) => s.sectionId === selectedSectionId),
    [students, selectedSectionId],
  );

  const dateMap = useMemo(() => {
    const map: Record<string, AttendanceStatus> = {};
    attendance
      .filter((a) => a.sectionId === selectedSectionId && a.date === selectedDate)
      .forEach((a) => {
        map[a.studentId] = a.status;
      });
    return map;
  }, [attendance, selectedSectionId, selectedDate]);

  const getStatusFor = (studentId: string): AttendanceStatus =>
    draftStatuses[studentId] || dateMap[studentId] || 'present';

  const handleSaveAttendance = async () => {
    const sec = availableSections.find((s) => s.id === selectedSectionId);
    if (!sec || sectionStudents.length === 0) return;
    setSaving(true);
    setSavedMsg(null);
    try {
      await saveAttendanceBatch(
        sectionStudents.map((st) => ({
          date: selectedDate,
          year: sec.year,
          sectionId: sec.id,
          studentId: st.id,
          studentName: st.name,
          rollNo: st.rollNo,
          status: getStatusFor(st.id),
          remarks: `Marked for ${sec.year} ${sec.name}`,
        })),
        user.uid,
        user.displayName,
      );
      setDraftStatuses({});
      await onReload();
      setSavedMsg(`Attendance saved for ${sec.year} ${sec.name} (${selectedDate}).`);
    } finally {
      setSaving(false);
    }
  };

  const myAttendance = useMemo(() => {
    if (user.role === 'student') {
      return attendance.filter((a) => a.studentId === user.linkedEntityId);
    }
    return attendance.filter((a) => a.sectionId === selectedSectionId);
  }, [attendance, selectedSectionId, user]);

  const stats = useMemo(() => {
    const total = myAttendance.length;
    const present = myAttendance.filter((a) => a.status === 'present').length;
    const late = myAttendance.filter((a) => a.status === 'late').length;
    const absent = myAttendance.filter((a) => a.status === 'absent').length;
    const leave = myAttendance.filter((a) => a.status === 'leave').length;
    const pct = total > 0 ? (((present + late * 0.5) / total) * 100).toFixed(1) : '100.0';
    return { total, present, late, absent, leave, pct };
  }, [myAttendance]);

  const exportCsv = () => {
    const rows = [
      ['Date', 'Roll No', 'Student Name', 'Year', 'Status', 'Marked By'],
      ...myAttendance.map((r) => [r.date, r.rollNo, r.studentName, r.year, r.status, r.markedByName || '']),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${selectedDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-5">
        <div className="rounded-xl border border-[#EAE3DA] bg-white p-4 shadow-xs">
          <p className="text-xs text-[#6B7280]">Attendance Rate</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#D94E1F]">{stats.pct}%</p>
        </div>
        <div className="rounded-xl border border-[#EAE3DA] bg-white p-4 shadow-xs">
          <p className="text-xs text-[#6B7280]">Present</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-600">{stats.present}</p>
        </div>
        <div className="rounded-xl border border-[#EAE3DA] bg-white p-4 shadow-xs">
          <p className="text-xs text-[#6B7280]">Late</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-600">{stats.late}</p>
        </div>
        <div className="rounded-xl border border-[#EAE3DA] bg-white p-4 shadow-xs">
          <p className="text-xs text-[#6B7280]">Absent</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-red-600">{stats.absent}</p>
        </div>
        <div className="rounded-xl border border-[#EAE3DA] bg-white p-4 shadow-xs">
          <p className="text-xs text-[#6B7280]">Leave</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#B83B14]">{stats.leave}</p>
        </div>
      </div>

      {/* Daily Attendance Marking */}
      {canMark && (
        <div className="rounded-2xl border border-[#EAE3DA] bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE3DA] pb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#111827]">
                Daily Attendance Register
              </h3>
              <p className="text-xs text-[#6B7280]">
                Mark or correct Present, Absent, Late, and Leave status per section.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedSectionId}
                onChange={(e) => setSelectedSectionId(e.target.value)}
                className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
              >
                {availableSections.map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.year} · {sec.name}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 font-mono text-xs text-[#111827]"
              />
              <button
                type="button"
                onClick={handleSaveAttendance}
                disabled={saving || sectionStudents.length === 0}
                className="rounded-lg bg-[#D94E1F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B83B14] disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Attendance'}
              </button>
            </div>
          </div>

          {savedMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {savedMsg}
            </div>
          )}

          <div className="mt-4 overflow-x-auto">
            {sectionStudents.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#6B7280]">
                No students enrolled in this section yet.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EAE3DA] text-xs uppercase text-[#6B7280]">
                    <th className="py-2.5 pr-4">Roll No</th>
                    <th className="px-4 py-2.5">Student Name</th>
                    <th className="py-2.5 pl-4">Status ({selectedDate})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE3DA]">
                  {sectionStudents.map((st) => {
                    const stStatus = getStatusFor(st.id);
                    return (
                      <tr key={st.id} className="hover:bg-[#FAF9F7]">
                        <td className="py-2.5 pr-4 font-mono text-xs font-bold tabular-nums text-[#D94E1F]">
                          {st.rollNo}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-[#111827]">{st.name}</td>
                        <td className="py-2.5 pl-4">
                          <div className="inline-flex flex-wrap gap-1.5">
                            {(['present', 'absent', 'late', 'leave'] as const).map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  setDraftStatuses((prev) => ({ ...prev, [st.id]: opt }))
                                }
                                className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize transition-colors ${
                                  stStatus === opt
                                    ? opt === 'present'
                                      ? 'bg-emerald-600 text-white'
                                      : opt === 'absent'
                                      ? 'bg-red-600 text-white'
                                      : opt === 'late'
                                      ? 'bg-amber-500 text-white'
                                      : 'bg-[#D94E1F] text-white'
                                    : 'border border-[#EAE3DA] bg-[#FAF9F7] text-[#374151]'
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Attendance History & Printable Report */}
      <div className="print-surface rounded-2xl border border-[#EAE3DA] bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-[#111827]">
            Attendance History &amp; Report
          </h3>
          <div className="no-print flex items-center gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE3DA] bg-[#FAF9F7] px-3 py-1.5 text-xs font-semibold text-[#374151] hover:border-[#D94E1F] hover:text-[#D94E1F]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE3DA] bg-[#FAF9F7] px-3 py-1.5 text-xs font-semibold text-[#374151] hover:border-[#D94E1F] hover:text-[#D94E1F]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Report
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#EAE3DA] uppercase text-[#6B7280]">
                <th className="py-2 pr-3">Date</th>
                <th className="px-3 py-2">Roll No</th>
                <th className="px-3 py-2">Student</th>
                <th className="px-3 py-2">Status</th>
                <th className="py-2 pl-3">Marked By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE3DA]">
              {myAttendance.slice(0, 40).map((r) => (
                <tr key={r.id}>
                  <td className="py-2 pr-3 font-mono tabular-nums text-[#374151]">{r.date}</td>
                  <td className="px-3 py-2 font-mono font-bold tabular-nums text-[#D94E1F]">{r.rollNo}</td>
                  <td className="px-3 py-2 font-medium text-[#111827]">{r.studentName}</td>
                  <td className="px-3 py-2 font-semibold capitalize">
                    <span
                      className={
                        r.status === 'present'
                          ? 'text-emerald-600'
                          : r.status === 'absent'
                          ? 'text-red-600'
                          : r.status === 'late'
                          ? 'text-amber-600'
                          : 'text-[#D94E1F]'
                      }
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="py-2 pl-3 text-[#6B7280]">{r.markedByName || 'Faculty'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {myAttendance.length === 0 && (
            <p className="py-6 text-center text-sm text-[#6B7280]">No attendance records logged yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Leave Applications Panel ---
export function LeavePanel({
  user,
  studentSelf,
  leaves,
  onReload,
}: {
  user: UserAccount;
  studentSelf?: StudentRecord;
  leaves: LeaveApplication[];
  onReload: () => Promise<void>;
}) {
  const [fromDate, setFromDate] = useState(new Date().toISOString().slice(0, 10));
  const [toDate, setToDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  const canReview = user.role === 'super_admin' || user.role === 'admin' || user.role === 'incharge' || user.role === 'teacher';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentSelf || reason.trim().length < 4) return;
    setSubmitting(true);
    try {
      await submitLeaveApplication({
        studentId: studentSelf.id,
        studentUid: user.uid,
        studentName: studentSelf.name,
        rollNo: studentSelf.rollNo,
        year: studentSelf.year,
        sectionId: studentSelf.sectionId,
        sectionName: studentSelf.sectionName,
        fromDate,
        toDate,
        reason,
      });
      setReason('');
      await onReload();
    } finally {
      setSubmitting(false);
    }
  };

  const handleReview = async (leave: LeaveApplication, decision: 'approved' | 'rejected') => {
    await reviewLeaveApplication(
      leave.id,
      decision,
      user.displayName,
      reviewNotes[leave.id] || '',
      leave.studentId,
      leave.sectionId,
    );
    await onReload();
  };

  return (
    <div className="space-y-6">
      {user.role === 'student' && studentSelf && (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-[#EAE3DA] bg-white p-5 shadow-xs">
          <h3 className="font-display text-lg font-bold text-[#111827]">
            Submit Leave Application
          </h3>
          <p className="mt-1 text-xs text-[#6B7280]">
            Routed directly to your {studentSelf.year} {studentSelf.sectionName} Class Incharge &amp; Administration.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#374151]">From Date</label>
              <input
                type="date"
                required
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 font-mono text-xs text-[#111827]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151]">To Date</label>
              <input
                type="date"
                required
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 font-mono text-xs text-[#111827]"
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-xs font-semibold text-[#374151]">Reason for Leave</label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe medical, family, or academic reason..."
              className="mt-1 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="mt-4 rounded-lg bg-[#D94E1F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#B83B14]"
          >
            {submitting ? 'Submitting...' : 'Submit Leave Request'}
          </button>
        </form>
      )}

      <div className="rounded-2xl border border-[#EAE3DA] bg-white p-5 shadow-xs">
        <h3 className="font-display text-lg font-bold text-[#111827]">
          Leave Applications History
        </h3>
        <div className="mt-4 space-y-3">
          {leaves.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#6B7280]">No leave applications found.</p>
          ) : (
            leaves.map((lv) => (
              <div
                key={lv.id}
                className="rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#111827]">
                    {lv.studentName} ({lv.rollNo}) · {lv.year} {lv.sectionName}
                  </span>
                  <span
                    className={`font-bold uppercase ${
                      lv.status === 'approved'
                        ? 'text-emerald-600'
                        : lv.status === 'rejected'
                        ? 'text-red-600'
                        : 'text-amber-600'
                    }`}
                  >
                    {lv.status}
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs tabular-nums text-[#6B7280]">
                  {lv.fromDate} → {lv.toDate}
                </p>
                <p className="mt-2 text-sm text-[#374151]">{lv.reason}</p>
                {lv.reviewedBy && (
                  <p className="mt-2 text-xs text-[#6B7280]">
                    Reviewed by {lv.reviewedBy}
                    {lv.reviewNote ? ` · ${lv.reviewNote}` : ''}
                  </p>
                )}

                {canReview && lv.status === 'pending' && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#EAE3DA] pt-3">
                    <input
                      type="text"
                      value={reviewNotes[lv.id] || ''}
                      onChange={(e) =>
                        setReviewNotes((prev) => ({ ...prev, [lv.id]: e.target.value }))
                      }
                      placeholder="Optional remark..."
                      className="flex-1 rounded-lg border border-[#D1D5DB] bg-white px-2.5 py-1.5 text-xs text-[#111827]"
                    />
                    <button
                      type="button"
                      onClick={() => handleReview(lv, 'approved')}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReview(lv, 'rejected')}
                      className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// --- Results Panel ---
export function ResultsPanel({
  user,
  students,
  results,
  onReload,
}: {
  user: UserAccount;
  students: StudentRecord[];
  results: ResultRecord[];
  onReload: () => Promise<void>;
}) {
  const canEdit = user.role === 'super_admin' || user.role === 'admin' || user.role === 'result_editor';
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [examName, setExamName] = useState('Mid-Term 2026');
  const [position, setPosition] = useState('');
  const [remarks, setRemarks] = useState('');
  const [published, setPublished] = useState(true);
  const [subjects, setSubjects] = useState<SubjectMark[]>([
    { subject: 'English', maxMarks: 100, obtainedMarks: 80 },
    { subject: 'Urdu', maxMarks: 100, obtainedMarks: 78 },
    { subject: 'Physics', maxMarks: 85, obtainedMarks: 72 },
    { subject: 'Chemistry / Computer', maxMarks: 85, obtainedMarks: 74 },
    { subject: 'Mathematics / Biology', maxMarks: 100, obtainedMarks: 85 },
  ]);
  const [saving, setSaving] = useState(false);
  const [previewResult, setPreviewResult] = useState<ResultRecord | null>(null);

  useEffect(() => {
    if (students.length > 0 && !students.some((s) => s.id === selectedStudentId)) {
      setSelectedStudentId(students[0].id);
    }
  }, [students, selectedStudentId]);

  const computeGrade = (pct: number) => {
    if (pct >= 80) return 'A+';
    if (pct >= 70) return 'A';
    if (pct >= 60) return 'B';
    if (pct >= 50) return 'C';
    if (pct >= 40) return 'D';
    return 'F';
  };

  const handleSaveResult = async (e: React.FormEvent) => {
    e.preventDefault();
    const stu = students.find((s) => s.id === selectedStudentId);
    if (!stu || subjects.length === 0) return;
    const totalMarks = subjects.reduce((sum, s) => sum + Number(s.maxMarks || 0), 0);
    const obtainedMarks = subjects.reduce((sum, s) => sum + Number(s.obtainedMarks || 0), 0);
    const percentage = totalMarks > 0 ? Math.min(100, (obtainedMarks / totalMarks) * 100) : 0;
    const passed = percentage >= 33 && subjects.every((s) => (s.obtainedMarks / (s.maxMarks || 1)) * 100 >= 33);

    setSaving(true);
    try {
      await saveResultRecord({
        studentId: stu.id,
        studentName: stu.name,
        rollNo: stu.rollNo,
        year: stu.year,
        sectionId: stu.sectionId,
        sectionName: stu.sectionName,
        examName: examName.trim(),
        subjects,
        totalMarks,
        obtainedMarks,
        percentage,
        grade: computeGrade(percentage),
        position: position.trim(),
        passed,
        remarks: remarks.trim(),
        published,
        editorName: user.displayName,
      });
      await onReload();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {canEdit && (
        <form onSubmit={handleSaveResult} className="rounded-2xl border border-[#EAE3DA] bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE3DA] pb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#111827]">
                Result Editor &amp; Marks Entry
              </h3>
              <p className="text-xs text-[#6B7280]">
                Enter subject marks—totals, percentage, grade, and pass/fail status calculate automatically.
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-[#D94E1F]">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="accent-[#D94E1F]"
              />
              Publish to Student Portal
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#374151]">Student</label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
              >
                {students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.rollNo} · {st.name} ({st.year} {st.sectionName})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151]">Examination Name</label>
              <input
                type="text"
                required
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151]">Class Position (Optional)</label>
              <input
                type="text"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="e.g., 1st in K1"
                className="mt-1 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
              />
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {subjects.map((sub, i) => (
              <div key={i} className="grid grid-cols-12 gap-2">
                <input
                  type="text"
                  value={sub.subject}
                  onChange={(e) =>
                    setSubjects((prev) =>
                      prev.map((item, idx) => (idx === i ? { ...item, subject: e.target.value } : item)),
                    )
                  }
                  placeholder="Subject"
                  className="col-span-6 rounded-lg border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs text-[#111827]"
                />
                <input
                  type="number"
                  min={1}
                  value={sub.maxMarks}
                  onChange={(e) =>
                    setSubjects((prev) =>
                      prev.map((item, idx) =>
                        idx === i ? { ...item, maxMarks: Number(e.target.value) } : item,
                      ),
                    )
                  }
                  placeholder="Max"
                  className="col-span-2 rounded-lg border border-[#D1D5DB] bg-white px-2 py-1.5 font-mono text-xs text-[#111827]"
                />
                <input
                  type="number"
                  min={0}
                  max={sub.maxMarks}
                  value={sub.obtainedMarks}
                  onChange={(e) =>
                    setSubjects((prev) =>
                      prev.map((item, idx) =>
                        idx === i ? { ...item, obtainedMarks: Number(e.target.value) } : item,
                      ),
                    )
                  }
                  placeholder="Obtained"
                  className="col-span-3 rounded-lg border border-[#D1D5DB] bg-white px-2 py-1.5 font-mono text-xs text-[#111827]"
                />
                <button
                  type="button"
                  onClick={() => setSubjects((prev) => prev.filter((_, idx) => idx !== i))}
                  className="col-span-1 flex items-center justify-center rounded-lg border border-[#EAE3DA] text-[#6B7280] hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setSubjects((prev) => [...prev, { subject: 'Islamiat / Pak Studies', maxMarks: 50, obtainedMarks: 42 }])
              }
              className="text-xs font-bold text-[#D94E1F] hover:text-[#9A3412]"
            >
              + Add Subject Row
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Faculty / Editor remarks..."
              className="min-w-[220px] flex-1 rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-xs text-[#111827]"
            />
            <button
              type="submit"
              disabled={saving || !selectedStudentId}
              className="rounded-lg bg-[#D94E1F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#B83B14]"
            >
              {saving ? 'Saving...' : 'Save & Publish Result'}
            </button>
          </div>
        </form>
      )}

      {/* Results Ledger */}
      <div className="rounded-2xl border border-[#EAE3DA] bg-white p-5 shadow-xs">
        <h3 className="font-display text-lg font-bold text-[#111827]">
          Examination Result Cards
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#EAE3DA] uppercase text-[#6B7280]">
                <th className="py-2.5 pr-3">Roll No</th>
                <th className="px-3 py-2.5">Student</th>
                <th className="px-3 py-2.5">Exam</th>
                <th className="px-3 py-2.5 text-right">Marks</th>
                <th className="px-3 py-2.5 text-right">%</th>
                <th className="px-3 py-2.5">Grade</th>
                <th className="py-2.5 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE3DA]">
              {results.map((res) => (
                <tr key={res.id} className="hover:bg-[#FAF9F7]">
                  <td className="py-2.5 pr-3 font-mono font-bold tabular-nums text-[#D94E1F]">{res.rollNo}</td>
                  <td className="px-3 py-2.5 font-semibold text-[#111827]">{res.studentName}</td>
                  <td className="px-3 py-2.5 text-[#374151]">{res.examName}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#111827]">
                    {res.obtainedMarks}/{res.totalMarks}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono font-bold tabular-nums text-[#D94E1F]">
                    {res.percentage.toFixed(1)}%
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-[#111827]">
                    {res.grade} · {res.passed ? 'Pass' : 'Fail'}
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewResult(res)}
                        className="rounded-md border border-[#D94E1F]/40 bg-[#FFF4EE] px-2.5 py-1 text-[11px] font-bold text-[#B83B14] hover:border-[#D94E1F]"
                      >
                        Print Card
                      </button>
                      {(user.role === 'super_admin' || user.role === 'admin') && (
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteResultRecord(res.id);
                            await onReload();
                          }}
                          className="text-[#6B7280] hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {results.length === 0 && (
            <p className="py-6 text-center text-sm text-[#6B7280]">No published result cards available yet.</p>
          )}
        </div>
      </div>

      {previewResult && (
        <PrintableResultCardModal
          result={previewResult}
          onClose={() => setPreviewResult(null)}
        />
      )}
    </div>
  );
}

// --- In-App Notification Bell & Drawer ---
export function NotificationCenter({
  user,
  notifications,
}: {
  user: UserAccount;
  notifications: NotificationItem[];
}) {
  const [open, setOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.readBy?.includes(user.uid)).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative inline-flex items-center gap-2 rounded-lg border border-[#EAE3DA] bg-white px-3 py-2 text-xs font-semibold text-[#111827] shadow-xs hover:border-[#D94E1F]"
      >
        <Bell className="h-4 w-4 text-[#D94E1F]" />
        <span>Alerts</span>
        {unreadCount > 0 && (
          <span className="rounded bg-[#D94E1F] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 rounded-2xl border border-[#EAE3DA] bg-white p-4 shadow-2xl sm:w-96">
          <div className="flex items-center justify-between border-b border-[#EAE3DA] pb-2.5">
            <h4 className="font-display text-sm font-bold text-[#111827]">
              College Notification Center
            </h4>
            <button type="button" onClick={() => setOpen(false)} className="text-[#6B7280] hover:text-[#111827]">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 max-h-80 space-y-2.5 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#6B7280]">No notifications yet.</p>
            ) : (
              notifications.map((n) => {
                const isRead = n.readBy?.includes(user.uid);
                return (
                  <div
                    key={n.id}
                    onClick={() => markNotificationRead(n.id, user.uid, n.readBy)}
                    className={`cursor-pointer rounded-xl border p-3 text-xs transition-colors ${
                      isRead
                        ? 'border-[#EAE3DA] bg-[#FAF9F7] text-[#6B7280]'
                        : 'border-[#D94E1F]/40 bg-[#FFF4EE] text-[#111827]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#D94E1F] capitalize">{n.category}</span>
                      {!isRead && <span className="text-[10px] font-semibold text-[#B83B14]">Unread</span>}
                    </div>
                    <p className="mt-1 font-bold">{n.title}</p>
                    <p className="mt-1 leading-relaxed text-[#4B5563]">{n.body}</p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
