import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Plus, CheckSquare, Circle, AlertCircle, Clock } from "lucide-react";
import { useForm } from "react-hook-form";
import api from "@/lib/api";
import type { Task, PaginatedResponse, Contact } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input, Select, TextArea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { PriorityBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDate, isOverdue } from "@/lib/utils";
import { cn } from "@/lib/utils";

const PRIORITY_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 };

export default function Tasks() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState("pending");

  const { data, isLoading } = useQuery<PaginatedResponse<Task>>({
    queryKey: ["tasks", statusFilter],
    queryFn: () => api.get("/tasks", { params: { status: statusFilter, limit: 100 } }).then((r) => r.data),
    staleTime: 30000,
  });

  const { data: contacts } = useQuery<PaginatedResponse<Contact>>({
    queryKey: ["contacts-list"],
    queryFn: () => api.get("/contacts", { params: { limit: 100 } }).then((r) => r.data),
  });

  const { register, handleSubmit, reset } = useForm({
    defaultValues: { title: "", description: "", priority: "medium", dueDate: "", contactId: "" },
  });

  const createMutation = useMutation({
    mutationFn: (d: any) => api.post("/tasks", {
      ...d,
      contactId: d.contactId || null,
      dueDate: d.dueDate || null,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setShowModal(false);
      reset();
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.put(`/tasks/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  const tasks = (data?.data || []).sort((a, b) =>
    (PRIORITY_ORDER[a.priority as keyof typeof PRIORITY_ORDER] || 2) -
    (PRIORITY_ORDER[b.priority as keyof typeof PRIORITY_ORDER] || 2)
  );

  const pendingCount = tasks.filter(t => t.status === "pending").length;
  const overdueCount = tasks.filter(t => t.status === "pending" && t.dueDate && isOverdue(t.dueDate)).length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-700 text-2xl text-ct-text">Tarefas</h1>
          <p className="text-sm text-ct-text-muted">
            {pendingCount} pendentes
            {overdueCount > 0 && <span className="text-ct-red ml-2">• {overdueCount} em atraso</span>}
          </p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus size={16} /> Nova Tarefa
        </Button>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 border-b border-ct-border">
        {[
          { value: "pending", label: "Pendentes" },
          { value: "in_progress", label: "Em Andamento" },
          { value: "completed", label: "Concluídas" },
          { value: "", label: "Todas" },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px",
              statusFilter === tab.value
                ? "text-ct-gold border-ct-gold"
                : "text-ct-text-muted border-transparent hover:text-ct-text"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tasks list */}
      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="ct-card p-4 animate-pulse">
              <div className="h-4 bg-ct-elevated rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : !tasks.length ? (
        <EmptyState
          icon={<CheckSquare size={24} />}
          title="Nenhuma tarefa"
          description="Crie sua primeira tarefa"
          action={<Button onClick={() => setShowModal(true)}><Plus size={16} /> Nova Tarefa</Button>}
        />
      ) : (
        <div className="space-y-2">
          {tasks.map((task, i) => {
            const overdue = task.status === "pending" && task.dueDate && isOverdue(task.dueDate);
            const completed = task.status === "completed";

            return (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className={cn(
                  "ct-card p-4 flex items-start gap-3 transition-colors",
                  overdue && "border-ct-red/20 bg-ct-red/5",
                  completed && "opacity-60",
                )}
              >
                <button
                  onClick={() => toggleMutation.mutate({
                    id: task.id,
                    status: completed ? "pending" : "completed",
                  })}
                  className={cn(
                    "mt-0.5 flex-shrink-0 transition-colors",
                    completed ? "text-ct-green" : "text-ct-text-dim hover:text-ct-gold"
                  )}
                >
                  {completed ? <CheckSquare size={18} /> : <Circle size={18} />}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2 flex-wrap">
                    <span className={cn(
                      "text-sm font-medium flex-1",
                      completed ? "line-through text-ct-text-muted" : "text-ct-text"
                    )}>
                      {task.title}
                    </span>
                    <PriorityBadge priority={task.priority} />
                  </div>
                  {task.description && (
                    <p className="text-xs text-ct-text-muted mt-1">{task.description}</p>
                  )}
                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    {task.contact && (
                      <span className="text-xs text-ct-text-muted">
                        {task.contact.firstName} {task.contact.lastName}
                      </span>
                    )}
                    {task.dueDate && (
                      <span className={cn(
                        "flex items-center gap-1 text-xs",
                        overdue ? "text-ct-red" : "text-ct-text-muted"
                      )}>
                        {overdue ? <AlertCircle size={11} /> : <Clock size={11} />}
                        {formatDate(task.dueDate)}
                        {overdue && " (atrasada)"}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      <Modal open={showModal} onClose={() => { setShowModal(false); reset(); }} title="Nova Tarefa">
        <form onSubmit={handleSubmit((d) => createMutation.mutate(d))} className="space-y-4">
          <Input label="Título" placeholder="Ligar para o cliente..." {...register("title")} />
          <TextArea label="Descrição" rows={2} {...register("description")} />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Prioridade" options={[
              { value: "low", label: "Baixa" },
              { value: "medium", label: "Média" },
              { value: "high", label: "Alta" },
              { value: "urgent", label: "Urgente" },
            ]} {...register("priority")} />
            <Input label="Vencimento" type="date" {...register("dueDate")} />
          </div>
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
            <Button type="submit" className="flex-1" loading={createMutation.isPending}>Criar Tarefa</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
