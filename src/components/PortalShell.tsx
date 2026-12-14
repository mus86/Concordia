import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import {
  Award,
  BookOpen,
  Building2,
  CalendarCheck,
  Code2,
  Database,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  RefreshCw,
  Shield,
  Sliders,
  UserCheck,
  Users,
} from 'lucide-react';
import { db, handleFirestoreError, logOut, OperationType } from '../lib/firebase';
import {
  fetchAttendance,
  fetchInquiries,
  fetchLeaveApplications,
  fetchResults,
  fetchSections,
  fetchStaffRecords,
  fetchStudents,
  seedInitialCollegeDatabase,
  sortInquiriesNewestFirst,
  syncOfficialClassesAndFaculty,
} from '../services/collegeService';
import type {
  AttendanceRecord,
  Branch,
  GalleryItem,
  Inquiry,
  LeaveApplication,
  Notice,
  NotificationItem,
  PublicPage,
  ResultRecord,
  Section,
  SiteConfig,
  StaffRecord,
  StudentRecord,
  UserAccount,
  UserRole,
} from '../types/college';
import {
  AttendancePanel,
  LeavePanel,
  NotificationCenter,
  ResultsPanel,
  SectionChatRoom,
} from './PortalWorkspaceParts';
import {
  AdminAnalyticsCharts,
  SectionManager,
  StaffManager,
  StudentManager,
} from './AdminManagers';
import {
  AdmissionInquiriesManager,
  CmsEditor,
  GalleryManager,
  NoticesAndBranchesManager,
  SqlAndDeployReference,
} from './AdminContentAndBlueprint';
import { ResilientImage } from './ResilientImage';
import { CAMPUS_IMAGES, DEFAULT_SECTIONS } from '../data/defaultData';

type PortalTab =
  | 'overview'
  | 'students'
  | 'inquiries'
  | 'staff'
  | 'sections'
  | 'attendance'
  | 'results'
  | 'leaves'
  | 'chat'
  | 'gallery'
  | 'cms'
  | 'notices_branches'
  | 'blueprint'
  | 'profile';

interface PortalShellProps {
  user: UserAccount;
  config: SiteConfig;
  branches: Branch[];
  gallery: GalleryItem[];
  notices: Notice[];
  onRefreshPublic: () => Promise<void>;
  onNavigatePublic?: (page: PublicPage) => void;
  onSignedOut: () => void;
}

