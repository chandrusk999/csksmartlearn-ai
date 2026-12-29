import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStudentIdentity } from '../../context/StudentIdentityContext';
import {
  DEFAULT_PORTAL_SECURITY_CONFIG,
  getPortalSecurityConfig,
  type PortalSecurityConfig,
} from '../../services/portalSecurityService';

interface PortalSecurityContextValue {
  config: PortalSecurityConfig;
  loading: boolean;
  refreshConfig: () => Promise<void>;
  setConfigLocal: (next: PortalSecurityConfig) => void;
}

const PortalSecurityContext = createContext<PortalSecurityContextValue | undefined>(undefined);

function isEditableOrAllowedElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (
    target.closest(
      'input, textarea, select, [contenteditable="true"], [data-allow-copy="true"], .allow-copy'
    )
  ) {
    return true;
  }
  return false;
}

function isInteractiveMediaElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('img, svg, canvas, video, audio, picture'));
}

export function PortalSecurityProvider({ children }: { children: React.ReactNode }) {
  const { isAuthorizedTeacher, isSuperAdmin } = useAuth();
  const [config, setConfig] = useState<PortalSecurityConfig>(DEFAULT_PORTAL_SECURITY_CONFIG);
  const [loading, setLoading] = useState(true);
  const [warningText, setWarningText] = useState<string | null>(null);
  const lastWarningMsRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const showProtectedNotice = useCallback((msg: string) => {
    const now = Date.now();
    if (now - lastWarningMsRef.current < 2400) return;
    lastWarningMsRef.current = now;
    setWarningText(msg);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setWarningText(null);
      timerRef.current = null;
    }, 2600);
  }, []);

  const refreshConfig = useCallback(async () => {
    try {
      const next = await getPortalSecurityConfig();
      setConfig(next);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshConfig();
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [refreshConfig]);

  // Apply CSS selection/drag protection body classes dynamically
  useEffect(() => {
    const body = document.body;
    const protectActive = config.contentProtectionEnabled && !isSuperAdmin;
    body.classList.toggle('smartlearn-protected', protectActive);
    body.classList.toggle(
      'smartlearn-block-print',
      config.blockStudentPrinting && !isAuthorizedTeacher
    );
    return () => {
      body.classList.remove('smartlearn-protected');
      body.classList.remove('smartlearn-block-print');
    };
  }, [config.contentProtectionEnabled, config.blockStudentPrinting, isAuthorizedTeacher, isSuperAdmin]);

  // Enforce copy / right-click / drag / save / view-source / DevTools shortcut guards
  useEffect(() => {
    if (!config.contentProtectionEnabled || isSuperAdmin) {
      return;
    }

    const handleContextMenu = (e: MouseEvent) => {
      if (isEditableOrAllowedElement(e.target)) return;
      e.preventDefault();
      showProtectedNotice('Protected portal content — right-click is disabled.');
    };

    const handleCopyOrCut = (e: ClipboardEvent) => {
      if (isEditableOrAllowedElement(e.target)) return;
      e.preventDefault();
      showProtectedNotice('Copying protected content is disabled by Super Admin.');
    };

    const handleDragStart = (e: DragEvent) => {
      if (isEditableOrAllowedElement(e.target)) return;
      if (isInteractiveMediaElement(e.target) || e.target instanceof Node) {
        e.preventDefault();
      }
    };

    const handleSelectStart = (e: Event) => {
      if (isEditableOrAllowedElement(e.target)) return;
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;
      const inEditable = isEditableOrAllowedElement(e.target);

      // Block Save Page / View Source always
      if (ctrlOrMeta && (key === 's' || key === 'u')) {
        e.preventDefault();
        showProtectedNotice('Saving or copying portal source is disabled.');
        return;
      }

      // Block printing for students / unregistered visitors when enabled
      if (ctrlOrMeta && key === 'p' && config.blockStudentPrinting && !isAuthorizedTeacher) {
        e.preventDefault();
        showProtectedNotice('Printing is disabled on the Student Portal.');
        return;
      }

      // Block Copy / Cut / Select-All outside form inputs
      if (ctrlOrMeta && !inEditable && (key === 'c' || key === 'x' || key === 'a')) {
        e.preventDefault();
        showProtectedNotice('Copying protected content is disabled.');
        return;
      }

      // Block DevTools / Inspector shortcuts when enabled
      if (config.blockDevToolsShortcuts) {
        if (
          e.key === 'F12' ||
          (ctrlOrMeta && e.shiftKey && (key === 'i' || key === 'j' || key === 'c' || key === 'k'))
        ) {
          e.preventDefault();
          showProtectedNotice('Developer inspection tools are restricted on this portal.');
        }
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleCopyOrCut);
    document.addEventListener('cut', handleCopyOrCut);
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('selectstart', handleSelectStart);
    window.addEventListener('keydown', handleKeyDown, { capture: true });

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleCopyOrCut);
      document.removeEventListener('cut', handleCopyOrCut);
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('selectstart', handleSelectStart);
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
    };
  }, [
    config.contentProtectionEnabled,
    config.blockStudentPrinting,
    config.blockDevToolsShortcuts,
    isAuthorizedTeacher,
    isSuperAdmin,
    showProtectedNotice,
  ]);

  const value = useMemo<PortalSecurityContextValue>(
    () => ({
      config,
      loading,
      refreshConfig,
      setConfigLocal: setConfig,
    }),
    [config, loading, refreshConfig]
  );

  return (
    <PortalSecurityContext.Provider value={value}>
      {children}

      {/* Non-intrusive protection notice toast */}
      {warningText && (
        <div
          role="status"
          aria-live="polite"
          className="print:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-2 rounded-xl border border-amber-300 bg-[#0B1F3A] px-4 py-2.5 text-xs font-semibold text-white shadow-xl"
        >
          <ShieldAlert className="h-4 w-4 text-[#FFC93C] shrink-0" />
          <span>{warningText}</span>
        </div>
      )}
    </PortalSecurityContext.Provider>
  );
}

