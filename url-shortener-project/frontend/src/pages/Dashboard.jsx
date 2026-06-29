import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { MousePointerClick, Globe2, Smartphone } from "lucide-react";
import { getAnalytics } from "../api/client.js";

const COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ec4899", "#06b6d4", "#a855f7"];

export default function Dashboard() {
  const { code } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getAnalytics(code)
      .then(setData)
      .catch((err) =>
        setError(err.response?.data?.error || "Failed to load analytics.")
      );
  }, [code]);

  if (error) return <div className="page"><p className="error">{error}</p></div>;
  if (!data) return <div className="page"><p>Loading analytics…</p></div>;

  return (
    <div className="page">
      <div className="dashboard">
        <h1>Analytics</h1>
        <p className="subtitle">{data.originalUrl}</p>

        <div className="stat-cards">
          <div className="stat-card">
            <MousePointerClick size={20} />
            <div>
              <span className="stat-number">{data.totalClicks}</span>
              <span className="stat-label">Total clicks</span>
            </div>
          </div>
          <div className="stat-card">
            <Globe2 size={20} />
            <div>
              <span className="stat-number">
                {data.countryBreakdown.length}
              </span>
              <span className="stat-label">Countries</span>
            </div>
          </div>
          <div className="stat-card">
            <Smartphone size={20} />
            <div>
              <span className="stat-number">
                {data.deviceBreakdown.length}
              </span>
              <span className="stat-label">Device types</span>
            </div>
          </div>
        </div>

        <div className="chart-grid">
          <div className="chart-box">
            <h3>Clicks over time</h3>
            {data.timeline.length === 0 ? (
              <p className="empty">No clicks yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={data.timeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3d" />
                  <XAxis dataKey="date" stroke="#9090b0" fontSize={12} />
                  <YAxis stroke="#9090b0" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      background: "#1c1c2b",
                      border: "1px solid #2a2a3d",
                      borderRadius: 8,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#6366f1"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="chart-box">
            <h3>By country</h3>
            <PieBreakdown items={data.countryBreakdown} />
          </div>

          <div className="chart-box">
            <h3>By device</h3>
            <PieBreakdown items={data.deviceBreakdown} />
          </div>

          <div className="chart-box">
            <h3>By browser</h3>
            <PieBreakdown items={data.browserBreakdown} />
          </div>
        </div>
      </div>
    </div>
  );
}

function PieBreakdown({ items }) {
  if (!items || items.length === 0) return <p className="empty">No data yet.</p>;
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={items}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={75}
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
        >
          {items.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
}
