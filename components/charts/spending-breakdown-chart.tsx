'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#0F6BFF', '#059669', '#F59E0B', '#DC2626'];

export function SpendingBreakdownChart({ data }: { data: Array<{ name: string; value: number }> }) {
  return (
    <div className="h-72 w-full" aria-label="Spending breakdown chart">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={102} innerRadius={44} label>
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, 'Amount']} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
