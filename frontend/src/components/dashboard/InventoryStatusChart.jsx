import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

const fallback = [{ item: '—', stock: 0 }];

const barColor = (v) => (v >= 80 ? '#22c55e' : v >= 70 ? '#eab308' : '#f97316');

export default function InventoryStatusChart({ data }) {
  const chartData = data?.length ? data : fallback;

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
        <XAxis type="number" domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
        <YAxis type="category" dataKey="item" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} width={56} />
        <Tooltip
          contentStyle={{
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
          }}
          formatter={(v) => [`${v}%`, 'Stock level']}
        />
        <Bar dataKey="stock" radius={[0, 6, 6, 0]}>
          {chartData.map((entry, i) => (
            <Cell key={i} fill={barColor(entry.stock)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
