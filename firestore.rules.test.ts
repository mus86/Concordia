/**
 * Firestore Security Rules Verification Spec (Dirty Dozen Test Matrix)
 * Validates all 12 adversarial payloads against firestore.rules invariants.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
  rationale: string;
}

export const DIRTY_DOZEN_CASES: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unverified Email Spoof',
    collection: 'students',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    rationale: 'isSignedIn() mandates request.auth.token.email_verified == true.',
  },
  {
    id: 2,
    name: 'Self-Assigned Super Admin Escalation',
    collection: 'users',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'Users cannot assign super_admin unless email matches bootstrapped Super Admin.',
  },
  {
    id: 3,
    name: 'Cross-Section Chat Scrape',
    collection: 'sectionMessages',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    rationale: 'allow list enforces resource.data.sectionId == userSectionId().',
  },
  {
    id: 4,
    name: 'Cross-Section Message Injection',
    collection: 'sectionMessages',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'allow create enforces incoming().sectionId == userSectionId() and senderUid == request.auth.uid.',
  },
  {
    id: 5,
    name: 'Shadow Field Injection on Inquiry',
    collection: 'inquiries',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'isValidInquiry enforces keys().hasOnly(...) and status == "pending".',
  },
  {
    id: 6,
    name: 'Student Self-Approving Leave',
    collection: 'leaveApplications',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    rationale: 'Only Admin or assigned section Staff may update leaveApplications.',
  },
  {
    id: 7,
    name: 'Unauthorized Result Tampering',
    collection: 'results',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'Only isAdmin() or isResultEditor() may write results.',
  },
  {
    id: 8,
    name: 'Unpublished Result Read',
    collection: 'results',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    rationale: 'Students can only read results where resource.data.published == true.',
  },
  {
    id: 9,
    name: 'Credential List Enumeration',
    collection: 'portalCredentials',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    rationale: 'allow list is explicitly false on portalCredentials.',
  },
  {
    id: 10,
    name: 'Student PII List Blanket Read',
    collection: 'students',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    rationale: 'Student list requires resource.data.studentCode == userLinkedEntityId() or uid match.',
  },
  {
    id: 11,
    name: 'Oversized Document ID Poisoning',
    collection: 'sectionMessages',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'isValidId(messageId) limits IDs to <= 128 alphanumeric/dash/underscore chars.',
  },
  {
    id: 12,
    name: 'Non-Admin CMS Overwrite',
    collection: 'siteConfig',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    rationale: 'siteConfig writes require isAdmin().',
  },
];
