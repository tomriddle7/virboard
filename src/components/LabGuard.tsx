'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAtomValue } from 'jotai';
import { labAccessAtom } from '@/store/atoms';

interface LabGuardProps {
  children: ReactNode;
}

export default function LabGuard({ children }: LabGuardProps) {
  const router = useRouter();
  const hasLabAccess = useAtomValue(labAccessAtom);

  useEffect(() => {
    if (!hasLabAccess) {
      router.replace('/labs');
    }
  }, [hasLabAccess, router]);

  if (!hasLabAccess) {
    return null;
  }

  return <>{children}</>;
}
