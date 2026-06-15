import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Plus, FileText, Download, Trash2, ExternalLink } from "lucide-react";
import { useForm } from "react-hook-form";
import api from "@/lib/api";
import type { Document, PaginatedResponse, Contact } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

const DOC_TYPE_LABELS: Record<string, string> = {
  contract: "Contrato",
  proposal: "Proposta",
  id: "Documento de Identidade",
  property_doc: "Documento de Imóvel",
  other: "Outro",
};

const STATUS_VARIANTS: Record<string, "gold" | "blue" | "green" | "muted"> = {
  draft: "muted",
  sent: "blue",
  signed: "green",
  archived: "muted",
};

export default function Documents() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);

  const { data, isLoading } = useQuery<PaginatedResponse<Document>>({
    queryKey: ["documents"],
    queryFn: () => api.get("/documents", { params: { limit: 100 } }).then((r) => r.data),
    staleTime: 30000,
  });

  const { data: contacts } = useQuery<PaginatedResponse<Contact>>({
    queryKey: ["contacts-list"],
    queryFn: () => api.get("/contacts", { params: { limit: 100 } }).then((r) => r.data),
  });

  const { register, handleSubmit, reset } = useForm({
    defaultValues: { name: "", type: "contract", url: "", contactId: "" },
  });

  const createMutation = useMutation({
    mutationFn: (d: any) => api.post("/documents", {
      ...d,
      contactId: d.contactId || null,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      setShowModal(false);
      reset();
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.put(`/documents/${id}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["documents"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/documents/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["documents"] }),
  });

  const documents = data?.data || [];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-4xl mx-auto">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-700 text-2xl text-ct-text">Documentos</h1>
          <p className="text-sm text-ct-text-muted">{documents.length} documento(s)</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus size={16} /> Novo Documento
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="ct-card p-4 h-16 animate-pulse" />
          ))}
        </div>
      ) : !documents.length ? (
        <EmptyState
          icon={<FileText size={24} />}
          title="Nenhum documento"
          description="Adicione contratos, propostas e documentos"
          action={<Button onClick={() => setShowModal(true)}><Plus size={16} /> Novo Documento</Button>}
        />
      ) : (
        <div className="space-y-2">
          {documents.map((doc, i) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="ct-card p-4 flex items-center gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-ct-elevated border border-ct-border flex items-center justify-center flex-shrink-0 text-ct-text-muted">
                <FileText size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-ct-text truncate">{doc.name}</span>
                  <Badge variant={STATUS_VARIANTS[doc.status] || "muted"}>
                    {doc.status === "draft" ? "Rascunho" :
                     doc.status === "sent" ? "Enviado" :
                     doc.status === "signed" ? "Assinado" : "Arquivado"}
                  </Badge>
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-ct-text-muted">
                  <span>{DOC_TYPE_LABELS[doc.type] || doc.type}</span>
                  {doc.contact && <span>• {doc.contact.firstName} {doc.contact.lastName}</span>}
                  <span>• {formatDate(doc.createdAt)}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <select
                  value={doc.status}
                  onChange={(e) => updateStatusMutation.mutate({ id: doc.id, status: e.target.value })}
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs bg-ct-elevated border border-ct-border rounded-lg px-2 py-1 text-ct-text-muted cursor-pointer"
                >
                  <option value="draft">Rascunho</option>
                  <option value="sent">Enviado</option>
                  <option value="signed">Assinado</option>
                  <option value="archived">Arquivado</option>
                </select>
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg text-ct-text-muted hover:text-ct-blue transition-colors"
                >
                  <ExternalLink size={15} />
                </a>
                <button
                  onClick={() => { if (confirm("Excluir documento?")) deleteMutation.mutate(doc.id); }}
                  className="p-2 rounded-lg text-ct-text-muted hover:text-ct-red transition-colors"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal open={showModal} onClose={() => { setShowModal(false); reset(); }} title="Novo Documento">
        <form onSubmit={handleSubmit((d) => createMutation.mutate(d))} className="space-y-4">
          <Input label="Nome do documento" placeholder="Contrato de Compra e Venda" {...register("name")} />
          <Select label="Tipo" options={[
            { value: "contract", label: "Contrato" },
            { value: "proposal", label: "Proposta" },
            { value: "id", label: "Documento de Identidade" },
            { value: "property_doc", label: "Documento de Imóvel" },
            { value: "other", label: "Outro" },
          ]} {...register("type")} />
          <Input label="URL do documento" placeholder="https://..." type="url" {...register("url")} />
          <Select
            label="Contato (opcional)"
            options={[
              { value: "", label: "Nenhum contato" },
              ...(contacts?.data || []).map(c => ({ value: c.id, label: `${c.firstName} ${c.lastName}` })),
            ]}
            {...register("contactId")}
          />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => { setShowModal(false); reset(); }}>Cancelar</Button>
            <Button type="submit" className="flex-1" loading={createMutation.isPending}>Salvar</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
