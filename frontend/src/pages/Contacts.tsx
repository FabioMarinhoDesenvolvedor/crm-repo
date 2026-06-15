import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Filter, Phone, Mail, Tag } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import api from "@/lib/api";
import type { Contact, PaginatedResponse } from "@/types";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Input, Select, TextArea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { ContactStatusBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { formatCurrency, formatDate, SOURCE_LABELS } from "@/lib/utils";

const schema = z.object({
  type: z.enum(["lead", "client", "partner"]),
  firstName: z.string().min(1, "Obrigatório"),
  lastName: z.string().min(1, "Obrigatório"),
  email: z.string().email("E-mail inválido").optional().or(z.literal("")),
  phone: z.string().optional(),
  source: z.string().optional(),
  status: z.string(),
  budget: z.string().optional(),
  propertyInterest: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function Contacts() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery<PaginatedResponse<Contact>>({
    queryKey: ["contacts", search, statusFilter, page],
    queryFn: () => api.get("/contacts", {
      params: { search, status: statusFilter, page, limit: 20 }
    }).then((r) => r.data),
    staleTime: 30000,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: "lead", status: "new" },
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) => api.post("/contacts", {
      ...data,
      email: data.email || null,
      budget: data.budget ? parseFloat(data.budget) : null,
      tags: [],
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setShowModal(false);
      reset();
    },
  });

  const onSubmit = (data: FormData) => createMutation.mutate(data);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-700 text-2xl text-ct-text">Contatos</h1>
          <p className="text-sm text-ct-text-muted">{data?.meta.total || 0} registros</p>
        </div>
        <Button onClick={() => setShowModal(true)} size="md">
          <Plus size={16} /> Novo Contato
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <Input
            placeholder="Buscar por nome, email, telefone..."
            icon={<Search size={16} />}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="ct-input w-40 bg-ct-elevated appearance-none cursor-pointer"
        >
          <option value="">Todos os status</option>
          <option value="new">Novo</option>
          <option value="contacted">Contatado</option>
          <option value="qualified">Qualificado</option>
          <option value="negotiating">Negociando</option>
          <option value="converted">Convertido</option>
          <option value="lost">Perdido</option>
        </select>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : !data?.data.length ? (
        <EmptyState
          icon={<Search size={24} />}
          title="Nenhum contato encontrado"
          description="Adicione seu primeiro contato ou ajuste os filtros"
          action={<Button onClick={() => setShowModal(true)}><Plus size={16} /> Novo Contato</Button>}
        />
      ) : (
        <div className="space-y-2">
          {data.data.map((contact, i) => (
            <motion.div
              key={contact.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="ct-card p-4 flex items-center gap-4 cursor-pointer hover:border-ct-gold/30 transition-colors group"
              onClick={() => navigate(`/contacts/${contact.id}`)}
            >
              <Avatar firstName={contact.firstName} lastName={contact.lastName} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-ct-text">
                    {contact.firstName} {contact.lastName}
                  </span>
                  <ContactStatusBadge status={contact.status} />
                  {contact.type === "client" && (
                    <span className="text-[10px] text-ct-gold bg-ct-gold/10 px-1.5 py-0.5 rounded">CLIENTE</span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                  {contact.phone && (
                    <span className="flex items-center gap-1 text-xs text-ct-text-muted">
                      <Phone size={11} /> {contact.phone}
                    </span>
                  )}
                  {contact.email && (
                    <span className="flex items-center gap-1 text-xs text-ct-text-muted truncate">
                      <Mail size={11} /> {contact.email}
                    </span>
                  )}
                  {contact.city && (
                    <span className="text-xs text-ct-text-muted">{contact.city}, {contact.state}</span>
                  )}
                </div>
              </div>
              <div className="hidden sm:flex flex-col items-end gap-1 flex-shrink-0">
                {contact.budget && (
                  <span className="text-sm font-mono font-500 text-ct-gold">
                    {formatCurrency(contact.budget)}
                  </span>
                )}
                {contact.source && (
                  <span className="text-xs text-ct-text-muted">{SOURCE_LABELS[contact.source] || contact.source}</span>
                )}
                <span className="text-xs text-ct-text-dim">{formatDate(contact.createdAt)}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data && data.meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
            Anterior
          </Button>
          <span className="text-sm text-ct-text-muted">
            {page} / {data.meta.totalPages}
          </span>
          <Button variant="secondary" size="sm" disabled={page >= data.meta.totalPages} onClick={() => setPage(p => p + 1)}>
            Próximo
          </Button>
        </div>
      )}

      {/* Create Modal */}
      <Modal open={showModal} onClose={() => { setShowModal(false); reset(); }} title="Novo Contato" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Tipo"
              options={[
                { value: "lead", label: "Lead" },
                { value: "client", label: "Cliente" },
                { value: "partner", label: "Parceiro" },
              ]}
              {...register("type")}
            />
            <Select
              label="Status"
              options={[
                { value: "new", label: "Novo" },
                { value: "contacted", label: "Contatado" },
                { value: "qualified", label: "Qualificado" },
                { value: "negotiating", label: "Negociando" },
                { value: "converted", label: "Convertido" },
                { value: "lost", label: "Perdido" },
              ]}
              {...register("status")}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Nome" placeholder="João" error={errors.firstName?.message} {...register("firstName")} />
            <Input label="Sobrenome" placeholder="Silva" error={errors.lastName?.message} {...register("lastName")} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="E-mail" type="email" placeholder="joao@email.com" error={errors.email?.message} {...register("email")} />
            <Input label="Telefone" placeholder="+55 11 99999-0000" {...register("phone")} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Origem"
              options={[
                { value: "", label: "Selecione..." },
                { value: "website", label: "Site" },
                { value: "referral", label: "Indicação" },
                { value: "portal", label: "Portal" },
                { value: "social", label: "Redes Sociais" },
                { value: "cold_call", label: "Cold Call" },
                { value: "other", label: "Outro" },
              ]}
              {...register("source")}
            />
            <Select
              label="Interesse"
              options={[
                { value: "", label: "Selecione..." },
                { value: "buy", label: "Compra" },
                { value: "rent", label: "Aluguel" },
                { value: "both", label: "Compra e Aluguel" },
              ]}
              {...register("propertyInterest")}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Orçamento (R$)" type="number" placeholder="500000" {...register("budget")} />
            <div className="grid grid-cols-2 gap-2">
              <Input label="Cidade" placeholder="São Paulo" {...register("city")} />
              <Input label="Estado" placeholder="SP" {...register("state")} />
            </div>
          </div>
          <TextArea label="Observações" placeholder="Notas sobre o contato..." rows={3} {...register("notes")} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => { setShowModal(false); reset(); }}>
              Cancelar
            </Button>
            <Button type="submit" className="flex-1" loading={createMutation.isPending}>
              Criar Contato
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
