'use client';

import React from 'react';
import { Logo } from '@/components/ui';

export function AuthScreen({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-b from-brand-light to-white px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Logo size={34} />
        </div>
        <div className="card p-6">
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="mb-5 text-sm text-muted">{subtitle}</p>
          {children}
        </div>
        <p className="mt-4 text-center text-xs text-muted">
          By continuing you agree to Bodalink&apos;s Terms & Privacy Policy.
        </p>
      </div>
    </div>
  );
}
