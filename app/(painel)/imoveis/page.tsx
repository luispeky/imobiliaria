"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Home,
  BedDouble,
  Bath,
  Car,
  Ruler,
  Star,
  MapPin,
} from "lucide-react";
import Modal from "@/components/Modal";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Owner, Property } from "@/lib/types";
import {
  formatCurrency,
  PROPERTY_TYPE_LABELS,
  PURPOSE_LABELS,
  PROPERTY_STATUS_LABELS,
} from "@/lib/format";

type FormState = {
  code: string;
  title: string;
  description: string;
  type: string;
  purpose: string;
  status: string;
  price: string;
  condoFee: string;
  iptu: string;
  bedrooms: string;
  bathrooms: string;
  suites: string;
  garage: string;
  area: string;
  cep: string;
  address: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  ownerId: string;
  featured: boolean;
};

const emptyForm: FormState = {
  code: "",
  title: "",
  description: "",
  type: "CASA",
  purpose: "SALE",
  status: "AVAILABLE",
  price: "",
  condoFee: "",
  iptu: "",
  bedrooms: "",
  bathrooms: "",
  suites: "",
  garage: "",
  area: "",
  cep: "",
  address: "",
  number: "",
  neighborhood: "",
  city: "",
  state: "",
  ownerId: "",
  featured: false,
};

const statusStyle: Record<string, string> = {
  AVAILABLE: "bg-emerald-500/15 text-emerald-300",
  RESERVED: "bg-amber-500/15 text-amber-300",
  SOLD: "bg-slate-500/20 text-slate-300",
  RENTED: "bg-slate-500/20 text-slate-300",
};

export default function ImoveisPage() {
  return (
    <Suspense fallback={<div className="text-slate-400">Carregando...</div>}>
      <ImoveisInner />
    </Suspense>
  );
}

