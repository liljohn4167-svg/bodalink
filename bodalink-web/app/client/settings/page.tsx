'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Settings as Cog, Bell, Moon, Globe, Shield, LogOut, Info } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { PageHeader, Card, Button } from '@/components/ui';

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`relative h-6 w-11 rounded-full transition ${on ? 'bg-brand' : 'bg-gray-300'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${on ? 'left-5' : 'left-0.5'}`} />
    </button>
  );
}

export default function ClientSettings() {
  const { logout } = useAuth();
  const router = useRouter();
  const [push, setPush] = useState(true);
  const [email, setEmail] = useState(true);
  const [dark, setDark] = useState(false);

  return (
    <div>
      <PageHeader title="Settings" subtitle="Preferences & account" />
      <div className="space-y-3">
        <Card className="flex items-center justify-between">
          <span className="flex items-center gap-2"><Bell size={18} className="text-brand" /> Push notifications</span>
          <Toggle on={push} onClick={() => setPush((v) => !v)} />
        </Card>
        <Card className="flex items-center justify-between">
          <span className="flex items-center gap-2"><Globe size={18} className="text-brand" /> Email alerts</span>
          <Toggle on={email} onClick={() => setEmail((v) => !v)} />
        </Card>
        <Card className="flex items-center justify-between">
          <span className="flex items-center gap-2"><Moon size={18} className="text-brand" /> Dark mode</span>
          <Toggle on={dark} onClick={() => setDark((v) => !v)} />
        </Card>
        <Card className="flex items-center justify-between">
          <span className="flex items-center gap-2"><Shield size={18} className="text-brand" /> Privacy & security</span>
          <span className="text-xs text-muted">Manage</span>
        </Card>
        <Card className="flex items-center justify-between">
          <span className="flex items-center gap-2"><Info size={18} className="text-brand" /> App version</span>
          <span className="text-xs text-muted">Bodalink v1.0.0</span>
        </Card>
        <Button variant="outline" className="!text-red-600 w-full" onClick={logout}>
          <LogOut size={18} /> Log out
        </Button>
      </div>
    </div>
  );
}
