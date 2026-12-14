import {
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
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  db,
  generateSalt,
  hashPasscode,
  handleFirestoreError,
  OperationType,
  sanitizeId,
  isSuperAdminEmail,
} from '../lib/firebase';
import {
  CAMPUS_IMAGES,
  DEFAULT_BRANCHES,
  DEFAULT_GALLERY,
  DEFAULT_NOTICES,
  DEFAULT_SECTIONS,
  DEFAULT_SITE_CONFIG,
  DEFAULT_STAFF_PUBLIC,
} from '../data/defaultData';
import type {
  AttendanceRecord,
  AttendanceStatus,
  Branch,
  GalleryItem,
  Inquiry,
  LeaveApplication,
  Notice,
  NotificationItem,
  PortalCredential,
  ResultRecord,
  Section,
  SectionMessage,
  SiteConfig,
  StaffPublic,
  StaffRecord,
  StudentRecord,
  UserAccount,
  UserRole,
} from '../types/college';

// --- Public Site Loaders ---
export async function fetchSiteConfig(): Promise<SiteConfig> {
  const path = 'siteConfig/main';
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'main'));
    if (snap.exists()) {
      const merged = { ...DEFAULT_SITE_CONFIG, ...(snap.data() as SiteConfig) };
      if (merged.principalName === 'Prof. Dr. Tariq Mahmood Qureshi') {
        merged.principalName = DEFAULT_SITE_CONFIG.principalName;
      }
      if (merged.vicePrincipalName === 'Prof. Ayesha Siddiqa Gillani') {
        merged.vicePrincipalName = DEFAULT_SITE_CONFIG.vicePrincipalName;
        merged.vicePrincipalBio = DEFAULT_SITE_CONFIG.vicePrincipalBio;
      }
      if (!merged.principalPhoto || merged.principalPhoto.includes('principal_portrait_')) {
        merged.principalPhoto = DEFAULT_SITE_CONFIG.principalPhoto;
      }
      if (!merged.directorPhoto || merged.directorPhoto.includes('director_portrait_')) {
        merged.directorPhoto = DEFAULT_SITE_CONFIG.directorPhoto;
      }
      return merged;
    }
    return DEFAULT_SITE_CONFIG;
  } catch (error) {
    console.warn('Using default siteConfig fallback:', error);
    return DEFAULT_SITE_CONFIG;
  }
}

export async function saveSiteConfig(config: SiteConfig): Promise<void> {
  const path = 'siteConfig/main';
  try {
    await setDoc(doc(db, 'siteConfig', 'main'), {
      ...config,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchBranches(): Promise<Branch[]> {
  try {
    const snap = await getDocs(query(collection(db, 'branches'), limit(50)));
    if (snap.empty) return DEFAULT_BRANCHES;
    const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Branch, 'id'>) }));
    return rows.sort((a, b) => (b.isMain ? 1 : 0) - (a.isMain ? 1 : 0));
  } catch {
    return DEFAULT_BRANCHES;
  }
}

export async function saveBranch(branch: Omit<Branch, 'id' | 'createdAt'> & { id?: string }): Promise<string> {
  const id = branch.id ? sanitizeId(branch.id) : `branch_${sanitizeId(branch.city)}_${Date.now().toString(36)}`;
  const path = `branches/${id}`;
  try {
    const existing = await getDoc(doc(db, 'branches', id));
    await setDoc(doc(db, 'branches', id), {
      name: branch.name,
      city: branch.city,
      region: branch.region || 'Punjab',
      address: branch.address,
      phone: branch.phone,
      email: branch.email || '',
      timings: branch.timings || 'Mon–Sat · 08:00 AM – 03:30 PM',
      isMain: Boolean(branch.isMain),
      lat: Number(branch.lat),
      lng: Number(branch.lng),
      mapX: Number(branch.mapX ?? 55),
      mapY: Number(branch.mapY ?? 55),
      programs: branch.programs || 'F.Sc · ICS · I.Com · F.A',
      createdAt: existing.exists() ? existing.data().createdAt : serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteBranch(branchId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'branches', branchId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `branches/${branchId}`);
  }
}

export async function fetchGallery(): Promise<GalleryItem[]> {
  try {
    const snap = await getDocs(query(collection(db, 'gallery'), limit(60)));
    if (snap.empty) return DEFAULT_GALLERY;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }));
  } catch {
    return DEFAULT_GALLERY;
  }
}

export async function saveGalleryItem(item: Omit<GalleryItem, 'id' | 'createdAt'> & { id?: string }): Promise<void> {
  const id = item.id ? sanitizeId(item.id) : `gal_${Date.now().toString(36)}`;
  try {
    const existing = await getDoc(doc(db, 'gallery', id));
    await setDoc(doc(db, 'gallery', id), {
      title: item.title,
      album: item.album,
      caption: item.caption,
      imageUrl: item.imageUrl,
      eventDate: item.eventDate || new Date().toISOString().slice(0, 10),
      createdAt: existing.exists() ? existing.data().createdAt : serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `gallery/${id}`);
  }
}

export async function deleteGalleryItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
  }
}

