import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export default function GrowthCharts({ records = [], preferredUnits = 'METRIC' }) {
  const isImperial = preferredUnits === 'IMPERIAL';

  const chartData = records.map((r) => ({
    date: r.measurementDate,
    weight:
      r.weightKg != null
        ? Number((isImperial ? Number(r.weightKg) * 2.20462 : Number(r.weightKg)).toFixed(2))
        : null,
    height:
      r.heightCm != null
        ? Number((isImperial ? Number(r.heightCm) * 0.393701 : Number(r.heightCm)).toFixed(1))
        : null,
    head:
      r.headCircumferenceCm != null
        ? Number(
            (isImperial
              ? Number(r.headCircumferenceCm) * 0.393701
              : Number(r.headCircumferenceCm)
            ).toFixed(1)
          )
        : null,
  }));

  if (!chartData.length) {
    return (
      <div className="rounded-2xl bg-white/90 border border-dashed border-sage-300/80 p-8 text-center text-sm text-muted">
        Log at least one growth measurement to view recorded weight and length trends.
      </div>
    );
  }

  const weightUnit = isImperial ? 'lb' : 'kg';
  const lengthUnit = isImperial ? 'in' : 'cm';

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-2xl bg-white/95 border border-sage-200/80 p-5 shadow-xs hover:shadow-md hover:border-sage-300/80 transition-all min-w-0">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-ink">
              Weight Trend ({weightUnit})
            </h3>
            <p className="text-xs text-muted">Recorded measurements over time</p>
          </div>
          <span className="rounded-full bg-sage-50 border border-sage-200 px-2.5 py-0.5 text-[11px] font-semibold text-sage-700 tabular-nums">
            {chartData.length} {chartData.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>
        <div className="h-64 w-full min-w-0">
          <ResponsiveContainer width="100%" height={256}>
            <AreaChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
              <defs>
                <linearGradient id="twWeightFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3d6352" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#3d6352" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5f1ea" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5f6f67' }} />
              <YAxis tick={{ fontSize: 11, fill: '#5f6f67' }} width={40} />
              <Tooltip
                contentStyle={{
                  borderRadius: '14px',
                  borderColor: '#cbe0d3',
                  backgroundColor: 'rgba(255,255,255,0.96)',
                  fontSize: '12px',
                  boxShadow: '0 10px 24px -10px rgba(30,45,39,0.18)',
                }}
              />
              <Area
                type="monotone"
                dataKey="weight"
                name={`Weight (${weightUnit})`}
                stroke="#3d6352"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#twWeightFill)"
                dot={{ r: 4, fill: '#3d6352', stroke: '#ffffff', strokeWidth: 1.5 }}
                activeDot={{ r: 6 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl bg-white/95 border border-sage-200/80 p-5 shadow-xs hover:shadow-md hover:border-sage-300/80 transition-all min-w-0">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-ink">
              Height &amp; Head Circumference ({lengthUnit})
            </h3>
            <p className="text-xs text-muted">Recorded measurements over time</p>
          </div>
          <span className="rounded-full bg-peach-50 border border-peach-200 px-2.5 py-0.5 text-[11px] font-semibold text-ink tabular-nums">
            {lengthUnit}
          </span>
        </div>
        <div className="h-64 w-full min-w-0">
          <ResponsiveContainer width="100%" height={256}>
            <LineChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5f1ea" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5f6f67' }} />
              <YAxis tick={{ fontSize: 11, fill: '#5f6f67' }} width={40} />
              <Tooltip
                contentStyle={{
                  borderRadius: '14px',
                  borderColor: '#cbe0d3',
                  backgroundColor: 'rgba(255,255,255,0.96)',
                  fontSize: '12px',
                  boxShadow: '0 10px 24px -10px rgba(30,45,39,0.18)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Line
                type="monotone"
                dataKey="height"
                name={`Height (${lengthUnit})`}
                stroke="#507d69"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#507d69', stroke: '#ffffff', strokeWidth: 1.5 }}
              />
              <Line
                type="monotone"
                dataKey="head"
                name={`Head (${lengthUnit})`}
                stroke="#b07d62"
                strokeWidth={2}
                connectNulls
                dot={{ r: 3.5, fill: '#b07d62', stroke: '#ffffff', strokeWidth: 1.5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
