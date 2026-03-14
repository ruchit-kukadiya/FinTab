'use client';

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export function SavingsGrowthChart({ data }: { data: Array<{ month: string; value: number }> }) {
  return (
    <div className="h-72 w-full" aria-label="Savings growth chart">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="savings" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0F6BFF" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#0F6BFF" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.35)" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} />
          <Tooltip formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, 'Savings']} />
          <Area type="monotone" dataKey="value" stroke="#0F6BFF" fill="url(#savings)" strokeWidth={2.2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
