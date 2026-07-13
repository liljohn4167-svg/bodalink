'use client';

import { useState } from 'react';
import { Settings as Cog, Save } from 'lucide-react';
import { PageHeader, Card, Input, Button } from '@/components/ui';

export default function AdminSettings() {
  const [form, setForm] = useState({
    appName: 'Bodalink',
    commission: '10',
    supportEmail: 'support@bodalink.com',
    currency: 'KES',
  });

  function set(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    localStorage.setItem('bodalink_admin_settings', JSON.stringify(form));
    alert('Settings saved (stored locally for this demo).');
  }

  return (
    <div>
      <PageHeader title="Platform Settings" subtitle="Configure global Bodalink parameters" />
      <Card className="mx-auto max-w-lg space-y-4">
        <form onSubmit={save} className="space-y-4">
          <Input label="App name" value={form.appName} onChange={(e) => set('appName', e.target.value)} />
          <Input label="Platform commission (%)" value={form.commission} onChange={(e) => set('commission', e.target.value)} />
          <Input label="Support email" value={form.supportEmail} onChange={(e) => set('supportEmail', e.target.value)} />
          <Input label="Currency" value={form.currency} onChange={(e) => set('currency', e.target.value)} />
          <Button type="submit" className="w-full">
            <Save size={18} /> Save settings
          </Button>
        </form>
      </Card>
    </div>
  );
}
