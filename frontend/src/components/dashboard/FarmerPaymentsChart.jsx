import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const data = [
  { week: 'W1', paid: 2.1 },
  { week: 'W2', paid: 2.8 },
  { week: 'W3', paid: 2.4 },
  { week: 'W4', paid: 3.2 },
];

export default function FarmerPaymentsChart() {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} width={36} />
        <Tooltip
          contentStyle={{
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
          }}
          formatter={(v) => [`₹${v}L`, 'Paid']}
        />
        <Line type="monotone" dataKey="paid" stroke="#16a34a" strokeWidth={2} dot={{ r: 4, fill: '#16a34a' }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
