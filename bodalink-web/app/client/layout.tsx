'use client';

import { Home, MapPin, Package, ListOrdered, Navigation, Wallet, Bell, MessageCircle, User, Settings } from 'lucide-react';
import { AppShell, NavItem } from '@/components/AppShell';

const nav: NavItem[] = [
  { href: '/client', label: 'Home', icon: <Home size={20} /> },
  { href: '/client/book-ride', label: 'Book Ride', icon: <MapPin size={20} /> },
  { href: '/client/parcel', label: 'Parcel', icon: <Package size={20} /> },
  { href: '/client/orders', label: 'Orders', icon: <ListOrdered size={20} /> },
  { href: '/client/tracking', label: 'Tracking', icon: <Navigation size={20} /> },
  { href: '/client/wallet', label: 'Wallet', icon: <Wallet size={20} /> },
  { href: '/client/notifications', label: 'Alerts', icon: <Bell size={20} /> },
  { href: '/client/chat', label: 'Chat', icon: <MessageCircle size={20} /> },
  { href: '/client/profile', label: 'Profile', icon: <User size={20} /> },
  { href: '/client/settings', label: 'Settings', icon: <Settings size={20} /> },
];

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return <AppShell role="client" nav={nav}>{children}</AppShell>;
}
