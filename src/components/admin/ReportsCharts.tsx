"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

const STATUS_COLORS = ["#1A4D2E", "#C8973A", "#2D6A4F", "#DC2626", "#6B7280"];

type ChartRow = Record<string, string | number>;

export function ReportsCharts({
  revenueTrend,
  statusBreakdown,
  topProducts,
  categorySales
}: {
  revenueTrend: ChartRow[];
  statusBreakdown: ChartRow[];
  topProducts: ChartRow[];
  categorySales: ChartRow[];
}) {
  return (
    <div className="grid gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-shell p-6">
          <h2 className="font-display text-3xl">Revenue over time</h2>
          <div className="mt-8 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueTrend}>
                <CartesianGrid stroke="rgba(0,0,0,0.08)" strokeDasharray="3 3" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Line dataKey="revenue" stroke="#1A4D2E" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-shell p-6">
          <h2 className="font-display text-3xl">Orders by status</h2>
          <div className="mt-8 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusBreakdown} dataKey="value" nameKey="label" innerRadius={65} outerRadius={100} paddingAngle={3}>
                  {statusBreakdown.map((_, index) => (
                    <Cell key={index} fill={STATUS_COLORS[index % STATUS_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-shell p-6">
          <h2 className="font-display text-3xl">Top 5 selling products</h2>
          <div className="mt-8 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProducts} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid stroke="rgba(0,0,0,0.08)" strokeDasharray="3 3" />
                <XAxis type="number" tickLine={false} axisLine={false} />
                <YAxis dataKey="label" type="category" tickLine={false} axisLine={false} width={140} />
                <Tooltip />
                <Bar dataKey="value" fill="#2D6A4F" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-shell p-6">
          <h2 className="font-display text-3xl">Sales by category</h2>
          <div className="mt-8 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categorySales}>
                <CartesianGrid stroke="rgba(0,0,0,0.08)" strokeDasharray="3 3" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#C8973A" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
