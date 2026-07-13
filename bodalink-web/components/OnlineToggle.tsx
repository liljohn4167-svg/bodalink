'use client';

import { useState } from 'react';
import { Power } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';

export function OnlineToggle() {
  const { user, refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  const online = user?.rider?.online;

  async function toggle() {
    setBusy(true);
    try {
      await api('/api/rider/status', { method: 'PATCH', body: { online: !online } });
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={busy}
      className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold transition ${
        online ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
      }`}
    >
      <Power size={16} /> {online ? 'Online' : 'Offline'}
    </button>
  );
}
