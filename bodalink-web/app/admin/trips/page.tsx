'use client';

import { useState } from 'react';
import { Route } from 'lucide-react';
import { useFetch } from '@/lib/hooks';
import { money, fmtDateTime } from '@/lib/format';
import { PageHeader, Card, Spinner, StatusBadge, EmptyState, Select } from '@/components/ui';

const FILTERS = ['all', 'pending', 'accepted', 'ongoing', 'completed', 'cancelled'];

export default function AdminTrips() {
  const { data, loading } = useFetch<any>('/api/admin/trips');
  const [filter, setFilter] = useState('all');

  const trips = (data?.trips || []).filter((t: any) => filter === 'all' || t.status === filter);

  return (
    <div>
      <PageHeader
        title="Manage Trips"
        subtitle={`${trips.length} trips`}
        action={
          <Select value={filter} onChange={(e) => setFilter(e.target.value)} className="!w-40">
            {FILTERS.map((f) => (
              <option key={f} value={f}>
                {f === 'all' ? 'All statuses' : f}
              </option>
            ))}
          </Select>
        }
      />
      {loading ? (
        <div className="grid min-h-[40vh] place-items-center"><Spinner size={24} /></div>
      ) : trips.length === 0 ? (
        <EmptyState title="No trips found" />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-muted">
              <tr>
                <th className="p-3">Client</th>
                <th>Rider</th>
                <th>Type</th>
                <th>Fare</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {trips.map((t: any) => (
                <tr key={t.id} className="border-t border-gray-100">
                  <td className="p-3">{t.client_name}</td>
                  <td>{t.rider_name || '—'}</td>
                  <td className="capitalize">{t.type}</td>
                  <td>{money(t.fare)}</td>
                  <td><StatusBadge status={t.status} /></td>
                  <td className="text-muted">{fmtDateTime(t.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
