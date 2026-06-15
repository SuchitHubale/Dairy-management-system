import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const data = [
  { day: 'Mon', liters: 420 },
  { day: 'Tue', liters: 380 },
  { day: 'Wed', liters: 510 },
  { day: 'Thu', liters: 470 },
  { day: 'Fri', liters: 590 },
  { day: 'Sat', liters: 520 },
  { day: 'Sun', liters: 450 },
];

export default function MilkChart() {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="milkGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22c55e" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis
          dataKey="day"
          axisLine={false}
          tickLine={false}
          tick={{ fill: '#94a3b8', fontSize: 12 }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: '#94a3b8', fontSize: 12 }}
          width={40}
        />
        <Tooltip
          contentStyle={{
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
          }}
          formatter={(value) => [`${value} L`, 'Milk']}
        />
        <Area
          type="monotone"
          dataKey="liters"
          stroke="#16a34a"
          strokeWidth={2}
          fill="url(#milkGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
