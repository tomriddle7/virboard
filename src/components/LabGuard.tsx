import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

interface LabGuardProps {
  children: ReactNode;
}

export default function LabGuard({ children }: LabGuardProps) {
  const location = useLocation();
  const state = location.state as { fromLab?: boolean } | null;

  if (!state?.fromLab) {
    return <Navigate to="/labs" replace />;
  }

  return <>{children}</>;
}