function ImoveisInner() {
  const searchParams = useSearchParams();
  const [properties, setProperties] = useState<Property[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [purpose, setPurpose] = useState(searchParams.get("purpose") || "");
  const [status, setStatus] = useState(searchParams.get("status") || "");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Property | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Property | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (type) params.set("type", type);
    if (purpose) params.set("purpose", purpose);
    if (status) params.set("status", status);
    const res = await fetch(`/api/properties?${params.toString()}`);
    const data = await res.json();
    setProperties(data.properties || []);
    setLoading(false);
  }, [q, type, purpose, status]);

  useEffect(() => {
    fetch("/api/owners")
      .then((r) => r.json())
      .then((d) => setOwners(d.owners || []));
  }, []);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  }

  function openEdit(p: Property) {
    setEditing(p);
    setForm({
      code: p.code,
      title: p.title,
      description: p.description || "",
      type: p.type,
      purpose: p.purpose,
      status: p.status,
      price: String(p.price),
      condoFee: p.condoFee != null ? String(p.condoFee) : "",
      iptu: p.iptu != null ? String(p.iptu) : "",
      bedrooms: String(p.bedrooms),
      bathrooms: String(p.bathrooms),
      suites: String(p.suites),
      garage: String(p.garage),
      area: String(p.area),
      cep: p.cep || "",
      address: p.address || "",
      number: p.number || "",
      neighborhood: p.neighborhood || "",
      city: p.city || "",
      state: p.state || "",
      ownerId: p.ownerId || "",
      featured: p.featured,
    });
    setError("");
    setModalOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const url = editing ? `/api/properties/${editing.id}` : "/api/properties";
      const res = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erro ao salvar.");
        return;
      }
      setModalOpen(false);
      load();
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await fetch(`/api/properties/${deleteTarget.id}`, { method: "DELETE" });
      setDeleteTarget(null);
      load();
    } finally {
      setDeleting(false);
    }
  }

  const set = (patch: Partial<FormState>) => setForm((f) => ({ ...f, ...patch }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Imóveis</h1>
          <p className="text-sm text-slate-400">{properties.length} imóveis listados</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Novo imóvel
        </button>
      </div>

      {/* Filtros */}
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            className="input pl-9"
            placeholder="Buscar por título, código, bairro ou cidade..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select className="input w-auto" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">Todos os tipos</option>
          {Object.entries(PROPERTY_TYPE_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        <select className="input w-auto" value={purpose} onChange={(e) => setPurpose(e.target.value)}>
          <option value="">Venda e aluguel</option>
          {Object.entries(PURPOSE_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Todos os status</option>
          {Object.entries(PROPERTY_STATUS_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </div>

      {/* Lista */}
      {loading ? (
        <div className="card p-8 text-center text-slate-400">Carregando...</div>
      ) : properties.length === 0 ? (
        <div className="card p-12 text-center">
          <Home className="mx-auto mb-3 h-10 w-10 text-slate-600" />
          <p className="text-slate-400">Nenhum imóvel encontrado.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {properties.map((p) => (
            <div key={p.id} className="card flex flex-col p-5">
              <div className="mb-2 flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-brand-500/15 px-2 py-0.5 text-xs font-semibold text-brand-300">
                    {PURPOSE_LABELS[p.purpose]}
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusStyle[p.status]}`}>
                    {PROPERTY_STATUS_LABELS[p.status]}
                  </span>
                  {p.featured && (
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  )}
                </div>
                <span className="flex-shrink-0 text-xs text-slate-500">{p.code}</span>
              </div>

              <p className="font-semibold text-slate-100">{p.title}</p>
              <p className="mt-0.5 text-xs text-slate-500">
                {PROPERTY_TYPE_LABELS[p.type]}
              </p>

              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                {[p.neighborhood, p.city, p.state].filter(Boolean).join(", ") || "Sem endereço"}
              </p>

              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                {p.bedrooms > 0 && (
                  <span className="flex items-center gap-1"><BedDouble className="h-3.5 w-3.5" />{p.bedrooms} quarto(s)</span>
                )}
                {p.bathrooms > 0 && (
                  <span className="flex items-center gap-1"><Bath className="h-3.5 w-3.5" />{p.bathrooms} banh.</span>
                )}
                {p.garage > 0 && (
                  <span className="flex items-center gap-1"><Car className="h-3.5 w-3.5" />{p.garage} vaga(s)</span>
                )}
                {p.area > 0 && (
                  <span className="flex items-center gap-1"><Ruler className="h-3.5 w-3.5" />{p.area} m²</span>
                )}
              </div>

              <div className="mt-3 flex items-end justify-between border-t border-slate-800 pt-3">
                <div>
                  <p className="text-lg font-bold text-emerald-300">
                    {formatCurrency(p.price)}
                    {p.purpose === "RENT" && (
                      <span className="text-xs font-normal text-slate-500">/mês</span>
                    )}
                  </p>
                  {p.owner && (
                    <p className="text-xs text-slate-500">Prop.: {p.owner.name}</p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    title="Editar"
                    onClick={() => openEdit(p)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    title="Excluir"
                    onClick={() => setDeleteTarget(p)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-950/40 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal criar/editar */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Editar imóvel" : "Novo imóvel"}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="label">Código *</label>
              <input className="input" value={form.code} onChange={(e) => set({ code: e.target.value })} placeholder="IM-001" required />
            </div>
            <div className="sm:col-span-1 lg:col-span-2">
              <label className="label">Título *</label>
              <input className="input" value={form.title} onChange={(e) => set({ title: e.target.value })} required />
            </div>

            <div>
              <label className="label">Tipo</label>
              <select className="input" value={form.type} onChange={(e) => set({ type: e.target.value })}>
                {Object.entries(PROPERTY_TYPE_LABELS).map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Finalidade</label>
              <select className="input" value={form.purpose} onChange={(e) => set({ purpose: e.target.value })}>
                {Object.entries(PURPOSE_LABELS).map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={(e) => set({ status: e.target.value })}>
                {Object.entries(PROPERTY_STATUS_LABELS).map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">
                {form.purpose === "RENT" ? "Valor do aluguel (R$)" : "Preço (R$)"}
              </label>
              <input type="number" step="0.01" min="0" className="input" value={form.price} onChange={(e) => set({ price: e.target.value })} />
            </div>
            <div>
              <label className="label">Condomínio (R$)</label>
              <input type="number" step="0.01" min="0" className="input" value={form.condoFee} onChange={(e) => set({ condoFee: e.target.value })} />
            </div>
            <div>
              <label className="label">IPTU (R$)</label>
              <input type="number" step="0.01" min="0" className="input" value={form.iptu} onChange={(e) => set({ iptu: e.target.value })} />
            </div>

            <div>
              <label className="label">Quartos</label>
              <input type="number" min="0" className="input" value={form.bedrooms} onChange={(e) => set({ bedrooms: e.target.value })} />
            </div>
            <div>
              <label className="label">Suítes</label>
              <input type="number" min="0" className="input" value={form.suites} onChange={(e) => set({ suites: e.target.value })} />
            </div>
            <div>
              <label className="label">Banheiros</label>
              <input type="number" min="0" className="input" value={form.bathrooms} onChange={(e) => set({ bathrooms: e.target.value })} />
            </div>
            <div>
              <label className="label">Vagas garagem</label>
              <input type="number" min="0" className="input" value={form.garage} onChange={(e) => set({ garage: e.target.value })} />
            </div>
            <div>
              <label className="label">Área (m²)</label>
              <input type="number" step="0.01" min="0" className="input" value={form.area} onChange={(e) => set({ area: e.target.value })} />
            </div>
            <div>
              <label className="label">Proprietário</label>
              <select className="input" value={form.ownerId} onChange={(e) => set({ ownerId: e.target.value })}>
                <option value="">Sem proprietário</option>
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>{o.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">CEP</label>
              <input className="input" value={form.cep} onChange={(e) => set({ cep: e.target.value })} />
            </div>
            <div className="lg:col-span-2">
              <label className="label">Endereço</label>
              <input className="input" value={form.address} onChange={(e) => set({ address: e.target.value })} />
            </div>
            <div>
              <label className="label">Número</label>
              <input className="input" value={form.number} onChange={(e) => set({ number: e.target.value })} />
            </div>
            <div>
              <label className="label">Bairro</label>
              <input className="input" value={form.neighborhood} onChange={(e) => set({ neighborhood: e.target.value })} />
            </div>
            <div>
              <label className="label">Cidade</label>
              <input className="input" value={form.city} onChange={(e) => set({ city: e.target.value })} />
            </div>
            <div>
              <label className="label">UF</label>
              <input className="input" maxLength={2} value={form.state} onChange={(e) => set({ state: e.target.value.toUpperCase() })} placeholder="PA" />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="label">Descrição</label>
              <textarea className="input" rows={3} value={form.description} onChange={(e) => set({ description: e.target.value })} />
            </div>

            <label className="flex cursor-pointer items-center gap-2 sm:col-span-2 lg:col-span-3">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => set({ featured: e.target.checked })}
                className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-brand-500 focus:ring-brand-500/40"
              />
              <span className="text-sm text-slate-300">Marcar como destaque</span>
            </label>
          </div>

          {error && (
            <div className="rounded-lg border border-red-900/60 bg-red-950/40 px-3 py-2 text-sm text-red-300">{error}</div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-ghost" onClick={() => setModalOpen(false)}>Cancelar</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Salvando..." : editing ? "Salvar" : "Criar imóvel"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        message={`Excluir o imóvel "${deleteTarget?.title}"? As visitas vinculadas também serão removidas.`}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
