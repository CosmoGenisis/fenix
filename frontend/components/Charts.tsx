// frontend/components/Charts.tsx
// Recharts config for all dashboard charts

import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine,
  ScatterChart, Scatter, ZAxis
} from 'recharts';

const COLORS = ['#7F77DD','#1D9E75','#D85A30','#D4537E','#378ADD','#639922','#BA7517','#E24B4A'];

interface CategoryCompareData {
  category: string;
  base_amount: number;
  comp_amount: number;
  base_label?: string;
  comp_label?: string;
}

// ── 1. Category compare bar chart (side-by-side datasets) ──────────────────

export function CategoryCompareChart({ data }: { data: CategoryCompareData[] }) {
  // data: [{ category, base_amount, comp_amount, base_label, comp_label }]
  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e4dc" />
        <XAxis dataKey="category" angle={-35} textAnchor="end" tick={{ fontSize: 11 }} />
        <YAxis tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
        <Tooltip formatter={(v: number) => `₹${v.toLocaleString('en-IN')}`} />
        <Legend />
        <Bar dataKey="base_amount" name="Period 1" fill={COLORS[0]} radius={[4,4,0,0]} />
        <Bar dataKey="comp_amount" name="Period 2" fill={COLORS[1]} radius={[4,4,0,0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// ── 2. Category share pie chart ─────────────────────────────────────────────

interface CategoryPieData {
  category: string;
  share_pct: number;
  amount: number;
}

export function CategoryPieChart({ data }: { data: CategoryPieData[] }) {
  // data: [{ category, share_pct, amount }]
  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          dataKey="share_pct"
          nameKey="category"
          cx="50%" cy="50%"
          outerRadius={100}
          label={(entry: CategoryPieData) => `${entry.category} ${entry.share_pct}%`}
          labelLine={false}
        >
          {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip formatter={(v: number) => `${v}%`} />
      </PieChart>
    </ResponsiveContainer>
  );
}

// ── 3. Spend trend line (multi-dataset) ─────────────────────────────────────

interface SpendTrendData {
  date: string;
  [key: string]: string | number;
}

export function SpendTrendChart({ data, datasetLabels }: { data: SpendTrendData[], datasetLabels: string[] }) {
  // data: [{ date, [label1]: amount, [label2]: amount }]
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e4dc" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
        <YAxis tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
        <Tooltip formatter={(v: number) => `₹${v.toLocaleString('en-IN')}`} />
        <Legend />
        {datasetLabels.map((label, i) => (
          <Line
            key={label}
            type="monotone"
            dataKey={label}
            stroke={COLORS[i % COLORS.length]}
            strokeWidth={2}
            dot={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

// ── 4. Forecast line with confidence interval ────────────────────────────────

interface HistoricalData {
  period: string;
  amount: number;
  [key: string]: string | number | boolean | undefined;
}

interface ForecastData {
  period: string;
  predicted: number;
  ci_upper: number;
  ci_lower: number;
  [key: string]: string | number | boolean | undefined;
}

export function ForecastChart({ historical, forecast }: { historical: HistoricalData[], forecast: ForecastData[] }) {
  const combined = [
    ...historical.map(d => ({ ...d, type: 'historical' })),
    ...forecast.map(d => ({ ...d, type: 'forecast' })),
  ];

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={combined} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e4dc" />
        <XAxis dataKey="period" tick={{ fontSize: 11 }} />
        <YAxis tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
        <Tooltip formatter={(v: number) => `₹${v.toLocaleString('en-IN')}`} />
        <ReferenceLine
          x={historical[historical.length - 1]?.period}
          stroke="#888" strokeDasharray="4 4" label="Today"
        />
        <Line type="monotone" dataKey="amount" stroke={COLORS[0]} strokeWidth={2} dot={false} name="Actual" />
        <Line type="monotone" dataKey="predicted" stroke={COLORS[2]} strokeWidth={2} strokeDasharray="5 5" dot={false} name="Forecast" />
        <Line type="monotone" dataKey="ci_upper" stroke="#ccc" strokeWidth={1} dot={false} name="Upper CI" />
        <Line type="monotone" dataKey="ci_lower" stroke="#ccc" strokeWidth={1} dot={false} name="Lower CI" />
      </LineChart>
    </ResponsiveContainer>
  );
}

// ── 5. Category Heatmap (Category vs Day of Week) ──────────────────────────

interface HeatmapData {
  category: string;
  day: string;
  value: number;
  x: number; // index of day
  y: number; // index of category
}

export function CategoryHeatmapChart({ data, days, categories }: { data: HeatmapData[], days: string[], categories: string[] }) {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 60 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} horizontal={false} />
        <XAxis 
          type="number" 
          dataKey="x" 
          name="Day" 
          domain={[0, days.length - 1]} 
          ticks={days.map((_, i) => i)}
          tickFormatter={(i) => days[i]}
          tick={{ fontSize: 10 }}
        />
        <YAxis 
          type="number" 
          dataKey="y" 
          name="Category" 
          domain={[0, categories.length - 1]} 
          ticks={categories.map((_, i) => i)}
          tickFormatter={(i) => categories[i]}
          tick={{ fontSize: 10 }}
        />
        <ZAxis type="number" dataKey="value" range={[50, 400]} />
        <Tooltip 
          cursor={{ strokeDasharray: '3 3' }}
          content={({ active, payload }) => {
            if (active && payload && payload.length) {
              const d = payload[0].payload as HeatmapData;
              return (
                <div className="bg-white p-2 border border-slate-200 shadow-sm rounded-lg text-[10px]">
                  <p className="font-bold">{d.category} on {d.day}</p>
                  <p className="text-emerald-600 font-bold">₹{d.value.toLocaleString('en-IN')}</p>
                </div>
              );
            }
            return null;
          }}
        />
        <Scatter data={data} fill={COLORS[0]} shape="square" />
      </ScatterChart>
    </ResponsiveContainer>
  );
}

// ── 6. Transaction Scatter Plot (Amount vs Day) ──────────────────────────────

interface ScatterData {
  day: number;
  amount: number;
  merchant: string;
  category: string;
}

export function TransactionScatterChart({ data }: { data: ScatterData[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 40 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis type="number" dataKey="day" name="Day of Month" domain={[1, 31]} tick={{ fontSize: 10 }} />
        <YAxis type="number" dataKey="amount" name="Amount" tickFormatter={(v) => `₹${v}`} tick={{ fontSize: 10 }} />
        <ZAxis range={[60, 60]} />
        <Tooltip 
          cursor={{ strokeDasharray: '3 3' }}
          content={({ active, payload }) => {
            if (active && payload && payload.length) {
              const d = payload[0].payload as ScatterData;
              return (
                <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl text-[10px] min-w-[120px]">
                  <p className="font-bold border-b border-white/20 pb-1 mb-1">{d.merchant}</p>
                  <p className="opacity-70">{d.category}</p>
                  <p className="text-amber-400 font-bold text-sm mt-1">₹{d.amount}</p>
                </div>
              );
            }
            return null;
          }}
        />
        <Scatter name="Transactions" data={data} fill={COLORS[2]} opacity={0.6} />
      </ScatterChart>
    </ResponsiveContainer>
  );
}

// ── 7. Variance Bar Chart (% Difference) ──────────────────────────────────

interface VarianceData {
  category: string;
  variance_pct: number;
}

export function VarianceBarChart({ data }: { data: VarianceData[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 60, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="category" tick={{ fontSize: 10 }} axisLine={false} />
        <Tooltip 
          formatter={(v: number) => [`${v > 0 ? '+' : ''}${v.toFixed(1)}%`, 'Variance']}
          contentStyle={{ fontSize: '10px', borderRadius: '12px' }}
        />
        <Bar 
          dataKey="variance_pct" 
          radius={[0, 4, 4, 0]}
        >
          {data.map((entry, index) => (
            <Cell 
              key={`cell-${index}`} 
              fill={entry.variance_pct > 0 ? '#ef4444' : '#10b981'} 
              fillOpacity={0.8}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
