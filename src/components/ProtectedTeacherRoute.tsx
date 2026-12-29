import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function ProtectedTeacherRoute({
  children,
  requireSuperAdmin = false,
}: {
  children: React.ReactNode;
  requireSuperAdmin?: boolean;
}) {
  const { authReady, isAuthorizedTeacher, isSuperAdmin } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
          <span>Verifying Teacher Studio permissions...</span>
        </div>
      </div>
    );
  }

  if (!isAuthorizedTeacher) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requireSuperAdmin && !isSuperAdmin) {
    return <Navigate to="/teacher/dashboard" replace />;
  }

  return <>{children}</>;
}
