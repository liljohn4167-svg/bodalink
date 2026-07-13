'use client';

import { useState } from 'react';
import { Save } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { api, ApiError } from '@/lib/api';
import { PageHeader, Card, Input, Button, Avatar } from '@/components/ui';

export default function RiderProfile() {
  const { user, refresh } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      await api('/api/profile', { method: 'PATCH', body: { name, phone } });
      await refresh();
      setMsg('Profile updated');
    } catch (err) {
      setMsg(err instanceof ApiError ? err.message : 'Update failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader title="Profile" subtitle="Manage your rider account" />
      <Card className="mx-auto max-w-lg space-y-4">
        <div className="flex flex-col items-center">
          <Avatar name={name || '?'} src={user?.avatar} size={72} />
          <p className="mt-2 text-sm capitalize text-muted">{user?.role}</p>
          {user?.rider && (
            <p className="text-xs text-muted">
              {user.rider.vehicleType} · {user.rider.plate} · ⭐ {user.rider.rating}
            </p>
          )}
        </div>
        <form onSubmit={save} className="space-y-4">
          <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          {msg && <p className="text-sm text-brand-dark">{msg}</p>}
          <Button type="submit" disabled={busy} className="w-full">
            <Save size={18} /> {busy ? 'Saving…' : 'Save changes'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
