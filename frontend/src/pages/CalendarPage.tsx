import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ChevronLeft, ChevronRight, Plus, Clock, MapPin, User, Calendar,
  CheckCircle, XCircle,
} from "lucide-react";
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay,
  isSameMonth, isToday, addMonths, subMonths,
  startOfWeek, endOfWeek,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { useForm } from "react-hook-form";
import api from "@/lib/api";
import type { Appointment, PaginatedResponse, Contact, Property } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input, Select, TextArea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { cn, formatTime } from "@/lib/utils";

const APPOINTMENT_TYPES = [
  { value: "visit", label: "Visita" },
  { value: "call", label: "Ligação" },
  { value: "meeting", label: "Reunião" },
  { value: "signing", label: "Assinatura" },
  { value: "other", label: "Outro" },
];

export default function CalendarPage() {
  const queryClient = useQueryClient();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showModal, setShowModal] = useState(false);

  const startDate = startOfWeek(startOfMonth(currentDate), { locale: ptBR });
  const endDate = endOfWeek(endOfMonth(currentDate), { locale: ptBR });
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const { data } = useQuery<PaginatedResponse<Appointment>>({
    queryKey: ["appointments", format(currentDate, "yyyy-MM")],
    queryFn: () => api.get("/appointments", {
      params: {
        from: startDate.toISOString(),
        to: endDate.toISOString(),
        limit: 100,
      }
    }).then((r) => r.data),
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

  const { register, handleSubmit, reset } = useForm({
    defaultValues: { title: "", type: "visit", startAt: "", endAt: "", location: "", contactId: "", propertyId: "", notes: "" },
  });

  const createMutation = useMutation({
    mutationFn: (d: any) => api.post("/appointments", {
      ...d,
      contactId: d.contactId || null,
      propertyId: d.propertyId || null,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setShowModal(false);
      reset();
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.put(`/appointments/${id}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["appointments"] }),
  });

  const appointments = data?.data || [];
  const selectedDateAppointments = selectedDate
    ? appointments.filter((a) => isSameDay(new Date(a.startAt), selectedDate))
    : [];

  const getApptsForDay = (day: Date) =>
    appointments.filter((a) => isSameDay(new Date(a.startAt), day));

  const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-7xl mx-auto">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display font-700 text-2xl text-ct-text">Agenda</h1>
        <Button onClick={() => setShowModal(true)}>
          <Plus size={16} /> Novo Agendamento
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Calendar */}
        <div className="lg:col-span-2 ct-card p-5">
          {/* Month nav */}
          <div className="flex items-center justify-between mb-5">
            <button onClick={() => setCurrentDate(subMonths(currentDate, 1))}
              className="p-2 rounded-lg hover:bg-ct-elevated text-ct-text-muted hover:text-ct-text transition-colors">
              <ChevronLeft size={18} />
            </button>
            <h2 className="font-display font-600 text-ct-text capitalize">
              {format(currentDate, "MMMM yyyy", { locale: ptBR })}
            </h2>
            <button onClick={() => setCurrentDate(addMonths(currentDate, 1))}
              className="p-2 rounded-lg hover:bg-ct-elevated text-ct-text-muted hover:text-ct-text transition-colors">
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 mb-2">
            {WEEKDAYS.map((d) => (
              <div key={d} className="text-center text-xs font-medium text-ct-text-muted py-1">{d}</div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-1">
            {days.map((day) => {
              const dayApts = getApptsForDay(day);
              const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;
              const inMonth = isSameMonth(day, currentDate);
              const today = isToday(day);

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(isSameDay(day, selectedDate || new Date(0)) ? null : day)}
                  className={cn(
                    "relative p-1.5 rounded-xl flex flex-col items-center min-h-[44px] transition-all",
                    !inMonth && "opacity-30",
                    isSelected && "bg-ct-gold/20 border border-ct-gold/40",
                    !isSelected && inMonth && "hover:bg-ct-elevated",
                  )}
                >
                  <span className={cn(
                    "text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full",
                    today && !isSelected && "bg-ct-gold text-ct-bg",
                    isSelected && "text-ct-gold",
                    !today && !isSelected && "text-ct-text",
                  )}>
                    {format(day, "d")}
                  </span>
                  {dayApts.length > 0 && (
                    <div className="flex gap-0.5 mt-0.5">
                      {dayApts.slice(0, 3).map((a, i) => (
                        <div key={i} className={cn(
                          "w-1 h-1 rounded-full",
                          a.status === "cancelled" ? "bg-ct-red" :
                          a.status === "completed" ? "bg-ct-green" : "bg-ct-gold"
                        )} />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Side panel */}
        <div className="space-y-4">
          {selectedDate ? (
            <div className="ct-card p-5">
              <p className="font-display font-600 text-ct-text mb-1 capitalize">
                {format(selectedDate, "EEEE, dd MMM", { locale: ptBR })}
              </p>
              <p className="text-xs text-ct-text-muted mb-4">
                {selectedDateAppointments.length} agendamento(s)
              </p>
              {selectedDateAppointments.length === 0 ? (
                <div className="text-center py-6 text-ct-text-muted text-sm">Dia livre</div>
              ) : (
                <div className="space-y-3">
                  {selectedDateAppointments.map((apt) => (
                    <div key={apt.id} className="p-3 bg-ct-elevated rounded-xl">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-ct-text">{apt.title}</p>
                        <div className="flex gap-1 flex-shrink-0">
                          <button
                            onClick={() => updateStatusMutation.mutate({ id: apt.id, status: "completed" })}
                            className="p-1 rounded hover:text-ct-green transition-colors text-ct-text-muted"
                          >
                            <CheckCircle size={14} />
                          </button>
                          <button
                            onClick={() => updateStatusMutation.mutate({ id: apt.id, status: "cancelled" })}
                            className="p-1 rounded hover:text-ct-red transition-colors text-ct-text-muted"
                          >
                            <XCircle size={14} />
                          </button>
                        </div>
                      </div>
                      <div className="space-y-1 mt-2">
                        <span className="flex items-center gap-1.5 text-xs text-ct-text-muted">
                          <Clock size={11} />
                          {formatTime(apt.startAt)} – {formatTime(apt.endAt)}
                        </span>
                        {apt.contact && (
                          <span className="flex items-center gap-1.5 text-xs text-ct-text-muted">
                            <User size={11} />
                            {apt.contact.firstName} {apt.contact.lastName}
                          </span>
                        )}
                        {apt.location && (
                          <span className="flex items-center gap-1.5 text-xs text-ct-text-muted">
                            <MapPin size={11} />
                            <span className="truncate">{apt.location}</span>
                          </span>
                        )}
                      </div>
                      <div className={cn(
                        "text-xs mt-2 font-medium",
                        apt.status === "cancelled" ? "text-ct-red" :
                        apt.status === "completed" ? "text-ct-green" : "text-ct-gold"
                      )}>
                        {apt.status === "scheduled" ? "Agendado" :
                         apt.status === "confirmed" ? "Confirmado" :
                         apt.status === "completed" ? "Realizado" :
                         apt.status === "cancelled" ? "Cancelado" : apt.status}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="ct-card p-5">
              <div className="flex items-center gap-2 mb-4">
                <Calendar size={16} className="text-ct-text-muted" />
                <p className="font-display font-600 text-ct-text">Próximos Compromissos</p>
              </div>
              {appointments.filter(a => new Date(a.startAt) >= new Date()).slice(0, 5).map((apt) => (
                <div key={apt.id} className="py-3 border-b border-ct-border last:border-0">
                  <p className="text-sm font-medium text-ct-text">{apt.title}</p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-ct-text-muted">
                    <Clock size={11} />
                    {format(new Date(apt.startAt), "dd/MM HH:mm", { locale: ptBR })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      <Modal open={showModal} onClose={() => { setShowModal(false); reset(); }} title="Novo Agendamento" size="lg">
        <form onSubmit={handleSubmit((d) => createMutation.mutate(d))} className="space-y-4">
          <Input label="Título" placeholder="Visita ao Apto Itaim" {...register("title")} />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Tipo" options={APPOINTMENT_TYPES} {...register("type")} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Início" type="datetime-local" {...register("startAt")} />
            <Input label="Término" type="datetime-local" {...register("endAt")} />
          </div>
          <Input label="Local" placeholder="Rua Iguatemi, 192, Itaim Bibi" icon={<MapPin size={16} />} {...register("location")} />
          <Select
            label="Contato"
            options={[
              { value: "", label: "Nenhum contato" },
              ...(contacts?.data || []).map(c => ({ value: c.id, label: `${c.firstName} ${c.lastName}` })),
            ]}
            {...register("contactId")}
          />
          <Select
            label="Imóvel"
            options={[
              { value: "", label: "Nenhum imóvel" },
              ...(properties?.data || []).map(p => ({ value: p.id, label: p.title })),
            ]}
            {...register("propertyId")}
          />
          <TextArea label="Observações" rows={2} {...register("notes")} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => { setShowModal(false); reset(); }}>Cancelar</Button>
            <Button type="submit" className="flex-1" loading={createMutation.isPending}>Agendar</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