export async function fetchNotices(): Promise<Notice[]> {
  try {
    const snap = await getDocs(query(collection(db, 'notices'), limit(40)));
    if (snap.empty) return DEFAULT_NOTICES;
    const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Notice, 'id'>) }));
    return rows.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
  } catch {
    return DEFAULT_NOTICES;
  }
}

export async function saveNotice(notice: Omit<Notice, 'id' | 'createdAt'> & { id?: string }): Promise<void> {
  const id = notice.id ? sanitizeId(notice.id) : `notice_${Date.now().toString(36)}`;
  try {
    const existing = await getDoc(doc(db, 'notices', id));
    await setDoc(doc(db, 'notices', id), {
      title: notice.title,
      category: notice.category,
      summary: notice.summary,
      publishedDate: notice.publishedDate || new Date().toISOString().slice(0, 10),
      pinned: Boolean(notice.pinned),
      createdAt: existing.exists() ? existing.data().createdAt : serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `notices/${id}`);
  }
}

export async function deleteNotice(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'notices', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `notices/${id}`);
  }
}

export async function fetchStaffPublic(): Promise<StaffPublic[]> {
  try {
    const snap = await getDocs(query(collection(db, 'staffPublic'), limit(60)));
    if (snap.empty) return DEFAULT_STAFF_PUBLIC;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StaffPublic, 'id'>) }));
  } catch {
    return DEFAULT_STAFF_PUBLIC;
  }
}

export async function saveStaffPublic(item: Omit<StaffPublic, 'id' | 'createdAt'> & { id?: string }): Promise<void> {
  const id = item.id ? sanitizeId(item.id) : `pub_${Date.now().toString(36)}`;
  try {
    const existing = await getDoc(doc(db, 'staffPublic', id));
    await setDoc(doc(db, 'staffPublic', id), {
      name: item.name,
      designation: item.designation,
      department: item.department,
      qualification: item.qualification,
      bio: item.bio || '',
      photoUrl: item.photoUrl || '',
      category: item.category,
      createdAt: existing.exists() ? existing.data().createdAt : serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `staffPublic/${id}`);
  }
}

export async function deleteStaffPublic(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'staffPublic', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `staffPublic/${id}`);
  }
}

export async function submitInquiry(payload: Omit<Inquiry, 'id' | 'status' | 'createdAt'>): Promise<string> {
  const id = `inq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  try {
    await setDoc(doc(db, 'inquiries', id), {
      type: payload.type,
      applicantName: payload.applicantName.trim(),
      guardianName: payload.guardianName?.trim() || '',
      email: payload.email?.trim() || '',
      phone: payload.phone.trim(),
      program: payload.program || '',
      year: payload.year || '',
      matricMarks: payload.matricMarks || '',
      branch: payload.branch || 'Concordia College Sahiwal (Flagship Campus)',
      message: payload.message?.trim() || '',
      status: 'pending',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `inquiries/${id}`);
  }
}

export function sortInquiriesNewestFirst(rows: Inquiry[]): Inquiry[] {
  const toMillis = (val: unknown): number => {
    if (!val || typeof val !== 'object') return 0;
    const maybe = val as { toMillis?: () => number; seconds?: number };
    if (typeof maybe.toMillis === 'function') return maybe.toMillis();
    if (typeof maybe.seconds === 'number') return maybe.seconds * 1000;
    return 0;
  };
  return [...rows].sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
}

export async function fetchInquiries(): Promise<Inquiry[]> {
  try {
    const snap = await getDocs(query(collection(db, 'inquiries'), limit(100)));
    return sortInquiriesNewestFirst(
      snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Inquiry, 'id'>) })),
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'inquiries');
  }
}

export async function updateInquiryStatus(id: string, status: Inquiry['status']): Promise<void> {
  try {
    await updateDoc(doc(db, 'inquiries', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `inquiries/${id}`);
  }
}

export async function deleteInquiry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `inquiries/${id}`);
  }
}

// --- Portal Auth & Credential Verification ---
export async function syncOrFetchUserAccount(
  uid: string,
  email: string,
  displayName: string,
): Promise<UserAccount | null> {
  const path = `users/${uid}`;
  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);

    if (isSuperAdminEmail(email)) {
      const account: UserAccount = {
        uid,
        email,
        displayName: displayName || 'Super Admin',
        role: 'super_admin',
        linkedEntityId: 'SUPER_ADMIN',
        sectionId: '',
        assignedSections: [],
      };
      await setDoc(userRef, {
        ...account,
        updatedAt: serverTimestamp(),
      });
      return account;
    }

    if (snap.exists()) {
      return snap.data() as UserAccount;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function verifyAndBindPortalCredential(params: {
  uid: string;
  email: string;
  credType: 'student' | 'staff';
  nameInput: string;
  identifierInput: string;
  passcodeInput: string;
}): Promise<UserAccount> {
  const normalizedId = sanitizeId(params.identifierInput);
  const credId = `${params.credType === 'student' ? 'stu' : 'stf'}_${normalizedId}`;
  const credRef = doc(db, 'portalCredentials', credId);

  let credSnap;
  try {
    credSnap = await getDoc(credRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `portalCredentials/${credId}`);
  }

  if (!credSnap.exists()) {
    throw new Error('No institutional account matches that ID or Roll Number. Please verify with College Administration.');
  }

  const cred = credSnap.data() as PortalCredential;

  // Verify registered full name matches strictly (case/whitespace normalized)
  const normalizeName = (val: string) => val.trim().toLowerCase().replace(/\s+/g, ' ');
  const enteredName = normalizeName(params.nameInput);
  const expectedName = normalizeName(cred.displayName);
  if (!enteredName || enteredName !== expectedName) {
    throw new Error('Name does not match the registered college record for this ID.');
  }

  if (cred.claimedByUid && cred.claimedByUid !== params.uid) {
    throw new Error('This portal ID is already linked to another Google account. Ask an Admin to reset the link.');
  }

  const computedHash = await hashPasscode(cred.salt, params.passcodeInput);
  if (computedHash !== cred.passcodeHash) {
    throw new Error('Invalid portal password or passcode.');
  }

  const batch = writeBatch(db);
  if (!cred.claimedByUid) {
    batch.update(credRef, {
      claimedByUid: params.uid,
      claimedAt: serverTimestamp(),
    });
  }

  const accountPayload: UserAccount = {
    uid: params.uid,
    email: params.email,
    displayName: cred.displayName,
    role: cred.role,
    linkedEntityId: cred.linkedEntityId,
    sectionId: cred.sectionId || '',
    assignedSections: cred.assignedSections || [],
    credId,
  };

  batch.set(doc(db, 'users', params.uid), {
    ...accountPayload,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${params.uid}`);
  }

  return accountPayload;
}

