import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Users, Building2, TrendingUp, DollarSign, CheckSquare, Calendar,
  Phone, Mail, MessageSquare, Eye, Clock, AlertCircle,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import api from "@/lib/api";
import type { DashboardData } from "@/types";
import { KpiCard } from "@/components/ui/KpiCard";
import { KpiSkeleton } from "@/components/ui/Skeleton";
import { useAuthStore } from "@/store/auth";
import { formatCurrency, formatRelative, ACTIVITY_TYPE_LABELS, DEAL_STAGE_LABELS } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { DealStageBadge } from "@/components/ui/Badge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const PIPELINE_COLORS: Record<string, string> = {
  prospecting: "#6B7380",
  qualification: "#4F7FFA",
  proposal: "#C9A84C",
  negotiation: "#F59E0B",
  closing: "#E5C97A",
  won: "#22C55E",
  lost: "#EF4444",
};

const ACTIVITY_ICONS: Record<string, React.ReactNode> = {
  call: <Phone size={14} />,
  email: <Mail size={14} />,
  whatsapp: <MessageSquare size={14} />,
  meeting: <Users size={14} />,
  visit: <Eye size={14} />,
  note: <Clock size={14} />,
};

// Mock monthly chart data
const monthlyData = Array.from({ length: 6 }, (_, i) => ({
  month: format(new Date(2024, i + 7, 1), "MMM", { locale: ptBR }),
  leads: Math.floor(Math.random() * 30) + 10,
  deals: Math.floor(Math.random() * 8) + 2,
}));

