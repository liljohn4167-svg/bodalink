'use client';

import { useState } from 'react';
import { Users, Ban, CheckCircle2 } from 'lucide-react';
import { useFetch } from '@/lib/hooks';
import { api, ApiError } from '@/lib/api';
import { PageHeader, Card, Spinner, StatusBadge, Avatar, EmptyState, Button } from '@/components/ui';

export default function AdminClients() {
  const { data, loading, refetch } = useFetch<any>('/api/admin/clients');
  const [busy, setBusy] = useState('');

  async function setStatus(id: string, status: string) {
    setBusy(id + status);
    try {
      await api(`/api/admin/users/${id}/status`, { method: 'PATCH', body: { status } });
      refetch();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Failed');
    } finally {
      setBusy('');
    }
  }

  const clients = data?.clients || [];

  return (
    <div>
      <PageHeader title="Manage Clients" subtitle={`${clients.length} registered clients`} />
      {loading ? (
        <div className="grid min-h-[40vh] place-items-center"><Spinner size={24} /></div>
      ) : clients.length === 0 ? (
        <EmptyState title="No clients yet" />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-muted">
              <tr>
                <th className="p-3">Client</th>
                <th>Contact</th>
                <th>Trips</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c: any) => (
                <tr key={c.id} className="border-t border-gray-100">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <Avatar name={c.name} src={c.avatar} size={32} />
                      <span className="font-medium">{c.name}</span>
                    </div>
                  </td>
                  <td className="text-muted">{c.email || c.phone}</td>
                  <td>{c.trips}</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td>
                    {c.status === 'active' ? (
                      <Button variant="ghost" className="!text-red-600 !py-1.5 !px-2 !text-xs" disabled={busy === c.id + 'banned'} onClick={() => setStatus(c.id, 'banned')}>
                        <Ban size={14} /> Ban
                      </Button>
                    ) : (
                      <Button variant="ghost" className="!text-green-600 !py-1.5 !px-2 !text-xs" disabled={busy === c.id + 'active'} onClick={() => setStatus(c.id, 'active')}>
                        <CheckCircle2 size={14} /> Unban
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
