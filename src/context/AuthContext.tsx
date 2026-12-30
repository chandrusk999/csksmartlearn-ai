import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_SUPER_ADMIN_EMAIL,
  db,
  isFirebaseConfigured,
  isFirestoreOfflineError,
  isFirestoreQuotaError,
} from '../firebase/config';
import { COLLECTIONS, normalizeEmailKey } from '../services/database';
import {
  getSchoolTeacherByCode,
  getSchoolTeacherByKeyId,
} from '../services/schoolTeachersService';
import type {
  AuthorizedTeacher,
  SchoolStatusRecord,
  SchoolTeacherProfile,
  UserProfile,
} from '../types/models';
import {
  formatDateDisplay,
  getSchoolSubscriptionState,
  isSchoolAccessBlocked,
  normalizeUdiseCode,
} from '../utils/schoolSubscription';
import { isStaffTeacherProfile } from '../utils/teacherScope';

const TEACHER_PROFILE_SESSION_KEY = 'smartlearn_teacher_profile_v1';
const TEACHER_VERIFIED_UDISE_SESSION_KEY = 'smartlearn_teacher_udise_v1';
const TEACHER_CODE_KEY_SESSION_KEY = 'smartlearn_staff_teacher_key_v1';

function writeTeacherCodeKeySession(keyId: string | null): void {
  try {
    if (!keyId) {
      window.sessionStorage.removeItem(TEACHER_CODE_KEY_SESSION_KEY);
    } else {
      window.sessionStorage.setItem(TEACHER_CODE_KEY_SESSION_KEY, keyId);
    }
  } catch {
    // ignore storage errors
  }
}

function readTeacherCodeKeySession(): string {
  try {
    return (window.sessionStorage.getItem(TEACHER_CODE_KEY_SESSION_KEY) || '').trim();
  } catch {
    return '';
  }
}

function writeCachedTeacherProfile(profile: UserProfile | null): void {
  try {
    if (!profile) {
      window.sessionStorage.removeItem(TEACHER_PROFILE_SESSION_KEY);
    } else {
      window.sessionStorage.setItem(TEACHER_PROFILE_SESSION_KEY, JSON.stringify(profile));
    }
  } catch {
    // ignore storage errors
  }
}

