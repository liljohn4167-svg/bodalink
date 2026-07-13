'use client';

import { LayoutDashboard, Users, Bike, Route, CreditCard, BarChart3, Settings } from 'lucide-react';
import { AppShell, NavItem } from '@/components/AppShell';

const nav: NavItem[] = [
  { href: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { href: '/admin/clients', label: 'Clients', icon: <Users size={20} /> },
  { href: '/admin/riders', label: 'Riders', icon: <Bike size={20} /> },
  { href: '/admin/trips', label: 'Trips', icon: <Route size={20} /> },
  { href: '/admin/payments', label: 'Payments', icon: <CreditCard size={20} /> },
  { href: '/admin/analytics', label: 'Analytics', icon: <BarChart3 size={20} /> },
  { href: '/admin/settings', label: 'Settings', icon: <Settings size={20} /> },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AppShell role="admin" nav={nav}>{children}</AppShell>;
}