export default function Dashboard() {
  const { user } = useAuthStore();
  const { data, isLoading } = useQuery<DashboardData>({
    queryKey: ["dashboard"],
    queryFn: () => api.get("/dashboard").then((r) => r.data),
    refetchInterval: 60000,
  });

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  const firstName = user?.name?.split(" ")[0] || "usuário";

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between"
      >
        <div>
          <h1 className="font-display font-700 text-2xl sm:text-3xl text-ct-text">
            {greeting}, <span className="gold-text">{firstName}</span>
          </h1>
          <p className="text-ct-text-muted text-sm mt-1">
            {format(new Date(), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </p>
        </div>
      </motion.div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {isLoading ? (
          Array.from({ length: 8 }).map((_, i) => <KpiSkeleton key={i} />)
        ) : data ? (
          <>
            <KpiCard
              title="Total de Contatos"
              value={data.kpis.totalContacts}
              subtitle={`+${data.kpis.newContactsThisMonth} este mês`}
              trend={data.kpis.contactsGrowth}
              icon={<Users size={20} />}
              accent="blue"
              index={0}
            />
            <KpiCard
              title="Imóveis Ativos"
              value={data.kpis.availableProperties}
              subtitle={`${data.kpis.totalProperties} total`}
              icon={<Building2 size={20} />}
              accent="gold"
              index={1}
            />
            <KpiCard
              title="Negócios Ativos"
              value={data.kpis.activeDeals}
              subtitle={`${data.kpis.wonDealsThisMonth} fechados este mês`}
              icon={<TrendingUp size={20} />}
              accent="green"
              index={2}
            />
            <KpiCard
              title="Comissões (mês)"
              value={formatCurrency(data.kpis.commission)}
              subtitle={formatCurrency(data.kpis.wonValueThisMonth) + " em vendas"}
              trend={data.kpis.revenueGrowth}
              icon={<DollarSign size={20} />}
              accent="gold"
              index={3}
            />
            <KpiCard
              title="Taxa de Conversão"
              value={`${data.kpis.conversionRate}%`}
              subtitle="leads → negócios ganhos"
              icon={<TrendingUp size={20} />}
              accent="green"
              index={4}
            />
            <KpiCard
              title="Tarefas Pendentes"
              value={data.kpis.pendingTasks}
              subtitle={data.kpis.overdueTasks > 0 ? `${data.kpis.overdueTasks} em atraso` : "Tudo em dia"}
              icon={<CheckSquare size={20} />}
              accent={data.kpis.overdueTasks > 0 ? "red" : "blue"}
              index={5}
            />
          </>
        ) : null}
      </div>

      {/* Charts + Pipeline */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Area chart */}
        <motion.div
          className="ct-card p-5 lg:col-span-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <p className="font-display font-600 text-ct-text mb-1">Evolução de Leads</p>
          <p className="text-xs text-ct-text-muted mb-5">Últimos 6 meses</p>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C9A84C" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#C9A84C" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4F7FFA" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#4F7FFA" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fill: "#6B7380", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#6B7380", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#111219", border: "1px solid #1E2130", borderRadius: "12px", fontSize: "12px" }}
                labelStyle={{ color: "#E8E6E1" }}
              />
              <Area type="monotone" dataKey="leads" stroke="#C9A84C" strokeWidth={2} fill="url(#goldGrad)" name="Leads" />
              <Area type="monotone" dataKey="deals" stroke="#4F7FFA" strokeWidth={2} fill="url(#blueGrad)" name="Negócios" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pipeline pie */}
        <motion.div
          className="ct-card p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <p className="font-display font-600 text-ct-text mb-1">Pipeline</p>
          <p className="text-xs text-ct-text-muted mb-4">Distribuição de negócios</p>
          {data?.pipeline && data.pipeline.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={120}>
                <PieChart>
                  <Pie
                    data={data.pipeline}
                    dataKey="_count.id"
                    nameKey="stage"
                    cx="50%"
                    cy="50%"
                    innerRadius={35}
                    outerRadius={55}
                    strokeWidth={0}
                  >
                    {data.pipeline.map((entry) => (
                      <Cell key={entry.stage} fill={PIPELINE_COLORS[entry.stage] || "#6B7380"} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-3">
                {data.pipeline.slice(0, 4).map((p) => (
                  <div key={p.stage} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: PIPELINE_COLORS[p.stage] || "#6B7380" }} />
                      <span className="text-ct-text-muted">{DEAL_STAGE_LABELS[p.stage] || p.stage}</span>
                    </div>
                    <span className="font-mono text-ct-text font-500">{p._count.id}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-ct-text-muted text-sm">Sem negócios</div>
          )}
        </motion.div>
      </div>

      {/* Bottom grid */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Upcoming appointments */}
        <motion.div
          className="ct-card p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-center justify-between mb-4">
            <p className="font-display font-600 text-ct-text">Próximas Visitas</p>
            <Calendar size={16} className="text-ct-text-muted" />
          </div>
          {data?.upcomingAppointments?.length ? (
            <div className="space-y-3">
              {data.upcomingAppointments.map((apt) => (
                <div key={apt.id} className="flex items-start gap-3 p-3 rounded-xl bg-ct-elevated">
                  <div className="w-10 h-10 rounded-xl bg-ct-gold/10 border border-ct-gold/20 flex flex-col items-center justify-center flex-shrink-0">
                    <span className="font-mono text-[10px] text-ct-gold-muted">
                      {format(new Date(apt.startAt), "MMM", { locale: ptBR }).toUpperCase()}
                    </span>
                    <span className="font-display font-700 text-sm text-ct-gold leading-none">
                      {format(new Date(apt.startAt), "dd")}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ct-text truncate">{apt.title}</p>
                    <p className="text-xs text-ct-text-muted">
                      {format(new Date(apt.startAt), "HH:mm")} — {apt.contact?.firstName} {apt.contact?.lastName}
                    </p>
                    {apt.property && (
                      <p className="text-xs text-ct-text-dim truncate mt-0.5">{apt.property.title}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-ct-text-muted text-sm">Nenhuma visita nos próximos 7 dias</div>
          )}
        </motion.div>

        {/* Recent activities */}
        <motion.div
          className="ct-card p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <div className="flex items-center justify-between mb-4">
            <p className="font-display font-600 text-ct-text">Atividades Recentes</p>
            <Clock size={16} className="text-ct-text-muted" />
          </div>
          {data?.recentActivities?.length ? (
            <div className="space-y-2">
              {data.recentActivities.slice(0, 6).map((act) => (
                <div key={act.id} className="flex items-start gap-3 py-2 border-b border-ct-border/50 last:border-0">
                  <div className="w-7 h-7 rounded-lg bg-ct-elevated border border-ct-border flex items-center justify-center flex-shrink-0 text-ct-text-muted">
                    {ACTIVITY_ICONS[act.type] || <Clock size={14} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-ct-text truncate">{act.title}</p>
                    <p className="text-xs text-ct-text-muted">
                      {act.contact ? `${act.contact.firstName} ${act.contact.lastName} • ` : ""}
                      {formatRelative(act.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-ct-text-muted text-sm">Nenhuma atividade registrada</div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