function readCachedTeacherProfile(expectedUid: string): UserProfile | null {
  try {
    const raw = window.sessionStorage.getItem(TEACHER_PROFILE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserProfile;
    if (
      parsed &&
      parsed.uid === expectedUid &&
      parsed.status === 'active' &&
      parsed.role !== 'student'
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function readVerifiedSessionUdise(): string {
  try {
    return normalizeUdiseCode(window.sessionStorage.getItem(TEACHER_VERIFIED_UDISE_SESSION_KEY));
  } catch {
    return '';
  }
}

function writeVerifiedSessionUdise(udiseCode: string | null): void {
  try {
    const clean = normalizeUdiseCode(udiseCode);
    if (!clean) {
      window.sessionStorage.removeItem(TEACHER_VERIFIED_UDISE_SESSION_KEY);
    } else {
      window.sessionStorage.setItem(TEACHER_VERIFIED_UDISE_SESSION_KEY, clean);
    }
  } catch {
    // ignore storage errors
  }
}

export interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAuthorizedTeacher: boolean;
  isSuperAdmin: boolean;
  isStaffTeacher: boolean;
  isCodeOnlyTeacher: boolean;
  authError: string | null;
  isDevModeFallback: boolean;
  clearAuthError: () => void;
  signInWithGoogle: (udiseCode?: string) => Promise<boolean>;
  signInWithEmail: (email: string, password: string, udiseCode?: string) => Promise<boolean>;
  signInWithTeacherCode: (teacherCode: string) => Promise<boolean>;
  sendPasswordReset: (email: string) => Promise<void>;
  enterDevPreviewSession: (role?: 'super_admin' | 'teacher') => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function resolveAuthorizedTeacherProfile(
  fbUser: User,
  enteredUdiseRaw?: string
): Promise<{ profile: UserProfile | null; denialReason: string | null; missingSessionUdise?: boolean }> {
  if (!db) {
    return { profile: null, denialReason: 'Database service is not initialized.' };
  }

  const email = (fbUser.email ?? '').trim().toLowerCase();
  if (!email) {
    return {
      profile: null,
      denialReason: 'Your account does not provide a verified email address.',
    };
  }

  if (!fbUser.emailVerified) {
    return {
      profile: null,
      denialReason:
        'Your email address must be verified before accessing Teacher Studio.',
    };
  }

  const enteredUdise = normalizeUdiseCode(enteredUdiseRaw);
  const userRef = doc(db, COLLECTIONS.users, fbUser.uid);
  const existingSnap = await getDoc(userRef);

  if (existingSnap.exists()) {
    const data = existingSnap.data() as UserProfile;
    if (data.role === 'student') {
      return {
        profile: null,
        denialReason:
          'Student accounts do not have permission to access Teacher Studio. Please use the Student Learning Hub.',
      };
    }
    if (data.status !== 'active') {
      return {
        profile: null,
        denialReason:
          'Your teacher account is currently pending approval or suspended. Please contact your Super Admin.',
      };
    }

    // Super Admin always bypasses UDISE code verification
    if (data.role === 'super_admin' || email === BOOTSTRAPPED_SUPER_ADMIN_EMAIL) {
      return { profile: data, denialReason: null };
    }

    // Check school license / revocation status (FAIL-CLOSED when schoolId is assigned)
    if (data.schoolId) {
      const statusSnap = await getDoc(
        doc(db, COLLECTIONS.schoolStatus, data.schoolId)
      ).catch(() => null);
      if (!statusSnap || !statusSnap.exists()) {
        return {
          profile: null,
          denialReason:
            `Access revoked: "${data.schoolName || 'Your school'}" is no longer active on SMART LEARN AI. Once Super Admin removes school admin power, access for the school admin, teachers, and students is blocked.`,
        };
      }
      const sData = statusSnap.data() as Omit<SchoolStatusRecord, 'id'>;
      const sState = getSchoolSubscriptionState(sData);
      if (isSchoolAccessBlocked(sState)) {
        return {
          profile: null,
          denialReason:
            sState === 'revoked'
              ? `Access revoked: Admin power for "${sData.name || data.schoolName || 'Your school'}" has been removed by the Super Admin. School admin, teachers, and students can no longer access the portal.`
              : sState === 'disabled'
                ? `Access disabled: "${sData.name || data.schoolName || 'Your school'}" has been disabled by the Super Admin. Please contact your administrator to restore access.`
                : `Subscription expired: "${sData.name || data.schoolName || 'Your school'}" expired on ${formatDateDisplay(sData.subscriptionEnd)}. Please contact the Super Admin to renew your 1-Year, 2-Year, or 5-Year plan.`,
        };
      }
    }

    // Enforce UDISE Code verification for regular school teachers
    let expectedUdise = normalizeUdiseCode(data.udiseCode);
    let inviteRefUdise = '';
    if (!expectedUdise) {
      const lookupInviteId = data.inviteId || normalizeEmailKey(email);
      const inviteSnap = await getDoc(
        doc(db, COLLECTIONS.authorizedTeachers, lookupInviteId)
      ).catch(() => null);
      if (inviteSnap?.exists()) {
        const invData = inviteSnap.data() as Omit<AuthorizedTeacher, 'id'>;
        if (invData.status === 'active' && invData.email.toLowerCase() === email) {
          inviteRefUdise = normalizeUdiseCode(invData.udiseCode);
          expectedUdise = inviteRefUdise;
        }
      }
    }

    if (!expectedUdise) {
      return {
        profile: null,
        denialReason:
          'Your school UDISE Code is not yet configured. Please ask the Super Admin to add your school UDISE Code in Schools & Plans or Settings.',
      };
    }

    if (!enteredUdise) {
      return {
        profile: null,
        missingSessionUdise: true,
        denialReason:
          'Please enter your approved School UDISE Code to sign in. Only teachers with a permitted UDISE Code and Gmail can access Teacher Studio and Student Hub.',
      };
    }

    if (enteredUdise !== expectedUdise) {
      return {
        profile: null,
        denialReason:
          'Access denied: The UDISE Code entered does not match the school approved for your Gmail account. Please check with your Super Admin.',
      };
    }

    // Sync udiseCode onto legacy users/{uid} record if it was just added on the invite
    if (!data.udiseCode && inviteRefUdise) {
      await updateDoc(userRef, {
        udiseCode: inviteRefUdise,
        updatedAt: serverTimestamp(),
      }).catch(() => {});
    }

    // Re-read invite scope so changes made by School Admin to staff teacher classes/subjects apply cleanly
    let mergedScope: Partial<UserProfile> = {};
    const scopeInviteId = data.inviteId || normalizeEmailKey(email);
    const invScopeSnap = await getDoc(
      doc(db, COLLECTIONS.authorizedTeachers, scopeInviteId)
    ).catch(() => null);
    if (invScopeSnap?.exists()) {
      const invScope = invScopeSnap.data() as Omit<AuthorizedTeacher, 'id'>;
      if (invScope.status === 'suspended') {
        return {
          profile: null,
          denialReason:
            'Your teacher access has been suspended by your School Admin or Super Admin.',
        };
      }
      if (invScope.teacherRole) mergedScope.teacherRole = invScope.teacherRole;
      if (invScope.assignedClassIds) mergedScope.assignedClassIds = invScope.assignedClassIds;
      if (invScope.assignedSubjectKeys) mergedScope.assignedSubjectKeys = invScope.assignedSubjectKeys;
      if (invScope.assignedClassSubjectPairs) mergedScope.assignedClassSubjectPairs = invScope.assignedClassSubjectPairs;
      if (invScope.teacherCode) mergedScope.teacherCode = invScope.teacherCode;
      if (invScope.schoolAddress) mergedScope.schoolAddress = invScope.schoolAddress;
    }

    return { profile: { ...data, ...mergedScope, udiseCode: expectedUdise }, denialReason: null };
  }

  // First-time sign-in: check bootstrapped Super Admin
  if (email === BOOTSTRAPPED_SUPER_ADMIN_EMAIL) {
    const newProfile = {
      uid: fbUser.uid,
      email,
      displayName: (fbUser.displayName ?? 'Super Admin').slice(0, 120),
      role: 'super_admin' as const,
      status: 'active' as const,
      preferredLanguage: 'en' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(userRef, newProfile);
    const createdSnap = await getDoc(userRef);
    return {
      profile: (createdSnap.data() as UserProfile) ?? {
        uid: fbUser.uid,
        email,
        displayName: newProfile.displayName,
        role: 'super_admin',
        status: 'active',
        preferredLanguage: 'en',
      },
      denialReason: null,
    };
  }

  // First-time sign-in: check admin-approved invite allowlist
  const inviteId = normalizeEmailKey(email);
  try {
    const inviteSnap = await getDoc(
      doc(db, COLLECTIONS.authorizedTeachers, inviteId)
    );
    if (inviteSnap.exists()) {
      const invite = inviteSnap.data() as Omit<AuthorizedTeacher, 'id'>;
      if (invite.status === 'active' && invite.email.toLowerCase() === email) {
        let expectedUdise = '';
        if (invite.role !== 'super_admin') {
          expectedUdise = normalizeUdiseCode(invite.udiseCode);
          if (!expectedUdise) {
            return {
              profile: null,
              denialReason:
                'Your school UDISE Code is not yet configured. Please ask the Super Admin to add your school UDISE Code in Schools & Plans or Settings.',
            };
          }
          if (!enteredUdise) {
            return {
              profile: null,
              missingSessionUdise: true,
              denialReason:
                'Please enter your approved School UDISE Code to sign in. Only teachers with a permitted UDISE Code and Gmail can access Teacher Studio and Student Hub.',
            };
          }
          if (enteredUdise !== expectedUdise) {
            return {
              profile: null,
              denialReason:
                'Access denied: The UDISE Code entered does not match the school approved for your Gmail account. Please check with your Super Admin.',
            };
          }
          if (invite.schoolId) {
            const statusSnap = await getDoc(
              doc(db, COLLECTIONS.schoolStatus, invite.schoolId)
            ).catch(() => null);
            if (!statusSnap || !statusSnap.exists()) {
              return {
                profile: null,
                denialReason:
                  `Access revoked: "${invite.schoolName || 'Your school'}" is no longer active on SMART LEARN AI.`,
              };
            }
            const sData = statusSnap.data() as Omit<SchoolStatusRecord, 'id'>;
            const sState = getSchoolSubscriptionState(sData);
            if (isSchoolAccessBlocked(sState)) {
              return {
                profile: null,
                denialReason:
                  sState === 'revoked'
                    ? `Access revoked: Admin power for "${sData.name || invite.schoolName || 'Your school'}" has been removed by the Super Admin.`
                    : sState === 'disabled'
                      ? `Access disabled: "${sData.name || invite.schoolName || 'Your school'}" has been disabled by the Super Admin.`
                      : `Subscription expired: "${sData.name || invite.schoolName || 'Your school'}" expired on ${formatDateDisplay(sData.subscriptionEnd)}. Please contact the Super Admin to renew.`,
              };
            }
          }
        }
        const userPayload: Record<string, unknown> = {
          uid: fbUser.uid,
          email,
          displayName: (fbUser.displayName ?? invite.displayName).slice(0, 120),
          role: invite.role,
          status: 'active',
          approvedBy: invite.approvedBy,
          inviteId,
          preferredLanguage: 'en',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (invite.schoolId) userPayload.schoolId = invite.schoolId;
        if (invite.schoolName) userPayload.schoolName = invite.schoolName;
        if (invite.schoolAddress) userPayload.schoolAddress = invite.schoolAddress;
        if (expectedUdise) userPayload.udiseCode = expectedUdise;
        if (invite.teacherRole) userPayload.teacherRole = invite.teacherRole;
        if (invite.assignedClassIds) userPayload.assignedClassIds = invite.assignedClassIds;
        if (invite.assignedSubjectKeys) userPayload.assignedSubjectKeys = invite.assignedSubjectKeys;
        if (invite.assignedClassSubjectPairs) userPayload.assignedClassSubjectPairs = invite.assignedClassSubjectPairs;
        if (invite.teacherCode) userPayload.teacherCode = invite.teacherCode;
        try {
          await setDoc(userRef, userPayload);
          const createdSnap = await getDoc(userRef);
          return {
            profile: createdSnap.data() as UserProfile,
            denialReason: null,
          };
        } catch (createErr: unknown) {
          const errCode = (createErr as { code?: string })?.code ?? '';
          return {
            profile: null,
            denialReason: `Could not activate your approved account (${email}). Error: ${errCode || 'profile-creation-failed'}. Please ask your Super Admin to check School & Settings.`,
          };
        }
      }
      if (invite.status === 'suspended' && invite.email.toLowerCase() === email) {
        return {
          profile: null,
          denialReason: `Your account (${email}) is currently suspended. Please ask your Super Admin to activate it in Teacher Studio Settings.`,
        };
      }
    }
  } catch {
    // Permission denied on invite lookup simply means the email is not on the allowlist.
  }

  return {
    profile: null,
    denialReason:
      `Access denied: This account (${email}) is not authorised for Teacher Studio. Public teacher registration is disabled — please ask your Super Admin to add this exact Gmail in Teacher Studio Settings.`,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(!isFirebaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);
  const [devPreviewProfile, setDevPreviewProfile] = useState<UserProfile | null>(null);
  const pendingAuthRef = useRef(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthReady(true);
      return;
    }

    const activeAuth = auth;
    const unsubscribe = onAuthStateChanged(activeAuth, async (fbUser) => {
      // Explicit signInWithGoogle/signInWithEmail handles its own verification to prevent racing
      if (pendingAuthRef.current) {
        return;
      }
      setFirebaseUser(fbUser);
      if (!fbUser) {
        // Restore Staff Teacher Code session ONLY after re-verifying both teacher doc & schoolStatus live
        const savedTeacherKeyId = readTeacherCodeKeySession();
        if (savedTeacherKeyId && savedTeacherKeyId.length >= 18) {
          const verified = await resolveStaffTeacherByKeyId(savedTeacherKeyId);
          if (verified.profile) {
            setProfile(verified.profile);
            setAuthError(null);
            setAuthReady(true);
            return;
          }
          writeTeacherCodeKeySession(null);
          if (verified.denialReason) {
            setAuthError(verified.denialReason);
          }
        }
        setProfile(null);
        setAuthReady(true);
        return;
      }
      // Firebase Auth session supersedes code-only teacher session
      writeTeacherCodeKeySession(null);

      try {
        const sessionUdise = readVerifiedSessionUdise();
        let result: Awaited<ReturnType<typeof resolveAuthorizedTeacherProfile>>;
        try {
          result = await resolveAuthorizedTeacherProfile(fbUser, sessionUdise);
        } catch (firstErr) {
          if (!isFirestoreOfflineError(firstErr)) throw firstErr;
          // Brief retry in case Firestore transport is still connecting on initial load
          await new Promise((resolve) => setTimeout(resolve, 1500));
          result = await resolveAuthorizedTeacherProfile(fbUser, sessionUdise);
        }
        if (result.profile) {
          writeCachedTeacherProfile(result.profile);
          if (result.profile.udiseCode) {
            writeVerifiedSessionUdise(result.profile.udiseCode);
          }
          setProfile(result.profile);
          setAuthError(null);
        } else {
          writeCachedTeacherProfile(null);
          writeVerifiedSessionUdise(null);
          setProfile(null);
          if (!result.missingSessionUdise) {
            setAuthError(result.denialReason);
          }
          // Sign out unauthorized accounts so they never retain a Teacher Studio session
          await signOut(activeAuth);
        }
      } catch (err) {
        if (isFirestoreOfflineError(err)) {
          const cached = readCachedTeacherProfile(fbUser.uid);
          if (cached) {
            console.warn('Firestore is temporarily unreachable; using cached session profile.');
            setProfile(cached);
            setAuthError(
              'You appear to be offline. Showing your last verified session until the connection returns.'
            );
          } else {
            console.warn('Teacher authorization check paused: Firestore backend is unreachable.');
            setProfile(null);
            setAuthError(
              'Could not reach the database right now. Please check your internet connection, VPN, or browser extensions and try again.'
            );
          }
        } else if (isFirestoreQuotaError(err)) {
          console.error('Teacher authorization check failed:', err);
          setProfile(null);
          setAuthError(
            'Firestore free-tier daily read quota has been reached for today. Daily quotas reset at midnight Pacific time, or you can upgrade the database in Firebase Console.'
          );
        } else {
          console.error('Teacher authorization check failed:', err);
          setProfile(null);
          setAuthError(
            'Unable to verify your Teacher Studio permissions right now. Please try signing in again.'
          );
        }
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  const clearAuthError = () => setAuthError(null);

  const signInWithGoogle = async (udiseCode?: string): Promise<boolean> => {
    setAuthError(null);
    if (!isFirebaseConfigured || !auth) {
      setAuthError('Firebase is not configured. Use Development Preview Mode below.');
      return false;
    }
    const cleanUdise = normalizeUdiseCode(udiseCode);
    pendingAuthRef.current = true;
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const credential = await signInWithPopup(auth, provider);
      const result = await resolveAuthorizedTeacherProfile(credential.user, cleanUdise);
      if (result.profile) {
        writeCachedTeacherProfile(result.profile);
        writeVerifiedSessionUdise(result.profile.udiseCode || cleanUdise || null);
        setFirebaseUser(credential.user);
        setProfile(result.profile);
        return true;
      }
      writeCachedTeacherProfile(null);
      writeVerifiedSessionUdise(null);
      setProfile(null);
      setAuthError(result.denialReason);
      await signOut(auth);
      return false;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in window was closed before completing login.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Pop-up was blocked by your browser. Please allow pop-ups for this site and try again.');
      } else if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setAuthError(
          `Domain "${host}" is not authorized in Firebase Auth. Add it under Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else {
        setAuthError(
          code
            ? `Google sign-in failed (${code}). Please try again.`
            : 'Google sign-in failed. Please try again.'
        );
      }
      return false;
    } finally {
      pendingAuthRef.current = false;
      setAuthReady(true);
    }
  };

  const signInWithEmail = async (
    email: string,
    password: string,
    udiseCode?: string
  ): Promise<boolean> => {
    setAuthError(null);
    if (!isFirebaseConfigured || !auth) {
      setAuthError('Firebase is not configured. Use Development Preview Mode below.');
      return false;
    }
    const cleanUdise = normalizeUdiseCode(udiseCode);
    pendingAuthRef.current = true;
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const result = await resolveAuthorizedTeacherProfile(credential.user, cleanUdise);
      if (result.profile) {
        writeCachedTeacherProfile(result.profile);
        writeVerifiedSessionUdise(result.profile.udiseCode || cleanUdise || null);
        setFirebaseUser(credential.user);
        setProfile(result.profile);
        return true;
      }
      writeCachedTeacherProfile(null);
      writeVerifiedSessionUdise(null);
      setProfile(null);
      setAuthError(result.denialReason);
      await signOut(auth);
      return false;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/operation-not-allowed') {
        setAuthError(
          'Email/Password sign-in is not yet enabled in the Firebase Console. Use "Sign in with Google" above, or enable Email/Password in Firebase Console → Authentication → Sign-in method.'
        );
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setAuthError('Invalid email or password, or your account has not been provisioned by an administrator.');
      } else if (code === 'auth/invalid-email') {
        setAuthError('Please enter a valid email address.');
      } else if (code === 'auth/too-many-requests') {
        setAuthError('Too many failed attempts. Please wait a moment or reset your password.');
      } else {
        setAuthError('Could not sign in with email and password. Try Google Sign-In instead.');
      }
      return false;
    } finally {
      pendingAuthRef.current = false;
      setAuthReady(true);
    }
  };

  const sendPasswordReset = async (email: string): Promise<void> => {
    setAuthError(null);
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase is not configured yet.');
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/invalid-email') {
        throw new Error('Please enter a valid teacher email address.');
      }
      if (code === 'auth/operation-not-allowed') {
        throw new Error(
          'Email/Password provider is not enabled in Firebase Console yet. Enable it under Authentication → Sign-in method to use password reset emails.'
        );
      }
      throw new Error('Unable to send reset email right now. Please verify the email address or contact your Super Admin.');
    }
  };

  const enterDevPreviewSession = (role: 'super_admin' | 'teacher' = 'super_admin') => {
    if (isFirebaseConfigured) return;
    setDevPreviewProfile({
      uid: 'dev-preview-educator',
      email: 'dev-preview@local.invalid',
      displayName: role === 'super_admin' ? 'Development Super Admin' : 'Development Teacher',
      role,
      status: 'active',
      preferredLanguage: 'en',
    });
  };

  const signInWithTeacherCode = async (teacherCode: string): Promise<boolean> => {
    setAuthError(null);
    if (!isFirebaseConfigured || !db) {
      setAuthError('Firebase is not configured.');
      return false;
    }
    const clean = (teacherCode || '').trim().toUpperCase();
    if (clean.length < 12) {
      setAuthError('Please enter the complete Teacher Access Code (e.g. TR-XXXX-XXXX-XXXX).');
      return false;
    }
    try {
      const found = await getSchoolTeacherByCode(clean);
      if (!found) {
        setAuthError(
          'No registered teacher matched that Teacher Access Code. Please ask your School Admin for a valid code.'
        );
        return false;
      }
      const verified = await verifySchoolTeacherActiveAndBuildProfile(found);
      if (!verified.profile) {
        writeTeacherCodeKeySession(null);
        setAuthError(verified.denialReason);
        return false;
      }
      writeTeacherCodeKeySession(found.teacherKeyId);
      setProfile(verified.profile);
      return true;
    } catch {
      setAuthError('Unable to verify your Teacher Access Code right now. Please try again.');
      return false;
    }
  };

  const logout = async (): Promise<void> => {
    setAuthError(null);
    setDevPreviewProfile(null);
    setProfile(null);
    writeCachedTeacherProfile(null);
    writeVerifiedSessionUdise(null);
    writeTeacherCodeKeySession(null);
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
  };

  const activeProfile = isFirebaseConfigured ? profile : devPreviewProfile;
  const isAuthorizedTeacher = Boolean(
    activeProfile &&
      activeProfile.status === 'active' &&
      (activeProfile.role === 'super_admin' || activeProfile.role === 'teacher')
  );
  const isSuperAdmin = Boolean(
    activeProfile &&
      activeProfile.status === 'active' &&
      activeProfile.role === 'super_admin'
  );
  const isStaffTeacher = isStaffTeacherProfile(activeProfile);
  const isCodeOnlyTeacher = Boolean(
    isStaffTeacher && !firebaseUser && activeProfile?.teacherKeyId
  );

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile: activeProfile,
        authReady,
        isAuthorizedTeacher,
        isSuperAdmin,
        isStaffTeacher,
        isCodeOnlyTeacher,
        authError,
        isDevModeFallback: !isFirebaseConfigured,
        clearAuthError,
        signInWithGoogle,
        signInWithEmail,
        signInWithTeacherCode,
        sendPasswordReset,
        enterDevPreviewSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

async function verifySchoolTeacherActiveAndBuildProfile(
  found: SchoolTeacherProfile
): Promise<{ profile: UserProfile | null; denialReason: string | null }> {
  if (!db) {
    return { profile: null, denialReason: 'Database service is not initialized.' };
  }
  if (found.status !== 'active') {
    return {
      profile: null,
      denialReason:
        'Your Teacher Access Code has been suspended by your School Admin or Super Admin.',
    };
  }
  if (!found.schoolId) {
    return {
      profile: null,
      denialReason: 'School assignment is missing for this Teacher Access Code.',
    };
  }
  const statusSnap = await getDoc(
    doc(db, COLLECTIONS.schoolStatus, found.schoolId)
  ).catch(() => null);
  if (!statusSnap || !statusSnap.exists()) {
    return {
      profile: null,
      denialReason: `Access revoked: "${found.schoolName}" is no longer active on SMART LEARN AI. Once Super Admin removes school admin power, access for the school admin, teachers, and students is blocked.`,
    };
  }
  const sData = statusSnap.data() as Omit<SchoolStatusRecord, 'id'>;
  const sState = getSchoolSubscriptionState(sData);
  if (isSchoolAccessBlocked(sState)) {
    return {
      profile: null,
      denialReason:
        sState === 'revoked'
          ? `Access revoked: Admin power for "${sData.name || found.schoolName}" has been removed by the Super Admin. School admin, teachers, and students can no longer access the portal.`
          : sState === 'disabled'
            ? `Access disabled: "${sData.name || found.schoolName}" has been disabled by the Super Admin.`
            : `Subscription expired: "${sData.name || found.schoolName}" expired on ${formatDateDisplay(sData.subscriptionEnd)}.`,
    };
  }
  return {
    profile: {
      uid: found.teacherKeyId,
      email: found.email || `${found.teacherCode.toLowerCase()}@staff.local`,
      displayName: found.displayName,
      role: 'teacher',
      teacherRole: 'staff_teacher',
      assignedClassIds: found.assignedClassIds,
      assignedSubjectKeys: found.assignedSubjectKeys,
      assignedClassSubjectPairs: found.assignedClassSubjectPairs,
      teacherCode: found.teacherCode,
      teacherKeyId: found.teacherKeyId,
      status: 'active',
      schoolId: found.schoolId,
      schoolName: found.schoolName,
      schoolAddress: found.schoolAddress || sData.address || undefined,
      udiseCode: found.udiseCode,
      preferredLanguage: 'en',
    },
    denialReason: null,
  };
}

async function resolveStaffTeacherByKeyId(
  teacherKeyId: string
): Promise<{ profile: UserProfile | null; denialReason: string | null }> {
  const found = await getSchoolTeacherByKeyId(teacherKeyId);
  if (!found) {
    return {
      profile: null,
      denialReason: 'Your Teacher Access Code was removed or is no longer valid.',
    };
  }
  return verifySchoolTeacherActiveAndBuildProfile(found);
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
