'use client';

import { useState } from 'react';
import { Bike, Ban, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useFetch } from '@/lib/hooks';
import { api, ApiError } from '@/lib/api';
import { PageHeader, Card, Spinner, StatusBadge, Avatar, EmptyState, Button } from '@/components/ui';

export default function AdminRiders() {
  const { data, loading, refetch } = useFetch<any>('/api/admin/riders');
  const [busy, setBusy] = useState('');

  async function patch(path: string, body: any, key: string) {
    setBusy(key);
    try {
      await api(path, { method: 'PATCH', body });
      refetch();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Failed');
    } finally {
      setBusy('');
    }
  }

  const riders = data?.riders || [];

  return (
    <div>
      <PageHeader title="Manage Riders" subtitle={`${riders.length} registered riders`} />
      {loading ? (
        <div className="grid min-h-[40vh] place-items-center"><Spinner size={24} /></div>
      ) : riders.length === 0 ? (
        <EmptyState title="No riders yet" />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-muted">
              <tr>
                <th className="p-3">Rider</th>
                <th>Vehicle</th>
                <th>Rating</th>
                <th>Trips</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {riders.map((r: any) => (
                <tr key={r.id} className="border-t border-gray-100">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <Avatar name={r.name} src={r.avatar} size={32} />
                      <div>
                        <p className="font-medium">{r.name}</p>
                        <p className="text-xs text-muted">{r.online ? 'Online' : 'Offline'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-muted">{r.vehicle_type}<br /><span className="text-xs">{r.plate}</span></td>
                  <td>⭐ {r.rating} ({r.rating_count})</td>
                  <td>{r.trips}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      <Button variant="ghost" className="!py-1.5 !px-2 !text-xs" disabled={busy === r.id + 'v'} onClick={() => patch(`/api/admin/riders/${r.rider_id}/verify`, { verified: !r.verified }, r.id + 'v')}>
                        <ShieldCheck size={14} /> {r.verified ? 'Unverify' : 'Verify'}
                      </Button>
                      {r.status === 'active' ? (
                        <Button variant="ghost" className="!text-red-600 !py-1.5 !px-2 !text-xs" disabled={busy === r.id + 'b'} onClick={() => patch(`/api/admin/users/${r.id}/status`, { status: 'banned' }, r.id + 'b')}>
                          <Ban size={14} /> Ban
                        </Button>
                      ) : (
                        <Button variant="ghost" className="!text-green-600 !py-1.5 !px-2 !text-xs" disabled={busy === r.id + 'a'} onClick={() => patch(`/api/admin/users/${r.id}/status`, { status: 'active' }, r.id + 'a')}>
                          <CheckCircle2 size={14} /> Unban
                        </Button>
                      )}
                    </div>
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