// --- Academic Sections ---
export async function fetchSections(): Promise<Section[]> {
  try {
    const snap = await getDocs(query(collection(db, 'sections'), limit(100)));
    const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Section, 'id'>) }));
    return rows.sort((a, b) => {
      if (a.year !== b.year) return a.year.localeCompare(b.year);
      return a.name.localeCompare(b.name, undefined, { numeric: true });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'sections');
  }
}

export async function saveSection(section: Omit<Section, 'id' | 'createdAt'> & { id?: string }): Promise<string> {
  const id = section.id
    ? sanitizeId(section.id)
    : `sec_${section.year === '1st Year' ? '1y' : '2y'}_${sanitizeId(section.name)}_${Date.now().toString(36).slice(-4)}`;
  try {
    const existing = await getDoc(doc(db, 'sections', id));
    await setDoc(doc(db, 'sections', id), {
      name: section.name.trim(),
      year: section.year,
      stream: section.stream.trim(),
      room: section.room?.trim() || '',
      inchargeStaffId: section.inchargeStaffId || '',
      inchargeName: section.inchargeName || '',
      teacherNames: section.teacherNames || '',
      createdAt: existing.exists() ? existing.data().createdAt : serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `sections/${id}`);
  }
}

export async function deleteSection(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'sections', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `sections/${id}`);
  }
}

// --- Students ---
export async function fetchStudents(user: UserAccount): Promise<StudentRecord[]> {
  try {
    if (
      user.role === 'super_admin' ||
      user.role === 'admin' ||
      user.role === 'teacher' ||
      user.role === 'incharge' ||
      user.role === 'result_editor'
    ) {
      const snap = await getDocs(query(collection(db, 'students'), limit(300)));
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StudentRecord, 'id'>) }));
    }
    if (user.role === 'student' && user.linkedEntityId) {
      const docSnap = await getDoc(doc(db, 'students', user.linkedEntityId));
      return docSnap.exists()
        ? [{ id: docSnap.id, ...(docSnap.data() as Omit<StudentRecord, 'id'>) }]
        : [];
    }
    return [];
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'students');
  }
}

export async function saveStudentWithCredential(
  student: Omit<StudentRecord, 'id' | 'createdAt'> & { id?: string },
  passcode?: string,
): Promise<string> {
  const id = student.id ? sanitizeId(student.id) : sanitizeId(student.studentCode || `stu_${student.rollNo}`);
  const credId = `stu_${sanitizeId(student.rollNo)}`;

  try {
    const existing = await getDoc(doc(db, 'students', id));
    const batch = writeBatch(db);

    batch.set(doc(db, 'students', id), {
      studentCode: student.studentCode || id.toUpperCase(),
      rollNo: student.rollNo.trim(),
      name: student.name.trim(),
      guardianName: student.guardianName?.trim() || '',
      year: student.year,
      sectionId: student.sectionId,
      sectionName: student.sectionName,
      stream: student.stream || 'F.Sc Pre-Medical',
      phone: student.phone?.trim() || '',
      email: student.email?.trim() || '',
      address: student.address?.trim() || '',
      admissionDate: student.admissionDate || new Date().toISOString().slice(0, 10),
      photoUrl: student.photoUrl || '',
      uid: existing.exists() ? existing.data().uid ?? null : null,
      status: student.status || 'active',
      createdAt: existing.exists() ? existing.data().createdAt : serverTimestamp(),
    });

    if (passcode && passcode.trim().length >= 3) {
      const salt = generateSalt();
      const passcodeHash = await hashPasscode(salt, passcode.trim());
      batch.set(doc(db, 'portalCredentials', credId), {
        credType: 'student',
        identifier: student.rollNo.trim(),
        displayName: student.name.trim(),
        role: 'student',
        linkedEntityId: id,
        sectionId: student.sectionId,
        assignedSections: [],
        salt,
        passcodeHash,
        claimedByUid: null,
      });
    } else {
      const existingCred = await getDoc(doc(db, 'portalCredentials', credId));
      if (existingCred.exists()) {
        batch.update(doc(db, 'portalCredentials', credId), {
          displayName: student.name.trim(),
          sectionId: student.sectionId,
        });
      }
    }

    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `students/${id}`);
  }
}

