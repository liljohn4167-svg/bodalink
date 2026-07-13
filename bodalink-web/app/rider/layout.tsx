'use client';

import { Home, Inbox, ListOrdered, Wallet, Bell, MessageCircle, User, Settings } from 'lucide-react';
import { AppShell, NavItem } from '@/components/AppShell';
import { OnlineToggle } from '@/components/OnlineToggle';

const nav: NavItem[] = [
  { href: '/rider', label: 'Home', icon: <Home size={20} /> },
  { href: '/rider/requests', label: 'Requests', icon: <Inbox size={20} /> },
  { href: '/rider/trips', label: 'Trips', icon: <ListOrdered size={20} /> },
  { href: '/rider/earnings', label: 'Earnings', icon: <Wallet size={20} /> },
  { href: '/rider/wallet', label: 'Wallet', icon: <Wallet size={20} /> },
  { href: '/rider/notifications', label: 'Alerts', icon: <Bell size={20} /> },
  { href: '/rider/chat', label: 'Chat', icon: <MessageCircle size={20} /> },
  { href: '/rider/profile', label: 'Profile', icon: <User size={20} /> },
  { href: '/rider/settings', label: 'Settings', icon: <Settings size={20} /> },
];

export default function RiderLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell role="rider" nav={nav} headerExtra={<OnlineToggle />}>
      {children}
    </AppShell>
  );
}