export function PortalShell({
  user,
  config,
  branches,
  gallery,
  notices,
  onRefreshPublic,
  onNavigatePublic,
  onSignedOut,
}: PortalShellProps) {
  const isTrueAdmin = user.role === 'super_admin' || user.role === 'admin';
  const [previewRole, setPreviewRole] = useState<UserRole>(user.role);
  const effectiveRole: UserRole = isTrueAdmin ? previewRole : user.role;

  const [activeTab, setActiveTab] = useState<PortalTab>(
    user.role === 'student' ? 'profile' : user.role === 'result_editor' ? 'results' : 'overview',
  );
  const selectTab = useCallback((tab: PortalTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedDone, setSeedDone] = useState(false);
  const [syncingOfficial, setSyncingOfficial] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const [sections, setSections] = useState<Section[]>([]);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [staffRecords, setStaffRecords] = useState<StaffRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveApplication[]>([]);
  const [results, setResults] = useState<ResultRecord[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [staffRosterSectionFilter, setStaffRosterSectionFilter] = useState<string>('all');
  const [selectedChatSectionId, setSelectedChatSectionId] = useState<string>(user.sectionId || '');

  const openSectionChat = useCallback((sectionId: string) => {
    setSelectedChatSectionId(sectionId);
    setActiveTab('chat');
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  const loadPortalData = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const [secList, stuList, attList, lvList, resList] = await Promise.all([
          fetchSections(),
          fetchStudents(user),
          fetchAttendance(user),
          fetchLeaveApplications(user),
          fetchResults(user),
        ]);
        setSections(secList);
        setStudents(stuList);
        setAttendance(attList);
        setLeaves(lvList);
        setResults(resList);

        if (
          user.role === 'super_admin' ||
          user.role === 'admin' ||
          user.role === 'teacher' ||
          user.role === 'incharge' ||
          user.role === 'result_editor'
        ) {
          const stfList = await fetchStaffRecords(user);
          setStaffRecords(stfList);
        }
        if (user.role === 'super_admin' || user.role === 'admin') {
          const inqList = await fetchInquiries();
          setInquiries(inqList);
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [user],
  );

  const reloadPortalQuietly = useCallback(() => loadPortalData(true), [loadPortalData]);

  useEffect(() => {
    loadPortalData(false);
  }, [loadPortalData]);

  // Live Notifications listener (Admin reads all; students/staff merge global + section alerts)
  useEffect(() => {
    const path = 'notifications';
    if (user.role === 'super_admin' || user.role === 'admin') {
      const q = query(collection(db, path), limit(40));
      return onSnapshot(
        q,
        (snap) => {
          setNotifications(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationItem, 'id'>) })),
          );
        },
        (err) => {
          handleFirestoreError(err, OperationType.LIST, path);
        },
      );
    }

    let globalItems: NotificationItem[] = [];
    let sectionItems: NotificationItem[] = [];
    const syncMerged = () => {
      const map = new Map<string, NotificationItem>();
      [...globalItems, ...sectionItems].forEach((n) => map.set(n.id, n));
      setNotifications(Array.from(map.values()));
    };

    const unsubAll = onSnapshot(
      query(collection(db, path), where('targetScope', '==', 'all'), limit(25)),
      (snap) => {
        globalItems = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<NotificationItem, 'id'>),
        }));
        syncMerged();
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      },
    );

    const targetSec = user.sectionId || user.assignedSections?.[0] || '';
    const unsubSec = targetSec
      ? onSnapshot(
          query(collection(db, path), where('targetSectionId', '==', targetSec), limit(25)),
          (snap) => {
            sectionItems = snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<NotificationItem, 'id'>),
            }));
            syncMerged();
          },
          (err) => {
            handleFirestoreError(err, OperationType.LIST, path);
          },
        )
      : () => {};

    return () => {
      unsubAll();
      unsubSec();
    };
  }, [user]);

  // Live Admission Inquiries listener for Admins
  useEffect(() => {
    if (!isTrueAdmin) return;
    const path = 'inquiries';
    const q = query(collection(db, path), limit(100));
    return onSnapshot(
      q,
      (snap) => {
        setInquiries(
          sortInquiriesNewestFirst(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Inquiry, 'id'>) })),
          ),
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      },
    );
  }, [isTrueAdmin]);

  const effectiveSections: Section[] = useMemo(
    () => (sections.length > 0 ? sections : (DEFAULT_SECTIONS as Section[])),
    [sections],
  );

  const effectiveUser: UserAccount = useMemo(() => {
    if (!isTrueAdmin || previewRole === user.role) return user;
    if (previewRole === 'student' && students[0]) {
      return {
        ...user,
        role: 'student',
        displayName: `${students[0].name} (Preview)`,
        linkedEntityId: students[0].id,
        sectionId: students[0].sectionId,
      };
    }
    return {
      ...user,
      role: previewRole,
      assignedSections: effectiveSections.map((s) => s.id),
    };
  }, [isTrueAdmin, previewRole, user, students, effectiveSections]);

  const pendingInquiriesCount = useMemo(
    () => inquiries.filter((i) => i.status === 'pending').length,
    [inquiries],
  );

  const navItems = useMemo(() => {
    const items: Array<{ id: PortalTab; label: string; icon: typeof LayoutDashboard }> = [];
    if (effectiveRole === 'super_admin' || effectiveRole === 'admin') {
      items.push(
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'students', label: 'Students', icon: GraduationCap },
        {
          id: 'inquiries',
          label: pendingInquiriesCount > 0 ? `Admissions (${pendingInquiriesCount})` : 'Admissions',
          icon: Inbox,
        },
        { id: 'staff', label: 'Teachers & Staff', icon: UserCheck },
        { id: 'sections', label: 'Classes (Folders)', icon: BookOpen },
        { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
        { id: 'results', label: 'Results', icon: Award },
        { id: 'leaves', label: 'Leave Requests', icon: FileText },
        { id: 'chat', label: 'Section Chat', icon: MessageSquare },
        { id: 'gallery', label: 'Photo Gallery', icon: ImageIcon },
        { id: 'cms', label: 'Website CMS', icon: Globe },
        { id: 'notices_branches', label: 'Notices & Branches', icon: Building2 },
        { id: 'blueprint', label: 'SQL & Deploy', icon: Code2 },
      );
    } else if (effectiveRole === 'teacher' || effectiveRole === 'incharge') {
      items.push(
        { id: 'overview', label: 'Teacher Desk', icon: LayoutDashboard },
        { id: 'attendance', label: 'Mark Attendance', icon: CalendarCheck },
        { id: 'leaves', label: 'Leave Approvals', icon: FileText },
        { id: 'chat', label: 'Section Chat', icon: MessageSquare },
        { id: 'students', label: 'Section Roster', icon: Users },
        { id: 'profile', label: 'My Profile', icon: UserCheck },
      );
    } else if (effectiveRole === 'result_editor') {
      items.push(
        { id: 'results', label: 'Result Editor', icon: Award },
        { id: 'chat', label: 'Class Chat', icon: MessageSquare },
        { id: 'profile', label: 'My Profile', icon: UserCheck },
      );
    } else {
      items.push(
        { id: 'profile', label: 'Student Profile', icon: GraduationCap },
        { id: 'chat', label: 'Class Chat', icon: MessageSquare },
        { id: 'attendance', label: 'My Attendance', icon: CalendarCheck },
        { id: 'leaves', label: 'Leave Requests', icon: FileText },
        { id: 'results', label: 'Result Cards', icon: Award },
      );
    }
    return items;
  }, [effectiveRole, pendingInquiriesCount]);

  const studentSelf = students.find((s) => s.id === effectiveUser.linkedEntityId) || students[0];
  const staffSelf = staffRecords.find((s) => s.id === effectiveUser.linkedEntityId);
  const studentSection = effectiveSections.find((s) => s.id === (studentSelf?.sectionId || effectiveUser.sectionId));

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setSyncMessage(null);
    try {
      await seedInitialCollegeDatabase(user.uid, user.displayName);
      await Promise.all([reloadPortalQuietly(), onRefreshPublic()]);
      setSeedDone(true);
    } finally {
      setSeeding(false);
    }
  };

  const handleSyncOfficialData = async () => {
    setSyncingOfficial(true);
    setSyncMessage(null);
    try {
      await syncOfficialClassesAndFaculty();
      await Promise.all([reloadPortalQuietly(), onRefreshPublic()]);
      setSyncMessage(
        'Synced official 1st Year (I1–I7), 2nd Year (K1–K7), Principal Irfan Ahmad, Vice Principal Mr. Imran, and Class Incharge Mr. Imtiaz (K1 & K2).',
      );
    } finally {
      setSyncingOfficial(false);
    }
  };

  return (
    <div className="bg-concordia-canvas min-h-[82vh] text-[#111827]">
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="no-print border-b border-[#EAE3DA] bg-white p-4 lg:min-h-[82vh] lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
          <div className="border-b border-[#EAE3DA] pb-4">
            <div className="mb-3 flex items-center gap-2.5 rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] p-2">
              <img
                src={CAMPUS_IMAGES.logo}
                alt="Concordia College Logo"
                className="h-7 w-auto object-contain"
              />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#D94E1F]">
              {effectiveRole.replace('_', ' ')} Portal
            </p>
            <p className="mt-1 truncate font-display text-base font-bold text-[#111827]">
              {effectiveUser.displayName}
            </p>
            <p className="truncate text-xs text-[#6B7280]">{user.email}</p>
          </div>

          <nav className="mt-4 flex gap-1.5 overflow-x-auto scroll-smooth pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#D94E1F] text-white shadow-sm'
                      : 'text-[#374151] hover:bg-[#FFF4EE] hover:text-[#B83B14]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-6 hidden border-t border-[#EAE3DA] pt-4 lg:block">
            <button
              type="button"
              onClick={async () => {
                await logOut();
                onSignedOut();
              }}
              className="flex w-full items-center gap-2 rounded-lg border border-[#EAE3DA] bg-[#FAF9F7] px-3 py-2 text-xs font-semibold text-[#374151] hover:border-[#D94E1F] hover:text-[#D94E1F]"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
            <p className="mt-4 text-center text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
              Powered by <span className="text-[#D94E1F]">Zelqavi Web Studio</span>
            </p>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {/* Workspace Header */}
          <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE3DA] pb-4">
            <div>
              <p className="text-xs font-medium text-[#6B7280]">
                Concordia College Sahiwal · Powered by Zelqavi Web Studio
              </p>
              <h1 className="font-display text-2xl font-bold text-[#111827]">
                {navItems.find((i) => i.id === activeTab)?.label || 'Workspace'}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {isTrueAdmin && (
                <div className="flex items-center gap-1.5 rounded-lg border border-[#EAE3DA] bg-white px-2.5 py-1.5 text-xs shadow-xs">
                  <Shield className="h-3.5 w-3.5 text-[#D94E1F]" />
                  <span className="text-[#6B7280]">View as:</span>
                  <select
                    value={previewRole}
                    onChange={(e) => {
                      const next = e.target.value as UserRole;
                      setPreviewRole(next);
                      setActiveTab(next === 'student' ? 'profile' : next === 'result_editor' ? 'results' : 'overview');
                    }}
                    className="bg-transparent font-semibold text-[#111827] focus:outline-none"
                  >
                    <option value="super_admin">Super Admin</option>
                    <option value="incharge">Class Incharge</option>
                    <option value="teacher">Teacher</option>
                    <option value="result_editor">Result Editor</option>
                    <option value="student">Student</option>
                  </select>
                </div>
              )}

              <NotificationCenter user={effectiveUser} notifications={notifications} />

              <button
                type="button"
                onClick={async () => {
                  await logOut();
                  onSignedOut();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE3DA] bg-white px-3 py-2 text-xs font-semibold text-[#374151] lg:hidden"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {/* Super Admin First-Run Bootstrap Banner */}
          {isTrueAdmin && sections.length === 0 && !loading && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#D94E1F] to-[#9A3412] p-5 text-white shadow-md">
              <div>
                <p className="font-display text-base font-bold text-white">
                  Initialize Concordia College Sahiwal Database
                </p>
                <p className="mt-1 text-xs text-orange-100">
                  Populate starter 1st Year &amp; 2nd Year sections, sample students, faculty accounts (Teacher, Incharge, Result Editor), Punjab branches, gallery, and notices in one click.
                </p>
              </div>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedDatabase}
                className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-xs font-bold text-[#B83B14] hover:bg-orange-50 disabled:opacity-60"
              >
                <Database className="h-4 w-4" />
                {seeding ? 'Initializing...' : 'Initialize Starter Data'}
              </button>
            </div>
          )}

          {seedDone && (
            <div className="mb-6 rounded-lg border border-emerald-300 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-900">
              College database initialized! Sample Student (Roll: <code className="font-mono font-bold">SWL-101</code> / Pass: <code className="font-mono font-bold">pass101</code>) and Staff/Admin credentials are ready in Students / Staff / SQL &amp; Deploy tabs.
            </div>
          )}

          {syncMessage && (
            <div className="mb-6 rounded-lg border border-emerald-300 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-900">
              {syncMessage}
            </div>
          )}

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-3">
              {[1, 2, 3].map((k) => (
                <div key={k} className="h-28 animate-pulse rounded-xl border border-[#EAE3DA] bg-white" />
              ))}
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Super Admin Master Command Banner */}
                  {(effectiveRole === 'super_admin' || effectiveRole === 'admin') && (
                    <div className="rounded-2xl border border-[#D94E1F]/25 bg-white p-5 shadow-xs">
                      <div className="flex flex-col justify-between gap-4 border-b border-[#EAE3DA] pb-4 lg:flex-row lg:items-center">
                        <div>
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#D94E1F]">
                            <Sliders className="h-3.5 w-3.5" />
                            Admin Master Control Center
                          </span>
                          <h2 className="mt-1 font-display text-xl font-bold text-[#111827]">
                            Full College Website, Classes &amp; Portal Control
                          </h2>
                          <p className="mt-0.5 text-xs text-[#6B7280]">
                            Control every student, teacher, 1st &amp; 2nd Year section (I1–I7 &amp; K1–K7), attendance register, result card, gallery photo, notice, and CMS headline from one dashboard.
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={syncingOfficial}
                            onClick={handleSyncOfficialData}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D94E1F] bg-[#FFF4EE] px-3.5 py-2 text-xs font-bold text-[#B83B14] hover:bg-[#D94E1F] hover:text-white transition-colors disabled:opacity-60"
                          >
                            <RefreshCw className={`h-3.5 w-3.5 ${syncingOfficial ? 'animate-spin' : ''}`} />
                            {syncingOfficial ? 'Syncing...' : 'Sync Official I1–K7 & Faculty'}
                          </button>

                          <button
                            type="button"
                            disabled={seeding}
                            onClick={handleSeedDatabase}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#D94E1F] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#B83B14] transition-colors disabled:opacity-60"
                          >
                            <Database className="h-3.5 w-3.5" />
                            {seeding ? 'Seeding...' : 'Initialize / Reset Starter Data'}
                          </button>

                          {onNavigatePublic && (
                            <button
                              type="button"
                              onClick={() => onNavigatePublic('sections')}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE3DA] bg-[#FAF9F7] px-3.5 py-2 text-xs font-semibold text-[#374151] hover:border-[#D94E1F] hover:text-[#D94E1F]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Public Classes Page
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Quick-Control Module Tiles */}
                      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                          {
                            tab: 'students' as PortalTab,
                            title: 'Manage Students',
                            stat: `${students.length} enrolled`,
                            desc: 'Add, edit, promote sections, reset login links',
                            icon: GraduationCap,
                          },
                          {
                            tab: 'staff' as PortalTab,
                            title: 'Teachers & Public Faculty',
                            stat: `${staffRecords.length} staff IDs`,
                            desc: 'Manage portal staff IDs & About page faculty cards',
                            icon: UserCheck,
                          },
                          {
                            tab: 'sections' as PortalTab,
                            title: '1st & 2nd Year Classes',
                            stat: `${sections.length} active wings`,
                            desc: 'Control I1–I7, K1–K7, merged wings & Mr. Imtiaz',
                            icon: BookOpen,
                          },
                          {
                            tab: 'attendance' as PortalTab,
                            title: 'Attendance Registers',
                            stat: `${attendance.length} logs`,
                            desc: 'Review daily registers & export CSV reports',
                            icon: CalendarCheck,
                          },
                          {
                            tab: 'results' as PortalTab,
                            title: 'Exam Results & DMC',
                            stat: `${results.length} records`,
                            desc: 'Publish grades, toppers & printable transcripts',
                            icon: Award,
                          },
                          {
                            tab: 'leaves' as PortalTab,
                            title: 'Leave Approvals',
                            stat: `${leaves.filter((l) => l.status === 'pending').length} pending`,
                            desc: 'Approve or decline student leave applications',
                            icon: FileText,
                          },
                          {
                            tab: 'chat' as PortalTab,
                            title: 'Section Chat & Broadcasts',
                            stat: 'Live rooms',
                            desc: 'Send official announcements to any I1–K7 class',
                            icon: MessageSquare,
                          },
                          {
                            tab: 'cms' as PortalTab,
                            title: 'Website CMS & Copy',
                            stat: 'Live site',
                            desc: 'Edit Principal, Director, Hero, Vision & Contact',
                            icon: Globe,
                          },
                          {
                            tab: 'gallery' as PortalTab,
                            title: 'Campus Photo Gallery',
                            stat: `${gallery.length} photos`,
                            desc: 'Upload & organize Concordia campus events',
                            icon: ImageIcon,
                          },
                          {
                            tab: 'inquiries' as PortalTab,
                            title: 'Student Admissions Inbox',
                            stat: `${pendingInquiriesCount} pending · ${inquiries.length} total`,
                            desc: 'View student applications & contact via WhatsApp/Call/Email',
                            icon: Inbox,
                          },
                          {
                            tab: 'notices_branches' as PortalTab,
                            title: 'Notices & Campus Branches',
                            stat: `${notices.length} notices · ${branches.length} branches`,
                            desc: 'Publish announcements & Punjab branch locations',
                            icon: Building2,
                          },
                          {
                            tab: 'blueprint' as PortalTab,
                            title: 'Credentials & SQL Blueprint',
                            stat: 'Docs & IDs',
                            desc: 'View starter staff/student IDs & PostgreSQL SQL',
                            icon: Code2,
                          },
                        ].map((tile) => {
                          const TileIcon = tile.icon;
                          return (
                            <button
                              key={tile.tab}
                              type="button"
                              onClick={() => selectTab(tile.tab)}
                              className="group flex flex-col justify-between rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] p-4 text-left transition-all hover:border-[#D94E1F] hover:bg-white hover:shadow-sm"
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2">
                                  <TileIcon className="h-4 w-4 text-[#D94E1F]" />
                                  <span className="font-mono text-[10px] font-bold text-[#9A3412]">
                                    {tile.stat}
                                  </span>
                                </div>
                                <p className="mt-2.5 font-display text-sm font-bold text-[#111827] group-hover:text-[#D94E1F]">
                                  {tile.title}
                                </p>
                                <p className="mt-1 text-[11px] leading-relaxed text-[#6B7280]">
                                  {tile.desc}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border border-[#EAE3DA] bg-white p-5 shadow-xs">
                      <p className="text-xs font-medium text-[#6B7280]">Enrolled Students</p>
                      <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#111827]">
                        {students.length}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#EAE3DA] bg-white p-5 shadow-xs">
                      <p className="text-xs font-medium text-[#6B7280]">Active Sections (1st/2nd Yr)</p>
                      <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#D94E1F]">
                        {sections.length}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#EAE3DA] bg-white p-5 shadow-xs">
                      <p className="text-xs font-medium text-[#6B7280]">Pending Leaves</p>
                      <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-amber-600">
                        {leaves.filter((l) => l.status === 'pending').length}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => isTrueAdmin && selectTab('inquiries')}
                      className={`rounded-xl border border-[#EAE3DA] bg-white p-5 text-left shadow-xs ${
                        isTrueAdmin ? 'transition-colors hover:border-[#D94E1F]' : ''
                      }`}
                    >
                      <p className="text-xs font-medium text-[#6B7280]">
                        {isTrueAdmin ? 'Admission Inquiries' : 'Published Results'}
                      </p>
                      <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-emerald-600">
                        {isTrueAdmin ? inquiries.length : results.length}
                      </p>
                      {isTrueAdmin && pendingInquiriesCount > 0 && (
                        <p className="mt-1 text-[11px] font-semibold text-[#D94E1F]">
                          {pendingInquiriesCount} pending — View &amp; Contact →
                        </p>
                      )}
                    </button>
                  </div>

                  <AdminAnalyticsCharts
                    sections={sections}
                    students={students}
                    attendance={attendance}
                    results={results}
                  />
                </div>
              )}

              {/* Profile Tab (Student or Staff) */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  {effectiveRole === 'student' && studentSelf ? (
                    <div className="rounded-2xl border border-[#EAE3DA] bg-white p-6 shadow-xs">
                      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#EAE3DA] bg-[#FAF9F7]">
                          <ResilientImage
                            src={studentSelf.photoUrl || CAMPUS_IMAGES.quad}
                            alt={studentSelf.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-mono text-xs font-bold text-[#D94E1F]">
                            Student ID: {studentSelf.studentCode} · Roll No: {studentSelf.rollNo}
                          </p>
                          <h2 className="mt-1 font-display text-2xl font-bold text-[#111827]">
                            {studentSelf.name}
                          </h2>
                          <p className="mt-1 text-sm text-[#374151]">
                            {studentSelf.year} · {studentSelf.sectionName} · {studentSelf.stream}
                          </p>
                          <p className="mt-1 text-xs text-[#6B7280]">
                            {studentSection?.inchargeName ? `Class Incharge: ${studentSection.inchargeName} · ` : ''}
                            Room: {studentSection?.room || 'Main Block'}
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 grid gap-4 border-t border-[#EAE3DA] pt-5 text-xs sm:grid-cols-3">
                        <div>
                          <p className="text-[#6B7280]">Father / Guardian</p>
                          <p className="mt-1 font-semibold text-[#111827]">
                            {studentSelf.guardianName || '—'}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#6B7280]">Contact Phone</p>
                          <p className="mt-1 font-mono font-semibold text-[#111827]">{studentSelf.phone || '—'}</p>
                        </div>
                        <div>
                          <p className="text-[#6B7280]">Admission Date</p>
                          <p className="mt-1 font-mono font-semibold text-[#111827]">
                            {studentSelf.admissionDate || '—'}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 border-t border-[#EAE3DA] pt-4">
                        <button
                          type="button"
                          onClick={() => openSectionChat(studentSelf.sectionId)}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#00A884] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#008069]"
                        >
                          <MessageSquare className="h-4 w-4" />
                          Open {studentSelf.year} · {studentSelf.sectionName} WhatsApp Chat
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-[#EAE3DA] bg-white p-6 shadow-xs">
                      <p className="text-xs font-bold uppercase tracking-widest text-[#D94E1F]">
                        {effectiveRole.replace('_', ' ')} Profile
                      </p>
                      <h2 className="mt-1 font-display text-2xl font-bold text-[#111827]">
                        {staffSelf?.name || effectiveUser.displayName}
                      </h2>
                      <p className="mt-1 text-sm text-[#374151]">
                        {staffSelf?.designation || 'Academic Faculty'} · {staffSelf?.department || 'Concordia College Sahiwal'}
                      </p>
                      {staffSelf?.qualification && (
                        <p className="mt-2 text-xs font-semibold text-[#9A3412]">
                          Qualification: {staffSelf.qualification}
                        </p>
                      )}
                      <p className="mt-3 text-xs text-[#6B7280]">
                        Class Access: Unrestricted across all {effectiveSections.length} classes (1st &amp; 2nd Year)
                      </p>
                      <div className="mt-4">
                        <button
                          type="button"
                          onClick={() => openSectionChat(effectiveSections[0]?.id || '')}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#00A884] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#008069]"
                        >
                          <MessageSquare className="h-4 w-4" />
                          Open Any Class WhatsApp Chat
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Students Tab */}
              {activeTab === 'students' && (
                isTrueAdmin ? (
                  <StudentManager
                    sections={effectiveSections}
                    students={students}
                    attendance={attendance}
                    results={results}
                    onReload={reloadPortalQuietly}
                  />
                ) : (
                  <div className="rounded-2xl border border-[#EAE3DA] bg-white p-5 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display text-lg font-bold text-[#111827]">
                          All Classes Student Roster (Unrestricted Staff Access)
                        </h3>
                        <p className="text-xs text-[#6B7280]">
                          Staff &amp; Admins can enter any 1st Year (I1–I7) or 2nd Year (K1–K7) class without restriction.
                        </p>
                      </div>
                      <select
                        value={staffRosterSectionFilter}
                        onChange={(e) => setStaffRosterSectionFilter(e.target.value)}
                        className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827]"
                      >
                        <option value="all">All Classes ({students.length})</option>
                        {effectiveSections.map((sec) => (
                          <option key={sec.id} value={sec.id}>
                            {sec.year} · {sec.name} ({sec.stream})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#EAE3DA] uppercase text-[#6B7280]">
                            <th className="py-2 pr-3">Roll No</th>
                            <th className="px-3 py-2">Name</th>
                            <th className="px-3 py-2">Year &amp; Section</th>
                            <th className="py-2 pl-3">Stream</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAE3DA]">
                          {students
                            .filter((st) =>
                              staffRosterSectionFilter === 'all' ? true : st.sectionId === staffRosterSectionFilter,
                            )
                            .map((st) => (
                              <tr key={st.id}>
                                <td className="py-2 pr-3 font-mono font-semibold text-[#D94E1F]">{st.rollNo}</td>
                                <td className="px-3 py-2 font-semibold text-[#111827]">{st.name}</td>
                                <td className="px-3 py-2 text-[#374151]">
                                  {st.year} · {st.sectionName}
                                </td>
                                <td className="py-2 pl-3 text-[#6B7280]">{st.stream}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )
              )}

              {activeTab === 'inquiries' && isTrueAdmin && (
                <AdmissionInquiriesManager
                  inquiries={inquiries}
                  sections={effectiveSections}
                  onReload={reloadPortalQuietly}
                />
              )}

              {activeTab === 'staff' && isTrueAdmin && (
                <StaffManager
                  sections={effectiveSections}
                  staffRecords={staffRecords}
                  onReload={reloadPortalQuietly}
                  onRefreshPublic={onRefreshPublic}
                />
              )}

              {activeTab === 'sections' && isTrueAdmin && (
                <SectionManager
                  sections={effectiveSections}
                  staffRecords={staffRecords}
                  students={students}
                  onReload={reloadPortalQuietly}
                  onRefreshPublic={onRefreshPublic}
                  onOpenSectionChat={openSectionChat}
                />
              )}

              {activeTab === 'attendance' && (
                <AttendancePanel
                  user={effectiveUser}
                  sections={effectiveSections}
                  students={students}
                  attendance={attendance}
                  onReload={reloadPortalQuietly}
                />
              )}

              {activeTab === 'results' && (
                <ResultsPanel
                  user={effectiveUser}
                  students={students}
                  results={results}
                  onReload={reloadPortalQuietly}
                />
              )}

              {activeTab === 'leaves' && (
                <LeavePanel
                  user={effectiveUser}
                  studentSelf={studentSelf}
                  leaves={leaves}
                  onReload={reloadPortalQuietly}
                />
              )}

              {activeTab === 'chat' && (
                <SectionChatRoom
                  user={effectiveUser}
                  sections={effectiveSections}
                  canBroadcastAll={isTrueAdmin}
                  initialSectionId={selectedChatSectionId || effectiveUser.sectionId || effectiveSections[0]?.id}
                />
              )}

              {activeTab === 'gallery' && isTrueAdmin && (
                <GalleryManager items={gallery} onReload={onRefreshPublic} />
              )}

              {activeTab === 'cms' && isTrueAdmin && (
                <CmsEditor config={config} onReload={onRefreshPublic} />
              )}

              {activeTab === 'notices_branches' && isTrueAdmin && (
                <NoticesAndBranchesManager
                  notices={notices}
                  branches={branches}
                  inquiries={inquiries}
                  onReload={async () => {
                    await Promise.all([reloadPortalQuietly(), onRefreshPublic()]);
                  }}
                  onOpenInquiries={() => selectTab('inquiries')}
                />
              )}

              {activeTab === 'blueprint' && isTrueAdmin && <SqlAndDeployReference />}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>
    </div>
  );
}
