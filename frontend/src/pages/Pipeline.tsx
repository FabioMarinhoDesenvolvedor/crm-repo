import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Plus, TrendingUp, DollarSign, Percent } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import api from "@/lib/api";
import type { Deal, PaginatedResponse, Contact, Property } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input, Select, TextArea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { DealStageBadge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { formatCurrency, DEAL_STAGE_LABELS } from "@/lib/utils";

const STAGES = [
  { key: "prospecting", label: "Prospecção", color: "border-t-ct-text-muted" },
  { key: "qualification", label: "Qualificação", color: "border-t-ct-blue" },
  { key: "proposal", label: "Proposta", color: "border-t-ct-gold" },
  { key: "negotiation", label: "Negociação", color: "border-t-ct-amber" },
  { key: "closing", label: "Fechamento", color: "border-t-[#E5C97A]" },
  { key: "won", label: "Ganho", color: "border-t-ct-green" },
  { key: "lost", label: "Perdido", color: "border-t-ct-red" },
];

const schema = z.object({
  title: z.string().min(1, "Obrigatório"),
  stage: z.string(),
  value: z.string().min(1, "Obrigatório"),
  commission: z.string().optional(),
  probability: z.string().default("50"),
  contactId: z.string().uuid("Selecione um contato"),
  propertyId: z.string().optional(),
  notes: z.string().optional(),
  expectedCloseDate: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function Pipeline() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);

  const { data, isLoading } = useQuery<PaginatedResponse<Deal>>({
    queryKey: ["deals"],
    queryFn: () => api.get("/deals", { params: { limit: 100 } }).then((r) => r.data),
    staleTime: 30000,
  });

  const { data: contacts } = useQuery<PaginatedResponse<Contact>>({
    queryKey: ["contacts-list"],
    queryFn: () => api.get("/contacts", { params: { limit: 100 } }).then((r) => r.data),
  });

  const { data: properties } = useQuery<PaginatedResponse<Property>>({
    queryKey: ["properties-list"],
    queryFn: () => api.get("/properties", { params: { limit: 100 } }).then((r) => r.data),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { stage: "prospecting", probability: "50" },
  });

  const createMutation = useMutation({
    mutationFn: (d: FormData) => api.post("/deals", {
      ...d,
      value: parseFloat(d.value),
      commission: d.commission ? parseFloat(d.commission) : null,
      probability: parseInt(d.probability),
      propertyId: d.propertyId || null,
      expectedCloseDate: d.expectedCloseDate || null,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deals"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setShowModal(false);
      reset();
    },
  });

  const updateStageMutation = useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: string }) => api.put(`/deals/${id}`, { stage }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["deals"] }),
  });

  const deals = data?.data || [];
  const byStage = STAGES.reduce((acc, s) => {
    acc[s.key] = deals.filter((d) => d.stage === s.key);
    return acc;
  }, {} as Record<string, Deal[]>);

  const totalValue = deals.filter(d => !["won", "lost"].includes(d.stage))
    .reduce((s, d) => s + d.value, 0);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-full">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-700 text-2xl text-ct-text">Pipeline</h1>
          <p className="text-sm text-ct-text-muted">
            {deals.filter(d => !["won", "lost"].includes(d.stage)).length} negócios ativos •{" "}
            <span className="text-ct-gold font-mono">{formatCurrency(totalValue)}</span>
          </p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus size={16} /> Novo Negócio
        </Button>
      </div>

      {/* Kanban */}
      <div className="overflow-x-auto -mx-4 sm:-mx-6 px-4 sm:px-6 pb-4">
        <div className="flex gap-3 min-w-max">
          {STAGES.map((stage) => {
            const stageDeals = byStage[stage.key] || [];
            const stageValue = stageDeals.reduce((s, d) => s + d.value, 0);

            return (
              <div key={stage.key} className={`w-72 flex-shrink-0`}>
                {/* Column header */}
                <div className={`ct-card p-3 mb-2 border-t-2 ${stage.color}`}>
                  <div className="flex items-center justify-between">
                    <p className="font-display font-600 text-sm text-ct-text">{stage.label}</p>
                    <span className="text-xs bg-ct-elevated border border-ct-border rounded-full px-2 py-0.5 text-ct-text-muted">
                      {stageDeals.length}
                    </span>
                  </div>
                  {stageValue > 0 && (
                    <p className="text-xs text-ct-text-muted mt-1 font-mono">{formatCurrency(stageValue)}</p>
                  )}
                </div>

                {/* Cards */}
                <div className="space-y-2">
                  {stageDeals.map((deal, i) => (
                    <motion.div
                      key={deal.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="ct-card p-4 cursor-pointer hover:border-ct-gold/30 transition-colors gradient-border"
                      onClick={() => setSelectedDeal(deal)}
                    >
                      <p className="font-medium text-sm text-ct-text mb-2 line-clamp-2">{deal.title}</p>
                      <p className="font-display font-700 text-ct-gold text-lg mb-3">
                        {formatCurrency(deal.value)}
                      </p>
                      {deal.contact && (
                        <div className="flex items-center gap-2">
                          <Avatar firstName={deal.contact.firstName} lastName={deal.contact.lastName} size="sm" />
                          <span className="text-xs text-ct-text-muted truncate">
                            {deal.contact.firstName} {deal.contact.lastName}
                          </span>
                        </div>
                      )}
                      {deal.probability !== 50 && (
                        <div className="mt-3">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-ct-text-dim">Probabilidade</span>
                            <span className="text-xs text-ct-text-muted">{deal.probability}%</span>
                          </div>
                          <div className="h-1 bg-ct-border rounded-full overflow-hidden">
                            <div
                              className="h-full bg-ct-gold rounded-full transition-all"
                              style={{ width: `${deal.probability}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </motion.div>
                  ))}

                  {stageDeals.length === 0 && (
                    <div className="h-20 rounded-xl border border-dashed border-ct-border flex items-center justify-center">
                      <p className="text-xs text-ct-text-dim">Vazio</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Deal detail modal */}
      <Modal
        open={!!selectedDeal}
        onClose={() => setSelectedDeal(null)}
        title={selectedDeal?.title || "Negócio"}
      >
        {selectedDeal && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="ct-card p-3">
                <p className="ct-label mb-1">Valor</p>
                <p className="font-display font-700 text-ct-gold text-xl">{formatCurrency(selectedDeal.value)}</p>
              </div>
              <div className="ct-card p-3">
                <p className="ct-label mb-1">Probabilidade</p>
                <p className="font-display font-700 text-ct-text text-xl">{selectedDeal.probability}%</p>
              </div>
            </div>
            {selectedDeal.contact && (
              <div className="flex items-center gap-3 p-3 bg-ct-elevated rounded-xl">
                <Avatar firstName={selectedDeal.contact.firstName} lastName={selectedDeal.contact.lastName} />
                <div>
                  <p className="text-sm font-medium text-ct-text">
                    {selectedDeal.contact.firstName} {selectedDeal.contact.lastName}
                  </p>
                  {selectedDeal.contact.phone && (
                    <p className="text-xs text-ct-text-muted">{selectedDeal.contact.phone}</p>
                  )}
                </div>
              </div>
            )}
            <div>
              <p className="ct-label mb-2">Mover para estágio</p>
              <div className="grid grid-cols-2 gap-2">
                {STAGES.map((s) => (
                  <button
                    key={s.key}
                    onClick={() => {
                      updateStageMutation.mutate({ id: selectedDeal.id, stage: s.key });
                      setSelectedDeal({ ...selectedDeal, stage: s.key as Deal["stage"] });
                    }}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors
                      ${selectedDeal.stage === s.key
                        ? "bg-ct-gold/20 text-ct-gold border border-ct-gold/30"
                        : "bg-ct-elevated text-ct-text-muted hover:text-ct-text border border-ct-border"
                      }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            {selectedDeal.notes && (
              <div>
                <p className="ct-label mb-1">Notas</p>
                <p className="text-sm text-ct-text-muted">{selectedDeal.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Create Modal */}
      <Modal open={showModal} onClose={() => { setShowModal(false); reset(); }} title="Novo Negócio" size="lg">
        <form onSubmit={handleSubmit((d) => createMutation.mutate(d))} className="space-y-4">
          <Input label="Título" placeholder="Venda Apto Itaim - Cliente X" error={errors.title?.message} {...register("title")} />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Estágio" options={STAGES.map(s => ({ value: s.key, label: s.label }))} {...register("stage")} />
            <Input label="Probabilidade (%)" type="number" min="0" max="100" {...register("probability")} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Valor (R$)" type="number" error={errors.value?.message} {...register("value")} />
            <Input label="Comissão (R$)" type="number" {...register("commission")} />
          </div>
          <Select
            label="Contato"
            options={[
              { value: "", label: "Selecione um contato..." },
              ...(contacts?.data || []).map(c => ({
                value: c.id,
                label: `${c.firstName} ${c.lastName}`,
              })),
            ]}
            error={errors.contactId?.message}
            {...register("contactId")}
          />
          <Select
            label="Imóvel (opcional)"
            options={[
              { value: "", label: "Nenhum imóvel" },
              ...(properties?.data || []).map(p => ({
                value: p.id,
                label: p.title,
              })),
            ]}
            {...register("propertyId")}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Previsão de Fechamento" type="date" {...register("expectedCloseDate")} />
          </div>
          <TextArea label="Notas" rows={2} {...register("notes")} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => { setShowModal(false); reset(); }}>Cancelar</Button>
            <Button type="submit" className="flex-1" loading={createMutation.isPending}>Criar Negócio</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
