"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  CalendarClock,
  CheckCircle2,
  XCircle,
  MapPin,
  User,
} from "lucide-react";
import Modal from "@/components/Modal";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Client, Property, Visit } from "@/lib/types";
import { formatDateTime, VISIT_STATUS_LABELS } from "@/lib/format";

type FormState = {
  propertyId: string;
  clientId: string;
  scheduledAt: string;
  status: string;
  notes: string;
};

const emptyForm: FormState = {
  propertyId: "",
  clientId: "",
  scheduledAt: "",
  status: "SCHEDULED",
  notes: "",
};

const statusStyle: Record<string, string> = {
  SCHEDULED: "bg-brand-500/15 text-brand-300",
  DONE: "bg-emerald-500/15 text-emerald-300",
  CANCELED: "bg-red-500/15 text-red-300",
};

// ISO -> valor para <input type="datetime-local"> (horário local)
function toInputValue(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function VisitasPage() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Visit | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Visit | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    const res = await fetch(`/api/visits?${params.toString()}`);
    const data = await res.json();
    setVisits(data.visits || []);
    setLoading(false);
  }, [status]);

  useEffect(() => {
    Promise.all([
      fetch("/api/properties").then((r) => r.json()),
      fetch("/api/clients").then((r) => r.json()),
    ]).then(([p, c]) => {
      setProperties(p.properties || []);
      setClients(c.clients || []);
    });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  }

  function openEdit(v: Visit) {
    setEditing(v);
    setForm({
      propertyId: v.propertyId,
      clientId: v.clientId,
      scheduledAt: toInputValue(v.scheduledAt),
      status: v.status,
      notes: v.notes || "",
    });
    setError("");
    setModalOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const url = editing ? `/api/visits/${editing.id}` : "/api/visits";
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

  async function changeStatus(v: Visit, newStatus: string) {
    await fetch(`/api/visits/${v.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    load();
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await fetch(`/api/visits/${deleteTarget.id}`, { method: "DELETE" });
      setDeleteTarget(null);
      load();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Visitas</h1>
          <p className="text-sm text-slate-400">{visits.length} visitas</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Agendar visita
        </button>
      </div>

      <div className="card flex flex-wrap items-center gap-3 p-4">
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Todos os status</option>
          {Object.entries(VISIT_STATUS_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-slate-400">Carregando...</div>
      ) : visits.length === 0 ? (
        <div className="card p-12 text-center">
          <CalendarClock className="mx-auto mb-3 h-10 w-10 text-slate-600" />
          <p className="text-slate-400">Nenhuma visita encontrada.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {visits.map((v) => (
            <div key={v.id} className="card flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-12 w-12 flex-shrink-0 flex-col items-center justify-center rounded-xl bg-brand-500/10 text-brand-300">
                  <CalendarClock className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-100">
                    {v.property?.title}{" "}
                    <span className="text-xs font-normal text-slate-500">({v.property?.code})</span>
                  </p>
                  <p className="flex items-center gap-1 truncate text-xs text-slate-500">
                    <User className="h-3.5 w-3.5" />
                    {v.client?.name}
                    {v.client?.phone ? ` · ${v.client.phone}` : ""}
                  </p>
                  <p className="flex items-center gap-1 truncate text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {[v.property?.neighborhood, v.property?.city].filter(Boolean).join(", ") || "—"}
                  </p>
                  {v.notes && <p className="mt-0.5 truncate text-xs text-slate-400">“{v.notes}”</p>}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-slate-200">{formatDateTime(v.scheduledAt)}</p>
                  <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle[v.status]}`}>
                    {VISIT_STATUS_LABELS[v.status]}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {v.status === "SCHEDULED" && (
                    <>
                      <button
                        title="Marcar como realizada"
                        onClick={() => changeStatus(v, "DONE")}
                        className="rounded-lg p-1.5 text-emerald-400 transition hover:bg-emerald-950/40"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                      <button
                        title="Cancelar visita"
                        onClick={() => changeStatus(v, "CANCELED")}
                        className="rounded-lg p-1.5 text-amber-400 transition hover:bg-amber-950/40"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  <button
                    title="Editar"
                    onClick={() => openEdit(v)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    title="Excluir"
                    onClick={() => setDeleteTarget(v)}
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Editar visita" : "Agendar visita"}
        maxWidth="max-w-lg"
      >
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="label">Imóvel *</label>
            <select className="input" value={form.propertyId} onChange={(e) => setForm({ ...form, propertyId: e.target.value })} required>
              <option value="">Selecione o imóvel</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Cliente *</label>
            <select className="input" value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} required>
              <option value="">Selecione o cliente</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Data e hora *</label>
              <input
                type="datetime-local"
                className="input"
                value={form.scheduledAt}
                onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {Object.entries(VISIT_STATUS_LABELS).map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Observações</label>
            <textarea className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>

          {error && (
            <div className="rounded-lg border border-red-900/60 bg-red-950/40 px-3 py-2 text-sm text-red-300">{error}</div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-ghost" onClick={() => setModalOpen(false)}>Cancelar</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Salvando..." : editing ? "Salvar" : "Agendar"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        message={`Excluir esta visita de "${deleteTarget?.client?.name}"?`}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