export async function resetCredentialClaim(credType: 'student' | 'staff', identifier: string): Promise<void> {
  const credId = `${credType === 'student' ? 'stu' : 'stf'}_${sanitizeId(identifier)}`;
  try {
    await updateDoc(doc(db, 'portalCredentials', credId), {
      claimedByUid: null,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `portalCredentials/${credId}`);
  }
}

export async function deleteStudent(id: string, rollNo: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'students', id));
    batch.delete(doc(db, 'portalCredentials', `stu_${sanitizeId(rollNo)}`));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `students/${id}`);
  }
}

// --- Staff & Teachers ---
export async function fetchStaffRecords(user: UserAccount): Promise<StaffRecord[]> {
  try {
    if (user.role === 'super_admin' || user.role === 'admin') {
      const snap = await getDocs(query(collection(db, 'staffRecords'), limit(150)));
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StaffRecord, 'id'>) }));
    }
    if (user.linkedEntityId) {
      const snap = await getDoc(doc(db, 'staffRecords', user.linkedEntityId));
      return snap.exists() ? [{ id: snap.id, ...(snap.data() as Omit<StaffRecord, 'id'>) }] : [];
    }
    return [];
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'staffRecords');
  }
}

export async function saveStaffWithCredential(
  staff: Omit<StaffRecord, 'id' | 'createdAt'> & { id?: string },
  password?: string,
): Promise<string> {
  const id = staff.id ? sanitizeId(staff.id) : sanitizeId(staff.specialId);
  const credId = `stf_${sanitizeId(staff.specialId)}`;

  try {
    const existing = await getDoc(doc(db, 'staffRecords', id));
    const batch = writeBatch(db);

    batch.set(doc(db, 'staffRecords', id), {
      specialId: staff.specialId.trim().toUpperCase(),
      name: staff.name.trim(),
      role: staff.role,
      designation: staff.designation.trim(),
      department: staff.department.trim(),
      qualification: staff.qualification?.trim() || '',
      phone: staff.phone?.trim() || '',
      email: staff.email?.trim() || '',
      assignedSections: staff.assignedSections || [],
      photoUrl: staff.photoUrl || '',
      uid: existing.exists() ? existing.data().uid ?? null : null,
      createdAt: existing.exists() ? existing.data().createdAt : serverTimestamp(),
    });

    if (password && password.trim().length >= 3) {
      const salt = generateSalt();
      const passcodeHash = await hashPasscode(salt, password.trim());
      batch.set(doc(db, 'portalCredentials', credId), {
        credType: 'staff',
        identifier: staff.specialId.trim().toUpperCase(),
        displayName: staff.name.trim(),
        role: staff.role,
        linkedEntityId: id,
        sectionId: staff.assignedSections?.[0] || '',
        assignedSections: staff.assignedSections || [],
        salt,
        passcodeHash,
        claimedByUid: null,
      });
    } else {
      const existingCred = await getDoc(doc(db, 'portalCredentials', credId));
      if (existingCred.exists()) {
        batch.update(doc(db, 'portalCredentials', credId), {
          displayName: staff.name.trim(),
          role: staff.role,
          assignedSections: staff.assignedSections || [],
          sectionId: staff.assignedSections?.[0] || '',
        });
      }
    }

    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `staffRecords/${id}`);
  }
}

export async function deleteStaffRecord(id: string, specialId: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'staffRecords', id));
    batch.delete(doc(db, 'portalCredentials', `stf_${sanitizeId(specialId)}`));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `staffRecords/${id}`);
  }
}

// --- Attendance ---
export async function fetchAttendance(user: UserAccount, sectionId?: string): Promise<AttendanceRecord[]> {
  try {
    let q;
    if (user.role !== 'student') {
      q = sectionId
        ? query(collection(db, 'attendance'), where('sectionId', '==', sectionId), limit(400))
        : query(collection(db, 'attendance'), limit(400));
    } else {
      q = query(collection(db, 'attendance'), where('studentId', '==', user.linkedEntityId || ''), limit(200));
    }
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'attendance');
  }
}

export async function saveAttendanceBatch(
  entries: Array<{
    date: string;
    year: '1st Year' | '2nd Year';
    sectionId: string;
    studentId: string;
    studentName: string;
    rollNo: string;
    status: AttendanceStatus;
    remarks?: string;
  }>,
  markedByUid: string,
  markedByName: string,
): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const item of entries) {
      const recId = `att_${sanitizeId(item.date)}_${sanitizeId(item.studentId)}`;
      batch.set(doc(db, 'attendance', recId), {
        date: item.date,
        year: item.year,
        sectionId: item.sectionId,
        studentId: item.studentId,
        studentName: item.studentName,
        rollNo: item.rollNo,
        status: item.status,
        remarks: item.remarks || '',
        markedByUid,
        markedByName,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'attendance');
  }
}

