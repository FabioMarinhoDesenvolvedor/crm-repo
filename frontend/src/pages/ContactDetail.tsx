import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowLeft, Phone, Mail, MapPin, DollarSign, Tag, Calendar,
  TrendingUp, CheckSquare, FileText, Plus, Trash2, Edit3,
  MessageSquare, Eye, Clock, PhoneCall,
} from "lucide-react";
import api from "@/lib/api";
import type { Contact } from "@/types";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ContactStatusBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, TextArea } from "@/components/ui/Input";
import { useForm } from "react-hook-form";
import {
  formatCurrency, formatDate, formatDateTime, formatRelative,
  SOURCE_LABELS, ACTIVITY_TYPE_LABELS,
} from "@/lib/utils";

const ACTIVITY_ICONS: Record<string, React.ReactNode> = {
  call: <PhoneCall size={14} />,
  email: <Mail size={14} />,
  whatsapp: <MessageSquare size={14} />,
  meeting: <Calendar size={14} />,
  visit: <Eye size={14} />,
  note: <Edit3 size={14} />,
};

export default function ContactDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activityModal, setActivityModal] = useState(false);
  const [tab, setTab] = useState<"overview" | "activities" | "deals" | "tasks">("overview");

  const { data: contact, isLoading } = useQuery<Contact>({
    queryKey: ["contact", id],
    queryFn: () => api.get(`/contacts/${id}`).then((r) => r.data),
  });

  const { register, handleSubmit, reset } = useForm({
    defaultValues: { type: "call", title: "", description: "" },
  });

  const activityMutation = useMutation({
    mutationFn: (data: any) => api.post("/activities", { ...data, contactId: id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contact", id] });
      setActivityModal(false);
      reset();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/contacts/${id}`),
    onSuccess: () => navigate("/contacts"),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-ct-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!contact) return null;

  const tabs = [
    { key: "overview", label: "Visão Geral" },
    { key: "activities", label: `Atividades (${contact.activities?.length || 0})` },
    { key: "deals", label: `Negócios (${contact.deals?.length || 0})` },
    { key: "tasks", label: `Tarefas (${contact.tasks?.length || 0})` },
  ] as const;

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-5">
      {/* Back */}
      <button
        onClick={() => navigate("/contacts")}
        className="flex items-center gap-2 text-ct-text-muted hover:text-ct-text transition-colors text-sm"
      >
        <ArrowLeft size={16} /> Voltar
      </button>

      {/* Header card */}
      <motion.div
        className="ct-card p-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-start gap-4">
          <Avatar firstName={contact.firstName} lastName={contact.lastName} size="xl" />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <h1 className="font-display font-700 text-2xl text-ct-text">
                  {contact.firstName} {contact.lastName}
                </h1>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <ContactStatusBadge status={contact.status} />
                  {contact.source && (
                    <span className="text-xs text-ct-text-muted">{SOURCE_LABELS[contact.source] || contact.source}</span>
                  )}
                  <span className="text-xs text-ct-text-dim">Desde {formatDate(contact.createdAt)}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => setActivityModal(true)}>
                  <Plus size={14} /> Atividade
                </Button>
                <Button
                  variant="danger"
                  size="icon"
                  onClick={() => {
                    if (confirm("Excluir este contato?")) deleteMutation.mutate();
                  }}
                >
                  <Trash2 size={15} />
                </Button>
              </div>
            </div>

            {/* Contact info */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
              {contact.phone && (
                <a href={`tel:${contact.phone}`} className="flex items-center gap-2 text-sm text-ct-text-muted hover:text-ct-gold transition-colors">
                  <Phone size={14} className="flex-shrink-0" />
                  <span className="truncate">{contact.phone}</span>
                </a>
              )}
              {contact.email && (
                <a href={`mailto:${contact.email}`} className="flex items-center gap-2 text-sm text-ct-text-muted hover:text-ct-gold transition-colors">
                  <Mail size={14} className="flex-shrink-0" />
                  <span className="truncate">{contact.email}</span>
                </a>
              )}
              {contact.city && (
                <span className="flex items-center gap-2 text-sm text-ct-text-muted">
                  <MapPin size={14} className="flex-shrink-0" />
                  {contact.city}, {contact.state}
                </span>
              )}
              {contact.budget && (
                <span className="flex items-center gap-2 text-sm text-ct-gold font-mono font-500">
                  <DollarSign size={14} className="flex-shrink-0" />
                  {formatCurrency(contact.budget)}
                </span>
              )}
              {contact.occupation && (
                <span className="text-sm text-ct-text-muted truncate">{contact.occupation}</span>
              )}
            </div>

            {/* Tags */}
            {contact.tags?.length > 0 && (
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                <Tag size={12} className="text-ct-text-dim" />
                {contact.tags.map((tag) => (
                  <span key={tag} className="text-xs bg-ct-elevated border border-ct-border rounded-full px-2.5 py-0.5 text-ct-text-muted">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-ct-border overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px
              ${tab === t.key
                ? "text-ct-gold border-ct-gold"
                : "text-ct-text-muted border-transparent hover:text-ct-text"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "overview" && (
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="ct-card p-5 space-y-3">
            <p className="font-display font-600 text-ct-text">Dados Pessoais</p>
            {[
              { label: "Interesse", value: contact.propertyInterest === "buy" ? "Compra" : contact.propertyInterest === "rent" ? "Aluguel" : contact.propertyInterest },
              { label: "Renda", value: contact.income ? formatCurrency(contact.income) : null },
              { label: "Aniversário", value: contact.birthday ? formatDate(contact.birthday) : null },
              { label: "CPF", value: contact.cpf },
            ].filter(i => i.value).map(({ label, value }) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-ct-text-muted">{label}</span>
                <span className="text-ct-text font-medium">{value}</span>
              </div>
            ))}
          </div>
          {contact.notes && (
            <div className="ct-card p-5">
              <p className="font-display font-600 text-ct-text mb-2">Observações</p>
              <p className="text-sm text-ct-text-muted leading-relaxed">{contact.notes}</p>
            </div>
          )}
        </div>
      )}

      {tab === "activities" && (
        <div className="space-y-2">
          {!contact.activities?.length ? (
            <div className="text-center py-12 text-ct-text-muted text-sm">Nenhuma atividade registrada</div>
          ) : (
            contact.activities.map((act) => (
              <div key={act.id} className="ct-card p-4 flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-ct-elevated border border-ct-border flex items-center justify-center flex-shrink-0 text-ct-text-muted">
                  {ACTIVITY_ICONS[act.type] || <Clock size={14} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-ct-text">{act.title}</p>
                    <span className="text-xs text-ct-text-dim whitespace-nowrap">{formatRelative(act.createdAt)}</span>
                  </div>
                  {act.description && <p className="text-xs text-ct-text-muted mt-1">{act.description}</p>}
                  {act.outcome && (
                    <p className="text-xs text-ct-green mt-1">Resultado: {act.outcome}</p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "deals" && (
        <div className="space-y-3">
          {!contact.deals?.length ? (
            <div className="text-center py-12 text-ct-text-muted text-sm">Nenhum negócio associado</div>
          ) : (
            contact.deals.map((deal) => (
              <div key={deal.id} className="ct-card p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-ct-text">{deal.title}</p>
                    <p className="text-xs text-ct-text-muted mt-1">{deal.stage}</p>
                  </div>
                  <p className="font-mono font-600 text-ct-gold text-lg">{formatCurrency(deal.value)}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "tasks" && (
        <div className="space-y-2">
          {!contact.tasks?.length ? (
            <div className="text-center py-12 text-ct-text-muted text-sm">Nenhuma tarefa associada</div>
          ) : (
            contact.tasks.map((task) => (
              <div key={task.id} className="ct-card p-4 flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  task.priority === "urgent" ? "bg-ct-red" :
                  task.priority === "high" ? "bg-ct-amber" :
                  task.priority === "medium" ? "bg-ct-blue" : "bg-ct-text-muted"
                }`} />
                <div className="flex-1">
                  <p className="text-sm text-ct-text">{task.title}</p>
                  {task.dueDate && (
                    <p className="text-xs text-ct-text-muted">{formatDate(task.dueDate)}</p>
                  )}
                </div>
                <span className={`text-xs font-medium ${task.status === "completed" ? "text-ct-green" : "text-ct-text-muted"}`}>
                  {task.status === "pending" ? "Pendente" : task.status === "completed" ? "Concluída" : task.status}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Activity Modal */}
      <Modal open={activityModal} onClose={() => { setActivityModal(false); reset(); }} title="Registrar Atividade">
        <form onSubmit={handleSubmit((d) => activityMutation.mutate(d))} className="space-y-4">
          <Select
            label="Tipo"
            options={[
              { value: "call", label: "Ligação" },
              { value: "email", label: "E-mail" },
              { value: "whatsapp", label: "WhatsApp" },
              { value: "meeting", label: "Reunião" },
              { value: "visit", label: "Visita" },
              { value: "note", label: "Nota" },
            ]}
            {...register("type")}
          />
          <Input label="Título" placeholder="Resumo da atividade" {...register("title")} />
          <TextArea label="Descrição" placeholder="Detalhes..." {...register("description")} />
          <div className="flex gap-3">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => { setActivityModal(false); reset(); }}>
              Cancelar
            </Button>
            <Button type="submit" className="flex-1" loading={activityMutation.isPending}>
              Salvar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
