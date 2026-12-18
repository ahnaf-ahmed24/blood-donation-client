"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FiDollarSign, FiDroplet, FiUsers } from "react-icons/fi";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { formatMoney } from "@/lib/format";
import type { AdminStats } from "@/types";

type Range = "daily" | "weekly" | "monthly";

const RANGE_LABEL: Record<Range, string> = {
  daily: "Last 7 days",
  weekly: "Last 8 weeks",
  monthly: "Last 6 months",
};

const PIE_COLORS = ["#f59e0b", "#0ea5e9", "#16a34a", "#dc2626"];
const BAR_COLOR = "#dc2626";

const tooltipStyle = {
  borderRadius: "0.75rem",
  border: "1px solid var(--color-base-300)",
  background: "var(--color-base-100)",
  fontSize: "0.8rem",
  color: "var(--color-base-content)",
};

/** Admin dashboard home: welcome + three stat cards + the required chart section. */
export default function AdminHome({
  stats,
  welcomeName,
  canManageUsers = true,
}: {
  stats: AdminStats;
  welcomeName: string;
  canManageUsers?: boolean;
}) {
  const [range, setRange] = useState<Range>("daily");

  const { totals, charts } = stats;

  const series = useMemo(() => {
    if (range === "daily") return charts.requestsDaily;
    if (range === "weekly") return charts.requestsWeekly;
    return charts.requestsMonthly;
  }, [range, charts]);

  const cards = [
    {
      label: "Total users / donors",
      value: `${totals.users}`,
      sub: `${totals.donors} donors · ${totals.volunteers} volunteers · ${totals.admins} admins`,
      icon: FiUsers,
      accent: "bg-primary/10 text-primary",
    },
    {
      label: "Total funding",
      value: formatMoney(totals.funding),
      sub: "all contributions to date",
      icon: FiDollarSign,
      accent: "bg-success/10 text-success",
    },
    {
      label: "Blood donation requests",
      value: `${totals.donationRequests}`,
      sub: `${totals.pending} pending · ${totals.inprogress} in progress · ${totals.done} done`,
      icon: FiDroplet,
      accent: "bg-secondary/10 text-secondary",
    },
  ];

  return (
    <>
      <DashboardHeader
        title={`Welcome back, ${welcomeName} 👋`}
        description="Live totals for the whole platform plus how donation activity is trending."
        actions={
          <>
            {canManageUsers && (
              <Link href="/dashboard/all-users" className="btn btn-outline btn-primary btn-sm">
                Manage users
              </Link>
            )}
            <Link
              href="/dashboard/all-blood-donation-request"
              className="btn btn-primary btn-sm"
            >
              All requests
            </Link>
          </>
        }
      />

      {/* stat cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-soft"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-extrabold tracking-tight">{card.value}</p>
                <p className="mt-1 text-xs text-base-content/55">{card.sub}</p>
              </div>
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${card.accent}`}>
                <card.icon size={22} aria-hidden />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* requests trend */}
      <div className="mt-6 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-soft">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold">Donation requests</h2>
            <p className="text-xs text-base-content/55">
              Volume by day, week and month · {RANGE_LABEL[range]}
            </p>
          </div>
          <div className="join">
            {(["daily", "weekly", "monthly"] as Range[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setRange(item)}
                className={`btn join-item btn-sm capitalize ${
                  range === item ? "btn-primary" : "btn-outline btn-primary"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={series} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-base-300)" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="var(--color-base-content)" opacity={0.6} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="var(--color-base-content)" opacity={0.6} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--color-base-200)" }} />
              <Bar dataKey="count" name="Requests" fill={BAR_COLOR} radius={[6, 6, 0, 0]} maxBarSize={42} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* secondary charts */}
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-soft">
          <h2 className="text-base font-bold">Request status</h2>
          <p className="mb-3 text-xs text-base-content/55">How requests resolve</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.statusDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={84}
                  paddingAngle={3}
                >
                  {charts.statusDistribution.map((entry, index) => (
                    <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "0.75rem" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-soft">
          <h2 className="text-base font-bold">Blood group demand</h2>
          <p className="mb-3 text-xs text-base-content/55">Requests per blood group</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.bloodGroupDistribution} layout="vertical" margin={{ left: 4, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-base-300)" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} stroke="var(--color-base-content)" opacity={0.6} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={40} stroke="var(--color-base-content)" opacity={0.6} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--color-base-200)" }} />
                <Bar dataKey="count" name="Requests" fill={BAR_COLOR} radius={[0, 6, 6, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-soft lg:col-span-2">
          <h2 className="text-base font-bold">Funding trend</h2>
          <p className="mb-3 text-xs text-base-content/55">Contributions per month</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.fundingMonthly} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="fundingFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#16a34a" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#16a34a" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-base-300)" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="var(--color-base-content)" opacity={0.6} />
                <YAxis tick={{ fontSize: 11 }} stroke="var(--color-base-content)" opacity={0.6} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="amount"
                  name="Funded"
                  stroke="#16a34a"
                  strokeWidth={2.5}
                  fill="url(#fundingFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  );
}
