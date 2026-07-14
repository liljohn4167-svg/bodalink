'use client';

import { useEffect, useRef, useState } from 'react';
import { Send, ChevronLeft } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { connectSocket, onSocket } from '@/lib/socket';
import { PageHeader, Card, Avatar, Spinner, EmptyState } from '@/components/ui';

export default function ChatScreen() {
  const { token, user } = useAuth();
  const [conversations, setConversations] = useState<any[]>([]);
  const [trips, setTrips] = useState<any[]>([]);
  const [peer, setPeer] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancel = false;
    Promise.all([api('/api/chat'), api('/api/rides')])
      .then(([c, r]) => {
        if (cancel) return;
        setConversations(c.conversations || []);
        const rides = r.rides || [];
        const peers = rides
          .map((t: any) => (user!.role === 'client' ? t.rider : t.client))
          .filter(Boolean);
        setTrips(peers);
      })
      .catch(() => {})
      .finally(() => !cancel && setLoading(false));
    return () => {
      cancel = true;
    };
  }, [user]);

  useEffect(() => {
    if (!token) return;
    connectSocket(token);
    const off = onSocket((msg: any) => {
      if (msg.type === 'message' && peer && (msg.message.sender_id === peer.id || msg.message.receiver_id === peer.id)) {
        setMessages((m) => [...m, msg.message]);
      }
    });
    return off;
  }, [token, peer]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Poll for new messages (works with or without WebSocket).
  useEffect(() => {
    if (!peer || !token) return;
    const t = setInterval(async () => {
      try {
        const d = await api(`/api/chat/${peer.id}`);
        setMessages(d.messages || []);
      } catch {
        /* ignore */
      }
    }, 3000);
    return () => clearInterval(t);
  }, [peer, token]);

  async function openPeer(p: any) {
    setPeer(p);
    const d = await api(`/api/chat/${p.id}`);
    setMessages(d.messages || []);
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!peer || !draft.trim()) return;
    const body = draft.trim();
    setDraft('');
    const temp = { id: 'temp', sender_id: user!.id, receiver_id: peer.id, body, created_at: new Date().toISOString() };
    setMessages((m) => [...m, temp]);
    try {
      const d = await api('/api/chat', { method: 'POST', body: { receiverId: peer.id, body } });
      setMessages((m) => [...m.filter((x) => x.id !== 'temp'), d.message]);
    } catch {
      /* ignore */
    }
  }

  if (loading) return <div className="grid min-h-[50vh] place-items-center"><Spinner size={24} /></div>;

  if (!peer) {
    return (
      <div>
        <PageHeader title="Chat" subtitle="Message your connections" />
        {conversations.length === 0 && trips.length === 0 && <EmptyState title="No conversations yet" />}
        <div className="space-y-2">
          {conversations.map((c: any, i: number) => (
            <Card key={i} className="flex cursor-pointer items-center gap-3 p-3 hover:border-brand/40" onClick={() => openPeer(c.peer)}>
              <Avatar name={c.peer.name} src={c.peer.avatar} size={40} />
              <div className="flex-1">
                <p className="text-sm font-semibold">{c.peer.name}</p>
                <p className="truncate text-xs text-muted">{c.lastMessage}</p>
              </div>
            </Card>
          ))}
          {trips.map((t: any, i: number) => (
            <Card key={i} className="flex cursor-pointer items-center gap-3 p-3 hover:border-brand/40" onClick={() => openPeer(t)}>
              <Avatar name={t.name} src={t.avatar} size={40} />
              <div className="flex-1">
                <p className="text-sm font-semibold">{t.name}</p>
                <p className="text-xs text-muted">{t.verified ? 'Verified rider' : 'Customer'}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-9rem)] flex-col">
      <div className="mb-3 flex items-center gap-2">
        <button onClick={() => setPeer(null)} className="grid h-9 w-9 place-items-center rounded-full bg-gray-100">
          <ChevronLeft size={18} />
        </button>
        <Avatar name={peer.name} src={peer.avatar} size={36} />
        <div>
          <p className="text-sm font-semibold">{peer.name}</p>
          <p className="text-xs text-muted">{peer.verified ? 'Verified rider' : 'Customer'}</p>
        </div>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto rounded-2xl bg-gray-50 p-3">
        {messages.map((m: any) => {
          const mine = m.sender_id === user!.id;
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${mine ? 'bg-brand text-white' : 'bg-white text-ink'}`}>{m.body}</div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      <form onSubmit={send} className="mt-3 flex items-center gap-2">
        <input className="input" placeholder="Type a message…" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <button type="submit" className="btn-primary !px-3">
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