// --- Leave Applications ---
export async function fetchLeaveApplications(user: UserAccount): Promise<LeaveApplication[]> {
  try {
    let q;
    if (user.role !== 'student') {
      q = query(collection(db, 'leaveApplications'), limit(150));
    } else {
      q = query(
        collection(db, 'leaveApplications'),
        where('studentId', '==', user.linkedEntityId || ''),
        limit(50),
      );
    }
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LeaveApplication, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'leaveApplications');
  }
}

export async function submitLeaveApplication(
  payload: Omit<LeaveApplication, 'id' | 'status' | 'createdAt' | 'updatedAt'>,
): Promise<void> {
  const id = `lv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  try {
    await setDoc(doc(db, 'leaveApplications', id), {
      ...payload,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `leaveApplications/${id}`);
  }
}

export async function reviewLeaveApplication(
  leaveId: string,
  status: 'approved' | 'rejected',
  reviewedBy: string,
  reviewNote: string,
  studentId: string,
  sectionId: string,
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'leaveApplications', leaveId), {
      status,
      reviewedBy,
      reviewNote: reviewNote.trim(),
      updatedAt: serverTimestamp(),
    });
    const notifId = `notif_lv_${Date.now().toString(36)}`;
    batch.set(doc(db, 'notifications', notifId), {
      title: `Leave Application ${status === 'approved' ? 'Approved' : 'Declined'}`,
      body: `Your leave request was ${status} by ${reviewedBy}.${reviewNote ? ` Note: ${reviewNote}` : ''}`,
      category: 'leave',
      targetScope: 'section',
      targetSectionId: sectionId,
      targetUid: studentId,
      readBy: [],
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `leaveApplications/${leaveId}`);
  }
}

// --- Results ---
export async function fetchResults(user: UserAccount): Promise<ResultRecord[]> {
  try {
    let q;
    if (user.role !== 'student') {
      q = query(collection(db, 'results'), limit(250));
    } else {
      q = query(
        collection(db, 'results'),
        where('studentId', '==', user.linkedEntityId || ''),
        where('published', '==', true),
        limit(30),
      );
    }
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ResultRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'results');
  }
}

export async function saveResultRecord(
  result: Omit<ResultRecord, 'id' | 'updatedAt'> & { id?: string },
): Promise<void> {
  const id = result.id
    ? sanitizeId(result.id)
    : `res_${sanitizeId(result.studentId)}_${sanitizeId(result.examName)}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'results', id), {
      ...result,
      updatedAt: serverTimestamp(),
    });
    if (result.published) {
      const notifId = `notif_res_${Date.now().toString(36)}`;
      batch.set(doc(db, 'notifications', notifId), {
        title: `Examination Result Published — ${result.examName}`,
        body: `${result.studentName} (${result.rollNo}) scored ${result.percentage.toFixed(1)}% (Grade ${result.grade}).`,
        category: 'result',
        targetScope: 'section',
        targetSectionId: result.sectionId,
        targetUid: result.studentId,
        readBy: [],
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `results/${id}`);
  }
}

export async function deleteResultRecord(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'results', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `results/${id}`);
  }
}

