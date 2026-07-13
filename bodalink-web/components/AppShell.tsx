'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Logo, Avatar, Spinner } from '@/components/ui';
import { InstallButton } from '@/components/InstallButton';

export interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

export function AppShell({
  role,
  nav,
  children,
  headerExtra,
}: {
  role: 'client' | 'rider' | 'admin';
  nav: NavItem[];
  children: React.ReactNode;
  headerExtra?: React.ReactNode;
}) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.role !== role) {
      router.replace(user.role === 'admin' ? '/admin' : `/${user.role}`);
    }
  }, [loading, user, role, router]);

  if (loading || !user || user.role !== role) {
    return (
      <div className="grid min-h-screen place-items-center bg-gray-50">
        <Spinner size={28} />
      </div>
    );
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');
  const mobileNav = nav.slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-gray-100 bg-white p-4 md:flex">
        <div className="px-2 py-3">
          <Logo />
        </div>
        <nav className="mt-4 flex-1 space-y-1">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                isActive(item.href) ? 'bg-brand-light text-brand-dark' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <UserCard user={user} onLogout={logout} />
      </aside>

      <div className="flex min-h-screen flex-col md:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-gray-100 bg-white/90 px-4 py-3 backdrop-blur md:px-8">
          <div className="md:hidden">
            <Logo size={24} />
          </div>
          <div className="hidden md:block">{headerExtra}</div>
          <div className="flex items-center gap-2">
            <InstallButton className="!px-3 !py-2 !text-sm" />
            <div className="md:hidden">{headerExtra}</div>
            <button
              onClick={logout}
              className="grid h-10 w-10 place-items-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
              aria-label="Logout"
            >
              <LogOut size={18} />
            </button>
            <Avatar name={user.name} src={user.avatar} size={36} />
          </div>
        </header>

        <main className="flex-1 px-4 pb-28 pt-5 md:px-8 md:pb-10">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-gray-100 bg-white md:hidden">
        {mobileNav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-1 flex-col items-center gap-1 py-2 text-[11px] ${
              isActive(item.href) ? 'text-brand' : 'text-gray-500'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}

function UserCard({ user, onLogout }: { user: any; onLogout: () => void }) {
  return (
    <div className="mt-4 rounded-xl border border-gray-100 p-3">
      <div className="flex items-center gap-3">
        <Avatar name={user.name} src={user.avatar} size={40} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-xs capitalize text-muted">{user.role}</p>
        </div>
      </div>
      <button
        onClick={onLogout}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-gray-50 py-2 text-sm text-gray-600 hover:bg-gray-100"
      >
        <LogOut size={16} /> Logout
      </button>
    </div>
  );
}
