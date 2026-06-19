"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Home,
  CheckCircle2,
  Clock,
  Handshake,
  DollarSign,
  Users,
  UserCircle,
  CalendarClock,
  Star,
  Tag,
} from "lucide-react";
import { DashboardData } from "@/lib/types";
import {
  formatCurrency,
  formatNumber,
  formatDateTime,
  PROPERTY_TYPE_LABELS,
  PROPERTY_STATUS_LABELS,
  PURPOSE_LABELS,
} from "@/lib/format";

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
  hint,
}: {
  icon: any;
  label: string;
  value: string;
  accent: string;
  hint?: string;
}) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{label}</p>
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${accent}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold text-white">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return <div className="text-slate-400">Carregando...</div>;
  }

  const maxType = Math.max(1, ...data.byType.map((t) => t.count));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-sm text-slate-400">Visão geral da sua carteira de imóveis</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={Home}
          label="Imóveis"
          value={formatNumber(data.totalProperties)}
          accent="bg-brand-500/15 text-brand-300"
          hint={`${data.forSaleCount} à venda · ${data.forRentCount} p/ alugar`}
        />
        <StatCard
          icon={CheckCircle2}
          label="Disponíveis"
          value={formatNumber(data.availableCount)}
          accent="bg-emerald-500/15 text-emerald-300"
          hint={`${data.reservedCount} reservado(s)`}
        />
        <StatCard
          icon={DollarSign}
          label="Carteira (venda)"
          value={formatCurrency(data.portfolioValue)}
          accent="bg-indigo-500/15 text-indigo-300"
          hint="Imóveis à venda em aberto"
        />
        <StatCard
          icon={Handshake}
          label="Negócios fechados"
          value={formatNumber(data.closedCount)}
          accent="bg-amber-500/15 text-amber-300"
          hint="Vendidos / alugados"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Próximas visitas */}
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold text-white">
              <CalendarClock className="h-4.5 w-4.5 text-brand-400" />
              Próximas visitas
            </h2>
            <Link href="/visitas" className="text-xs text-brand-400 hover:underline">
              Ver todas
            </Link>
          </div>
          {data.upcomingVisits.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Nenhuma visita agendada. 📅
            </p>
          ) : (
            <div className="space-y-2">
              {data.upcomingVisits.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/40 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-200">
                      {v.property?.title}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {v.client?.name} · {v.property?.code}
                    </p>
                  </div>
                  <span className="ml-3 flex-shrink-0 rounded-full bg-brand-500/15 px-2.5 py-1 text-xs font-semibold text-brand-300">
                    {formatDateTime(v.scheduledAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Coluna lateral */}
        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-white">
              <Tag className="h-4.5 w-4.5 text-brand-400" />
              Imóveis por tipo
            </h2>
            {data.byType.length === 0 ? (
              <p className="text-sm text-slate-500">Sem dados.</p>
            ) : (
              <div className="space-y-3">
                {data.byType.map((t) => (
                  <div key={t.type}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="text-slate-300">
                        {PROPERTY_TYPE_LABELS[t.type] || t.type}
                      </span>
                      <span className="font-medium text-slate-400">{t.count}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-500 to-indigo-500"
                        style={{ width: `${(t.count / maxType) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/clientes"
              className="card flex items-center gap-3 p-4 transition hover:border-brand-600/50"
            >
              <Users className="h-5 w-5 text-brand-400" />
              <div>
                <p className="text-lg font-bold text-white">{data.activeClientsCount}</p>
                <p className="text-xs text-slate-500">Clientes ativos</p>
              </div>
            </Link>
            <Link
              href="/proprietarios"
              className="card flex items-center gap-3 p-4 transition hover:border-brand-600/50"
            >
              <UserCircle className="h-5 w-5 text-brand-400" />
              <div>
                <p className="text-lg font-bold text-white">{data.ownersCount}</p>
                <p className="text-xs text-slate-500">Proprietários</p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Destaques */}
      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-semibold text-white">
            <Star className="h-4.5 w-4.5 text-amber-400" />
            Imóveis em destaque
          </h2>
          <Link href="/imoveis" className="text-xs text-brand-400 hover:underline">
            Ver imóveis
          </Link>
        </div>
        {data.featuredProperties.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Nenhum imóvel marcado como destaque.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.featuredProperties.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-slate-800 bg-slate-950/40 p-4"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="rounded-full bg-brand-500/15 px-2 py-0.5 text-xs font-semibold text-brand-300">
                    {PURPOSE_LABELS[p.purpose]}
                  </span>
                  <span className="text-xs text-slate-500">{p.code}</span>
                </div>
                <p className="truncate text-sm font-medium text-slate-100">{p.title}</p>
                <p className="truncate text-xs text-slate-500">
                  {p.neighborhood ? `${p.neighborhood}, ` : ""}
                  {p.city || "—"}
                </p>
                <p className="mt-2 text-lg font-bold text-emerald-300">
                  {formatCurrency(p.price)}
                  {p.purpose === "RENT" && (
                    <span className="text-xs font-normal text-slate-500">/mês</span>
                  )}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {PROPERTY_STATUS_LABELS[p.status]}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
