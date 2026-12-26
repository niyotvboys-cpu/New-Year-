// Security specification test vectors for the Dirty Dozen adversarial payloads against firestore.rules.
// Intended for verification with @firebase/rules-unit-testing when a Firestore emulator is running.

export interface DirtyDozenCase {
  name: string;
  collectionPath: string;
  docId: string;
  authUid: string | null;
  emailVerified?: boolean;
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    name: 'Shadow field injection on create',
    collectionPath: 'wishes',
    docId: 'wish_shadow_01',
    authUid: null,
    operation: 'create',
    payload: {
      senderName: 'Sam',
      message: 'Sam wants to wish you a Happy New Year 2027!',
      ownerId: 'guest',
      views: 0,
      createdAt: 'REQUEST_TIME',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Missing required field on create',
    collectionPath: 'wishes',
    docId: 'wish_missing_02',
    authUid: null,
    operation: 'create',
    payload: {
      senderName: 'Sam',
      ownerId: 'guest',
      views: 0,
      createdAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Guest spoofing authenticated UID',
    collectionPath: 'wishes',
    docId: 'wish_spoof_03',
    authUid: null,
    operation: 'create',
    payload: {
      senderName: 'Sam',
      message: 'Sam wants to wish you a Happy New Year 2027!',
      ownerId: 'victim_uid_123',
      views: 0,
      createdAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Authenticated user spoofing another UID',
    collectionPath: 'wishes',
    docId: 'wish_spoof_04',
    authUid: 'attacker_uid',
    emailVerified: true,
    operation: 'create',
    payload: {
      senderName: 'Attacker',
      message: 'Attacker wants to wish you a Happy New Year 2027!',
      ownerId: 'victim_uid_123',
      views: 0,
      createdAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Client-forged timestamp',
    collectionPath: 'wishes',
    docId: 'wish_time_05',
    authUid: null,
    operation: 'create',
    payload: {
      senderName: 'Sam',
      message: 'Sam wants to wish you a Happy New Year 2027!',
      ownerId: 'guest',
      views: 0,
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Oversized senderName resource poisoning',
    collectionPath: 'wishes',
    docId: 'wish_size_06',
    authUid: null,
    operation: 'create',
    payload: {
      senderName: 'A'.repeat(250),
      message: 'Valid length greeting message here.',
      ownerId: 'guest',
      views: 0,
      createdAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Oversized message denial of wallet',
    collectionPath: 'wishes',
    docId: 'wish_size_07',
    authUid: null,
    operation: 'create',
    payload: {
      senderName: 'Sam',
      message: 'X'.repeat(5000),
      ownerId: 'guest',
      views: 0,
      createdAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Invalid document ID path poisoning',
    collectionPath: 'wishes',
    docId: 'bad$id!invalid',
    authUid: null,
    operation: 'create',
    payload: {
      senderName: 'Sam',
      message: 'Sam wants to wish you a Happy New Year 2027!',
      ownerId: 'guest',
      views: 0,
      createdAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Non-zero initial views',
    collectionPath: 'wishes',
    docId: 'wish_views_09',
    authUid: null,
    operation: 'create',
    payload: {
      senderName: 'Sam',
      message: 'Sam wants to wish you a Happy New Year 2027!',
      ownerId: 'guest',
      views: 9999,
      createdAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Tampering with immutable senderName on update',
    collectionPath: 'wishes',
    docId: 'wish_tamper_10',
    authUid: 'owner_uid',
    emailVerified: true,
    operation: 'update',
    payload: {
      senderName: 'Hijacked',
      views: 1,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Unauthenticated blanket collection list scrape',
    collectionPath: 'wishes',
    docId: '',
    authUid: null,
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Cross-user private profile read',
    collectionPath: 'users/victim_uid/private',
    docId: 'info',
    authUid: 'attacker_uid',
    emailVerified: true,
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
];
