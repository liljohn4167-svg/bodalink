'use client';

import { CreditCard, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useFetch } from '@/lib/hooks';
import { money, fmtDateTime } from '@/lib/format';
import { PageHeader, Card, Spinner, EmptyState } from '@/components/ui';

export default function AdminPayments() {
  const { data, loading } = useFetch<any>('/api/admin/payments');
  const payments = data?.payments || [];
  const credit = payments.filter((p: any) => p.type === 'credit').reduce((s: number, p: any) => s + parseFloat(p.amount), 0);
  const debit = payments.filter((p: any) => p.type === 'debit').reduce((s: number, p: any) => s + parseFloat(p.amount), 0);

  return (
    <div>
      <PageHeader title="Manage Payments" subtitle={`${payments.length} transactions`} />
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <Card>
          <p className="text-sm text-muted">Total credited</p>
          <p className="text-2xl font-bold text-green-600">{money(credit)}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Total debited</p>
          <p className="text-2xl font-bold text-red-600">{money(debit)}</p>
        </Card>
      </div>
      {loading ? (
        <div className="grid min-h-[40vh] place-items-center"><Spinner size={24} /></div>
      ) : payments.length === 0 ? (
        <EmptyState title="No payments yet" />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-muted">
              <tr>
                <th className="p-3">User</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Reason</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p: any) => (
                <tr key={p.id} className="border-t border-gray-100">
                  <td className="p-3">{p.user_name}</td>
                  <td>
                    <span className={`chip ${p.type === 'credit' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {p.type === 'credit' ? <ArrowDownLeft size={12} /> : <ArrowUpRight size={12} />} {p.type}
                    </span>
                  </td>
                  <td className="font-semibold">{money(p.amount)}</td>
                  <td className="text-muted">{p.reason}</td>
                  <td className="text-muted">{fmtDateTime(p.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