// --- Section Chat & Announcements ---
export async function sendSectionMessage(payload: {
  sectionId: string;
  senderUid: string;
  senderName: string;
  senderRole: string;
  messageType: SectionMessage['messageType'];
  text: string;
  attachmentUrl?: string;
  attachmentName?: string;
}): Promise<void> {
  const id = `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  try {
    await setDoc(doc(db, 'sectionMessages', id), {
      sectionId: payload.sectionId,
      senderUid: payload.senderUid,
      senderName: payload.senderName,
      senderRole: payload.senderRole,
      messageType: payload.messageType,
      text: payload.text.trim(),
      attachmentUrl: payload.attachmentUrl || '',
      attachmentName: payload.attachmentName || '',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `sectionMessages/${id}`);
  }
}

export async function deleteSectionMessage(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'sectionMessages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `sectionMessages/${id}`);
  }
}

export async function createNotification(payload: Omit<NotificationItem, 'id' | 'createdAt' | 'readBy'>): Promise<void> {
  const id = `notif_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  try {
    await setDoc(doc(db, 'notifications', id), {
      ...payload,
      readBy: [],
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `notifications/${id}`);
  }
}

export async function markNotificationRead(id: string, uid: string, existingReadBy: string[] = []): Promise<void> {
  if (existingReadBy.includes(uid)) return;
  try {
    await updateDoc(doc(db, 'notifications', id), {
      readBy: [...existingReadBy.slice(-190), uid],
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${id}`);
  }
}

// --- One-Click College Database Bootstrap (Super Admin only) ---
export async function seedInitialCollegeDatabase(adminUid: string, adminName: string): Promise<void> {
  const batch = writeBatch(db);

  // 1. Site Config
  batch.set(doc(db, 'siteConfig', 'main'), {
    ...DEFAULT_SITE_CONFIG,
    updatedAt: serverTimestamp(),
  });

  // 2. Branches
  for (const b of DEFAULT_BRANCHES) {
    const { id, ...branchData } = b;
    batch.set(doc(db, 'branches', id), {
      ...branchData,
      createdAt: serverTimestamp(),
    });
  }

  // 3. Gallery
  for (const g of DEFAULT_GALLERY) {
    const { id, ...galleryData } = g;
    batch.set(doc(db, 'gallery', id), {
      ...galleryData,
      createdAt: serverTimestamp(),
    });
  }

  // 4. Notices
  for (const n of DEFAULT_NOTICES) {
    const { id, ...noticeData } = n;
    batch.set(doc(db, 'notices', id), {
      ...noticeData,
      createdAt: serverTimestamp(),
    });
  }

  // 5. Public Staff Directory
  for (const sp of DEFAULT_STAFF_PUBLIC) {
    const { id, ...staffPublicData } = sp;
    batch.set(doc(db, 'staffPublic', id), {
      ...staffPublicData,
      createdAt: serverTimestamp(),
    });
  }

  // 6. Sections (1st Year I1-I7 & 2nd Year K1-K7)
  for (const sec of DEFAULT_SECTIONS) {
    const { id, ...sectionData } = sec;
    batch.set(doc(db, 'sections', id), {
      ...sectionData,
      createdAt: serverTimestamp(),
    });
  }

  // 7. Staff Records & Credentials
  const starterStaff: Array<{
    record: Omit<StaffRecord, 'createdAt'>;
    passcode: string;
  }> = [
    {
      record: {
        id: 'ADM-101',
        specialId: 'ADM-101',
        name: 'College Admin Desk',
        role: 'admin',
        designation: 'Campus Control Administrator',
        department: 'Administration & Website Control',
        qualification: 'Concordia Administration',
        phone: '+92-40-4401100',
        email: 'admin@concordiasahiwal.edu.pk',
        assignedSections: DEFAULT_SECTIONS.map((s) => s.id),
        photoUrl: '',
        uid: null,
      },
      passcode: 'admin101',
    },
    {
      record: {
        id: 'INC-101',
        specialId: 'INC-101',
        name: 'Mr. Imtiaz',
        role: 'incharge',
        designation: 'Class Incharge (2nd Year K1 & K2 Merged)',
        department: 'Pre-Medical & Pre-Engineering',
        qualification: 'Class Incharge · 2nd Year K1 & K2',
        phone: '+92-301-4401101',
        email: 'imtiaz@concordiasahiwal.edu.pk',
        assignedSections: ['sec_2y_k1', 'sec_2y_k2'],
        photoUrl: '',
        uid: null,
      },
      passcode: 'concordia101',
    },
  ];

  for (const s of starterStaff) {
    const salt = generateSalt();
    const passcodeHash = await hashPasscode(salt, s.passcode);
    const { id, ...staffData } = s.record;
    batch.set(doc(db, 'staffRecords', id), {
      ...staffData,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'portalCredentials', `stf_${sanitizeId(s.record.specialId)}`), {
      credType: 'staff',
      identifier: s.record.specialId,
      displayName: s.record.name,
      role: s.record.role,
      linkedEntityId: id,
      sectionId: s.record.assignedSections[0] || '',
      assignedSections: s.record.assignedSections,
      salt,
      passcodeHash,
      claimedByUid: null,
    });
  }

  // 8. Starter Students
  const starterStudents: Array<{
    record: Omit<StudentRecord, 'createdAt'>;
    passcode: string;
  }> = [
    {
      record: {
        id: 'SWL-101',
        studentCode: 'SWL-101',
        rollNo: 'SWL-101',
        name: 'Hamza Tariq',
        guardianName: 'Tariq Javed',
        year: '1st Year',
        sectionId: 'sec_1y_i1',
        sectionName: 'I1',
        stream: 'Pre-Medical',
        phone: '+92-300-7110101',
        email: 'hamza.101@concordiasahiwal.edu.pk',
        address: 'Farid Town, Sahiwal',
        admissionDate: '2026-08-15',
        photoUrl: CAMPUS_IMAGES.quad,
        uid: null,
        status: 'active',
      },
      passcode: 'pass101',
    },
    {
      record: {
        id: 'SWL-102',
        studentCode: 'SWL-102',
        rollNo: 'SWL-102',
        name: 'Ayesha Khalid',
        guardianName: 'Khalid Mehmood',
        year: '1st Year',
        sectionId: 'sec_1y_i2',
        sectionName: 'I2',
        stream: 'Pre-Engineering',
        phone: '+92-301-7110102',
        email: 'ayesha.102@concordiasahiwal.edu.pk',
        address: 'Shadman Town, Sahiwal',
        admissionDate: '2026-08-16',
        photoUrl: CAMPUS_IMAGES.quad,
        uid: null,
        status: 'active',
      },
      passcode: 'pass102',
    },
    {
      record: {
        id: 'SWL-103',
        studentCode: 'SWL-103',
        rollNo: 'SWL-103',
        name: 'Zainab Fatima',
        guardianName: 'Muhammad Imran',
        year: '1st Year',
        sectionId: 'sec_1y_i4',
        sectionName: 'I4',
        stream: 'ICS',
        phone: '+92-302-7110103',
        email: 'zainab.103@concordiasahiwal.edu.pk',
        address: 'Girls College Road, Sahiwal',
        admissionDate: '2026-08-18',
        photoUrl: CAMPUS_IMAGES.labs,
        uid: null,
        status: 'active',
      },
      passcode: 'pass103',
    },
    {
      record: {
        id: 'SWL-201',
        studentCode: 'SWL-201',
        rollNo: 'SWL-201',
        name: 'Usman Ali',
        guardianName: 'Chaudhry Aslam',
        year: '2nd Year',
        sectionId: 'sec_2y_k1',
        sectionName: 'K1',
        stream: 'Pre-Medical + Pre-Engineering (Merged)',
        phone: '+92-300-7110201',
        email: 'usman.201@concordiasahiwal.edu.pk',
        address: 'Pakpattan Road, Sahiwal',
        admissionDate: '2025-08-12',
        photoUrl: CAMPUS_IMAGES.quad,
        uid: null,
        status: 'active',
      },
      passcode: 'pass201',
    },
    {
      record: {
        id: 'SWL-202',
        studentCode: 'SWL-202',
        rollNo: 'SWL-202',
        name: 'Hira Mansoor',
        guardianName: 'Mansoor Ahmed',
        year: '2nd Year',
        sectionId: 'sec_2y_k2',
        sectionName: 'K2',
        stream: 'Pre-Medical + Pre-Engineering (Merged)',
        phone: '+92-333-7110202',
        email: 'hira.202@concordiasahiwal.edu.pk',
        address: 'Tariq Bin Ziad Colony, Sahiwal',
        admissionDate: '2025-08-14',
        photoUrl: CAMPUS_IMAGES.labs,
        uid: null,
        status: 'active',
      },
      passcode: 'pass202',
    },
  ];

  for (const st of starterStudents) {
    const salt = generateSalt();
    const passcodeHash = await hashPasscode(salt, st.passcode);
    const { id, ...studentData } = st.record;
    batch.set(doc(db, 'students', id), {
      ...studentData,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'portalCredentials', `stu_${sanitizeId(st.record.rollNo)}`), {
      credType: 'student',
      identifier: st.record.rollNo,
      displayName: st.record.name,
      role: 'student',
      linkedEntityId: id,
      sectionId: st.record.sectionId,
      assignedSections: [],
      salt,
      passcodeHash,
      claimedByUid: null,
    });
  }

  // 9. Sample Attendance & Results
  const today = new Date().toISOString().slice(0, 10);
  for (const st of starterStudents) {
    batch.set(doc(db, 'attendance', `att_${sanitizeId(today)}_${sanitizeId(st.record.id)}`), {
      date: today,
      year: st.record.year,
      sectionId: st.record.sectionId,
      studentId: st.record.id,
      studentName: st.record.name,
      rollNo: st.record.rollNo,
      status: st.record.id === 'SWL-102' ? 'late' : 'present',
      remarks: 'Daily Morning Roll Call',
      markedByUid: adminUid,
      markedByName: adminName,
      updatedAt: serverTimestamp(),
    });
  }

  batch.set(doc(db, 'results', 'res_SWL_201_Mid_Term_2026'), {
    studentId: 'SWL-201',
    studentName: 'Usman Ali',
    rollNo: 'SWL-201',
    year: '2nd Year',
    sectionId: 'sec_2y_k1',
    sectionName: 'K1',
    examName: 'Mid-Term 2026',
    subjects: [
      { subject: 'English', maxMarks: 100, obtainedMarks: 88 },
      { subject: 'Urdu', maxMarks: 100, obtainedMarks: 84 },
      { subject: 'Pak Studies', maxMarks: 50, obtainedMarks: 46 },
      { subject: 'Physics', maxMarks: 85, obtainedMarks: 79 },
      { subject: 'Chemistry', maxMarks: 85, obtainedMarks: 81 },
      { subject: 'Biology', maxMarks: 85, obtainedMarks: 82 },
    ],
    totalMarks: 505,
    obtainedMarks: 460,
    percentage: 91.1,
    grade: 'A+',
    position: '1st in K1',
    passed: true,
    remarks: 'Exemplary academic discipline under Class Incharge Mr. Imtiaz.',
    published: true,
    editorName: 'College Administration',
    updatedAt: serverTimestamp(),
  });

  // 10. Sample Section Message & Welcome Notification
  batch.set(doc(db, 'sectionMessages', 'msg_welcome_sec2yk1'), {
    sectionId: 'sec_2y_k1',
    senderUid: adminUid,
    senderName: 'Mr. Imtiaz',
    senderRole: 'incharge',
    messageType: 'announcement',
    text: 'Welcome to 2nd Year K1 & K2 (Merged Pre-Medical + Pre-Engineering). Morning test schedules and practical dates are live.',
    attachmentUrl: '',
    attachmentName: '',
    createdAt: serverTimestamp(),
  });

  batch.set(doc(db, 'notifications', 'notif_welcome_college'), {
    title: 'Concordia College Sahiwal Portal Active',
    body: '1st Year (I1–I7) and 2nd Year (K1–K7) class workspaces are now live.',
    category: 'notice',
    targetScope: 'all',
    targetSectionId: '',
    targetUid: '',
    readBy: [],
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seedInitialCollegeDatabase');
  }
}

// --- Sync Official I1-I7 / K1-K7 Sections + Clean Staff/Faculty Directory (Non-Destructive to Students) ---
export async function syncOfficialClassesAndFaculty(): Promise<void> {
  const batch = writeBatch(db);

  // Remove legacy starter section IDs if present
  for (const legacyId of ['sec_1y_a', 'sec_1y_b', 'sec_1y_c', 'sec_2y_a', 'sec_2y_b', 'sec_2y_c']) {
    batch.delete(doc(db, 'sections', legacyId));
  }

  // Upsert official 14 classes (I1-I7 & K1-K7)
  for (const sec of DEFAULT_SECTIONS) {
    const { id, ...sectionData } = sec;
    batch.set(doc(db, 'sections', id), {
      ...sectionData,
      createdAt: serverTimestamp(),
    });
  }

  // Remove legacy invented staff IDs if previously seeded
  for (const oldPubId of ['staff_pub_cs', 'staff_pub_chem', 'staff_pub_math', 'staff_pub_admin']) {
    batch.delete(doc(db, 'staffPublic', oldPubId));
  }
  for (const oldStaffId of ['T-101', 'T-102', 'RES-101']) {
    batch.delete(doc(db, 'staffRecords', oldStaffId));
    batch.delete(doc(db, 'portalCredentials', `stf_${sanitizeId(oldStaffId)}`));
  }

  // Refresh clean Public Faculty & Staff Directory (only leadership + Mr. Imtiaz)
  for (const sp of DEFAULT_STAFF_PUBLIC) {
    const { id, ...staffPublicData } = sp;
    batch.set(doc(db, 'staffPublic', id), {
      ...staffPublicData,
      createdAt: serverTimestamp(),
    });
  }

  // Ensure INC-101 (Mr. Imtiaz) and ADM-101 (Admin Desk) exist in staffRecords & portalCredentials
  const salt = generateSalt();
  const passcodeHash = await hashPasscode(salt, 'concordia101');
  batch.set(doc(db, 'staffRecords', 'INC-101'), {
    specialId: 'INC-101',
    name: 'Mr. Imtiaz',
    role: 'incharge',
    designation: 'Class Incharge (2nd Year K1 & K2 Merged)',
    department: 'Pre-Medical & Pre-Engineering',
    qualification: 'Class Incharge · 2nd Year K1 & K2',
    phone: '+92-301-4401101',
    email: 'imtiaz@concordiasahiwal.edu.pk',
    assignedSections: ['sec_2y_k1', 'sec_2y_k2'],
    photoUrl: '',
    uid: null,
    createdAt: serverTimestamp(),
  });
  batch.set(doc(db, 'portalCredentials', 'stf_INC_101'), {
    credType: 'staff',
    identifier: 'INC-101',
    displayName: 'Mr. Imtiaz',
    role: 'incharge',
    linkedEntityId: 'INC-101',
    sectionId: 'sec_2y_k1',
    assignedSections: ['sec_2y_k1', 'sec_2y_k2'],
    salt,
    passcodeHash,
    claimedByUid: null,
  });

  const adminSalt = generateSalt();
  const adminHash = await hashPasscode(adminSalt, 'admin101');
  batch.set(doc(db, 'staffRecords', 'ADM-101'), {
    specialId: 'ADM-101',
    name: 'College Admin Desk',
    role: 'admin',
    designation: 'Campus Control Administrator',
    department: 'Administration & Website Control',
    qualification: 'Concordia Administration',
    phone: '+92-40-4401100',
    email: 'admin@concordiasahiwal.edu.pk',
    assignedSections: DEFAULT_SECTIONS.map((s) => s.id),
    photoUrl: '',
    uid: null,
    createdAt: serverTimestamp(),
  });
  batch.set(doc(db, 'portalCredentials', 'stf_ADM_101'), {
    credType: 'staff',
    identifier: 'ADM-101',
    displayName: 'College Admin Desk',
    role: 'admin',
    linkedEntityId: 'ADM-101',
    sectionId: 'sec_1y_i1',
    assignedSections: DEFAULT_SECTIONS.map((s) => s.id),
    salt: adminSalt,
    passcodeHash: adminHash,
    claimedByUid: null,
  });

  // Update Principal (Irfan Ahmad) & Vice Principal (Mr. Imran) and black scholar crests in siteConfig/main
  batch.set(
    doc(db, 'siteConfig', 'main'),
    {
      principalName: DEFAULT_SITE_CONFIG.principalName,
      principalPhoto: DEFAULT_SITE_CONFIG.principalPhoto,
      directorPhoto: DEFAULT_SITE_CONFIG.directorPhoto,
      vicePrincipalName: DEFAULT_SITE_CONFIG.vicePrincipalName,
      vicePrincipalBio: DEFAULT_SITE_CONFIG.vicePrincipalBio,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'syncOfficialClassesAndFaculty');
  }
}