export function usePortalSecurity(): PortalSecurityContextValue {
  const ctx = useContext(PortalSecurityContext);
  if (!ctx) {
    throw new Error('usePortalSecurity must be used inside PortalSecurityProvider');
  }
  return ctx;
}

/**
 * Subtle forensic identity watermark overlay for authenticated Student & Teacher views.
 * Never interferes with clicks (pointer-events-none) and stays hidden during authorized printing.
 */
export function SecurityWatermarkOverlay() {
  const { config } = usePortalSecurity();
  const { profile, isSuperAdmin } = useAuth();
  const { student } = useStudentIdentity();

  const label = useMemo(() => {
    if (student) {
      const codeTail = student.resumeCode ? student.resumeCode.slice(-4) : 'REG';
      const school = student.schoolName || 'Registered School';
      return `${student.displayName} • ${school} • ${codeTail}`;
    }
    if (profile) {
      const school = profile.schoolName || (isSuperAdmin ? 'Super Admin' : 'School Admin');
      return `${profile.email} • ${school} • SMART LEARN AI`;
    }
    return 'SMART LEARN AI • PROTECTED PORTAL';
  }, [student, profile, isSuperAdmin]);

  const svgBgUrl = useMemo(() => {
    const escaped = label
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='360' height='210' viewBox='0 0 360 210'><text x='18' y='125' fill='#0B1F3A' fill-opacity='0.055' font-family='sans-serif' font-size='12' font-weight='700' transform='rotate(-22 180 105)'>${escaped}</text></svg>`;
    return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`;
  }, [label]);

  if (!config.watermarkEnabled || isSuperAdmin) return null;

  return (
    <div
      aria-hidden="true"
      className="print:hidden pointer-events-none fixed inset-0 z-[35] bg-repeat"
      style={{ backgroundImage: svgBgUrl }}
    />
  );
}
