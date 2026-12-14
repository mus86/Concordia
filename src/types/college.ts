export type UserRole =
  | 'super_admin'
  | 'admin'
  | 'teacher'
  | 'incharge'
  | 'result_editor'
  | 'student';

export type PublicPage =
  | 'home'
  | 'about'
  | 'sections'
  | 'gallery'
  | 'locations'
  | 'admissions'
  | 'portal'
  | 'studio';

export interface SiteConfig {
  collegeName: string;
  portalBrand: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  welcomeTitle: string;
  welcomeMessage: string;
  principalName: string;
  principalTitle: string;
  principalMessage: string;
  principalPhoto: string;
  directorName: string;
  directorTitle: string;
  directorMessage: string;
  directorPhoto: string;
  vicePrincipalName: string;
  vicePrincipalBio: string;
  vision: string;
  mission: string;
  history: string;
  admissionStatus: string;
  contactPhone: string;
  contactEmail: string;
  whatsappNumber: string;
  address: string;
  updatedAt?: unknown;
}

export interface Branch {
  id: string;
  name: string;
  city: string;
  region?: string;
  address: string;
  phone: string;
  email?: string;
  timings?: string;
  isMain?: boolean;
  lat: number;
  lng: number;
  mapX?: number;
  mapY?: number;
  programs?: string;
  createdAt?: unknown;
}

export interface GalleryItem {
  id: string;
  title: string;
  album: string;
  caption: string;
  imageUrl: string;
  eventDate?: string;
  createdAt?: unknown;
}

export interface Notice {
  id: string;
  title: string;
  category: string;
  summary: string;
  publishedDate: string;
  pinned?: boolean;
  createdAt?: unknown;
}

export interface StaffPublic {
  id: string;
  name: string;
  designation: string;
  department: string;
  qualification: string;
  bio?: string;
  photoUrl?: string;
  category: 'leadership' | 'faculty' | 'admin_staff';
  createdAt?: unknown;
}

export interface Inquiry {
  id: string;
  type: 'admission_application' | 'admission_inquiry' | 'contact';
  applicantName: string;
  guardianName?: string;
  email?: string;
  phone: string;
  program?: string;
  year?: string;
  matricMarks?: string;
  branch?: string;
  message?: string;
  status: 'pending' | 'reviewed' | 'admitted' | 'archived';
  createdAt?: unknown;
}

export interface Section {
  id: string;
  name: string;
  year: '1st Year' | '2nd Year';
  stream: string;
  room?: string;
  inchargeStaffId?: string;
  inchargeName?: string;
  teacherNames?: string;
  createdAt?: unknown;
}

export interface UserAccount {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  linkedEntityId?: string;
  sectionId?: string;
  assignedSections?: string[];
  credId?: string;
  updatedAt?: unknown;
}

export interface PortalCredential {
  id: string;
  credType: 'student' | 'staff';
  identifier: string;
  displayName: string;
  role: Exclude<UserRole, 'super_admin'>;
  linkedEntityId: string;
  sectionId?: string;
  assignedSections?: string[];
  salt: string;
  passcodeHash: string;
  claimedByUid?: string | null;
  claimedAt?: unknown;
}

export interface StudentRecord {
  id: string;
  studentCode: string;
  rollNo: string;
  name: string;
  guardianName?: string;
  year: '1st Year' | '2nd Year';
  sectionId: string;
  sectionName: string;
  stream?: string;
  phone?: string;
  email?: string;
  address?: string;
  admissionDate?: string;
  photoUrl?: string;
  uid?: string | null;
  status: 'active' | 'inactive' | 'graduated';
  createdAt?: unknown;
}

export interface StaffRecord {
  id: string;
  specialId: string;
  name: string;
  role: 'admin' | 'teacher' | 'incharge' | 'result_editor';
  designation: string;
  department: string;
  qualification?: string;
  phone?: string;
  email?: string;
  assignedSections: string[];
  photoUrl?: string;
  uid?: string | null;
  createdAt?: unknown;
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'leave';

export interface AttendanceRecord {
  id: string;
  date: string;
  year: '1st Year' | '2nd Year';
  sectionId: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  status: AttendanceStatus;
  remarks?: string;
  markedByUid: string;
  markedByName?: string;
  updatedAt?: unknown;
}

export interface LeaveApplication {
  id: string;
  studentId: string;
  studentUid?: string;
  studentName: string;
  rollNo: string;
  year: '1st Year' | '2nd Year';
  sectionId: string;
  sectionName?: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SubjectMark {
  subject: string;
  maxMarks: number;
  obtainedMarks: number;
}

export interface ResultRecord {
  id: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  year: '1st Year' | '2nd Year';
  sectionId: string;
  sectionName?: string;
  examName: string;
  subjects: SubjectMark[];
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  grade: string;
  position?: string;
  passed: boolean;
  remarks?: string;
  published: boolean;
  editorName?: string;
  updatedAt?: unknown;
}

export interface SectionMessage {
  id: string;
  sectionId: string;
  senderUid: string;
  senderName: string;
  senderRole: string;
  messageType: 'text' | 'photo' | 'file' | 'link' | 'announcement';
  text: string;
  attachmentUrl?: string;
  attachmentName?: string;
  createdAt?: unknown;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  category: 'attendance' | 'leave' | 'result' | 'announcement' | 'notice';
  targetScope: 'all' | 'section' | 'user';
  targetSectionId?: string;
  targetUid?: string;
  readBy?: string[];
  createdAt?: unknown;
}
