import './globals.css';
import type { Metadata, Viewport } from 'next';
import { AuthProvider } from '@/contexts/AuthContext';
import { ServiceWorkerRegister } from '@/components/InstallButton';

export const metadata: Metadata = {
  title: 'Bodalink — Boda Boda Rides & Parcel Delivery',
  description:
    'Bodalink connects clients with trusted boda boda riders for fast transport and parcel delivery. Book a ride, send a parcel, track live, and pay securely.',
  manifest: '/manifest.json',
  applicationName: 'Bodalink',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Bodalink' },
  icons: { icon: '/favicon.ico', apple: '/icons/apple-touch-icon.png' },
};

export const viewport: Viewport = {
  themeColor: '#0EA55B',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <ServiceWorkerRegister />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
