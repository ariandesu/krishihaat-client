'use client';

import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { taka } from '@/lib/format';
import type { AdminStats } from '@/lib/types';

const ROW_HEIGHT = 44;
const label = { fill: 'var(--foreground)', fontSize: 15 };

/** Revenue per crop category. Screen readers get the same numbers as a table. */
export function RevenueChart({ data }: { data: AdminStats['revenueByCategory'] }) {
  return (
    <>
      <div aria-hidden="true">
        <ResponsiveContainer width="100%" height={data.length * ROW_HEIGHT}>
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 80, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <XAxis type="number" hide domain={[0, 'dataMax']} />
            <YAxis type="category" dataKey="category" width={112} axisLine={false} tickLine={false} tick={label} />
            <Tooltip
              cursor={{ fill: 'var(--ground)' }}
              formatter={(value) => [taka(Number(value)), 'Revenue']}
              contentStyle={{ background: 'var(--paper)', color: 'var(--ink)', border: '1px solid var(--line)', borderRadius: 14 }}
              itemStyle={{ color: 'var(--ink)' }}
            />
            {/* One pixel keeps the label on categories without sales. */}
            <Bar minPointSize={1} dataKey="revenue" fill="var(--chart-1)" radius={4} barSize={26} background={{ fill: 'var(--ground)', radius: 4 }}>
              <LabelList dataKey="revenue" position="right" formatter={(value) => taka(Number(value))} style={label} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>Revenue by crop category</caption>
        <thead><tr><th scope="col">Category</th><th scope="col">Revenue</th></tr></thead>
        <tbody>{data.map(({ category, revenue }) => <tr key={category}><th scope="row">{category}</th><td>{taka(revenue)}</td></tr>)}</tbody>
      </table>
    </>
  );
}
