'use client';

import { Bell, CheckCheck } from 'lucide-react';
import { useFetch } from '@/lib/hooks';
import { api } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import { PageHeader, Card, Spinner, EmptyState, Button } from '@/components/ui';

export default function NotificationsScreen() {
  const { data, loading, refetch } = useFetch<any>('/api/notifications');

  async function markAll() {
    await api('/api/notifications/read-all', { method: 'POST' });
    refetch();
  }
  async function markOne(id: string) {
    await api(`/api/notifications/${id}/read`, { method: 'POST' });
    refetch();
  }

  const notes = data?.notifications || [];

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle={`${data?.unread || 0} unread`}
        action={
          notes.length > 0 ? (
            <Button variant="ghost" onClick={markAll}>
              <CheckCheck size={16} /> Mark all read
            </Button>
          ) : undefined
        }
      />
      {loading ? (
        <div className="grid min-h-[40vh] place-items-center">
          <Spinner size={24} />
        </div>
      ) : notes.length === 0 ? (
        <EmptyState title="No notifications" hint="We'll alert you about trips, riders and payments." />
      ) : (
        <div className="space-y-2">
          {notes.map((n: any) => (
            <Card key={n.id} className={`p-4 ${n.read ? '' : 'border-brand/40 bg-brand-light/40'}`} onClick={() => !n.read && markOne(n.id)}>
              <div className="flex items-start gap-3">
                <div className="mt-0.5 grid h-9 w-9 place-items-center rounded-xl bg-brand-light text-brand-dark">
                  <Bell size={16} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="text-sm text-muted">{n.body}</p>
                  <p className="mt-1 text-xs text-gray-400">{timeAgo(n.created_at)}</p>
                </div>
                {!n.read && <span className="h-2.5 w-2.5 rounded-full bg-brand" />}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
