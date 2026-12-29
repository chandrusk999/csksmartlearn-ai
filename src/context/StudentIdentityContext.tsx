import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getSchoolStatusById } from '../services/database';
import {
  getStudentProfileByKeyId,
  getStudentProfileByResumeCode,
  saveStudentVoicePreferences,
  saveStudentWritingProgress,
} from '../services/step4Database';
import type { SchoolStatusRecord } from '../types/models';
import type {
  StudentIdentityProfile,
  StudentVoicePreferences,
  WritingPracticeProgress,
} from '../types/step4';
import {
  getSchoolSubscriptionState,
  type SchoolSubscriptionState,
} from '../utils/schoolSubscription';

const STORAGE_KEY = 'smart_learn_student_resume_key_v1';

interface StudentIdentityContextValue {
  student: StudentIdentityProfile | null;
  schoolStatus: SchoolStatusRecord | null;
  schoolSubscriptionState: SchoolSubscriptionState;
  loading: boolean;
  entryModalOpen: boolean;
  setEntryModalOpen: (open: boolean) => void;
  resumeWithCode: (resumeCode: string) => Promise<StudentIdentityProfile | null>;
  refreshStudentProfile: () => Promise<void>;
  updateVoicePreferences: (prefs: StudentVoicePreferences) => Promise<void>;
  updateWritingPracticeProgress: (writing: WritingPracticeProgress) => Promise<void>;
  signOutStudent: () => void;
}

const StudentIdentityContext = createContext<StudentIdentityContextValue | undefined>(undefined);

async function fetchStatusForStudent(
  profile: StudentIdentityProfile | null
): Promise<SchoolStatusRecord | null> {
  if (!profile?.schoolId) return null;
  return getSchoolStatusById(profile.schoolId).catch(() => null);
}

export function StudentIdentityProvider({ children }: { children: React.ReactNode }) {
  const [student, setStudent] = useState<StudentIdentityProfile | null>(null);
  const [schoolStatus, setSchoolStatus] = useState<SchoolStatusRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [entryModalOpen, setEntryModalOpen] = useState(false);

  const loadSavedProfile = useCallback(async () => {
    setLoading(true);
    try {
      const savedKey = window.localStorage.getItem(STORAGE_KEY);
      if (savedKey && savedKey.length >= 18) {
        const fetched = await getStudentProfileByKeyId(savedKey);
        if (fetched) {
          setStudent(fetched);
          const statusDoc = await fetchStatusForStudent(fetched);
          setSchoolStatus(statusDoc);
        } else {
          window.localStorage.removeItem(STORAGE_KEY);
          setStudent(null);
          setSchoolStatus(null);
        }
      }
    } catch {
      // Keep clean empty state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSavedProfile();
  }, [loadSavedProfile]);

  const resumeWithCode = useCallback(async (resumeCode: string) => {
    const found = await getStudentProfileByResumeCode(resumeCode);
    if (!found) return null;
    window.localStorage.setItem(STORAGE_KEY, found.resumeKeyId);
    setStudent(found);
    const statusDoc = await fetchStatusForStudent(found);
    setSchoolStatus(statusDoc);
    return found;
  }, []);

  const refreshStudentProfile = useCallback(async () => {
    if (!student?.resumeKeyId) return;
    const fresh = await getStudentProfileByKeyId(student.resumeKeyId);
    if (fresh) {
      setStudent(fresh);
      const statusDoc = await fetchStatusForStudent(fresh);
      setSchoolStatus(statusDoc);
    } else {
      // Profile was deleted by teacher — clear local session immediately
      window.localStorage.removeItem(STORAGE_KEY);
      setStudent(null);
      setSchoolStatus(null);
    }
  }, [student?.resumeKeyId]);

  const updateVoicePreferences = useCallback(
    async (prefs: StudentVoicePreferences) => {
      if (!student) return;
      setStudent((prev) => (prev ? { ...prev, voicePreferences: prefs } : prev));
      try {
        const saved = await saveStudentVoicePreferences(student, prefs);
        setStudent((prev) => (prev ? { ...prev, voicePreferences: saved } : prev));
      } catch {
        // Keep optimistic UI preference if network sync retries later
      }
    },
    [student]
  );

  const updateWritingPracticeProgress = useCallback(
    async (writing: WritingPracticeProgress) => {
      if (!student) return;
      setStudent((prev) => (prev ? { ...prev, writingPracticeProgress: writing } : prev));
      const saved = await saveStudentWritingProgress(student, writing);
      setStudent((prev) => (prev ? { ...prev, writingPracticeProgress: saved } : prev));
    },
    [student]
  );

  const signOutStudent = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setStudent(null);
    setSchoolStatus(null);
  }, []);

  const schoolSubscriptionState =
    student?.schoolId && !loading && !schoolStatus
      ? 'revoked'
      : getSchoolSubscriptionState(schoolStatus);

  return (
    <StudentIdentityContext.Provider
      value={{
        student,
        schoolStatus,
        schoolSubscriptionState,
        loading,
        entryModalOpen,
        setEntryModalOpen,
        resumeWithCode,
        refreshStudentProfile,
        updateVoicePreferences,
        updateWritingPracticeProgress,
        signOutStudent,
      }}
    >
      {children}
    </StudentIdentityContext.Provider>
  );
}

export function useStudentIdentity() {
  const ctx = useContext(StudentIdentityContext);
  if (!ctx) {
    throw new Error('useStudentIdentity must be used inside StudentIdentityProvider.');
  }
  return ctx;
}
