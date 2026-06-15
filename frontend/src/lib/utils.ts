import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, isToday, isTomorrow, isPast } from "date-fns";
import { ptBR } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(date: string | Date): string {
  return format(new Date(date), "dd/MM/yyyy", { locale: ptBR });
}

export function formatDateTime(date: string | Date): string {
  return format(new Date(date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
}

export function formatTime(date: string | Date): string {
  return format(new Date(date), "HH:mm", { locale: ptBR });
}

export function formatRelative(date: string | Date): string {
  const d = new Date(date);
  if (isToday(d)) return `Hoje, ${formatTime(d)}`;
  if (isTomorrow(d)) return `Amanhã, ${formatTime(d)}`;
  return formatDistanceToNow(d, { addSuffix: true, locale: ptBR });
}

export function isOverdue(date: string | Date): boolean {
  return isPast(new Date(date));
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export const CONTACT_STATUS_LABELS: Record<string, string> = {
  new: "Novo",
  contacted: "Contatado",
  qualified: "Qualificado",
  negotiating: "Negociando",
  converted: "Convertido",
  lost: "Perdido",
};

export const DEAL_STAGE_LABELS: Record<string, string> = {
  prospecting: "Prospecção",
  qualification: "Qualificação",
  proposal: "Proposta",
  negotiation: "Negociação",
  closing: "Fechamento",
  won: "Ganho",
  lost: "Perdido",
};

export const PROPERTY_TYPE_LABELS: Record<string, string> = {
  apartment: "Apartamento",
  house: "Casa",
  commercial: "Comercial",
  land: "Terreno",
  rural: "Rural",
};

export const PROPERTY_STATUS_LABELS: Record<string, string> = {
  available: "Disponível",
  reserved: "Reservado",
  sold: "Vendido",
  rented: "Alugado",
  inactive: "Inativo",
};

export const TASK_PRIORITY_LABELS: Record<string, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
  urgent: "Urgente",
};

export const SOURCE_LABELS: Record<string, string> = {
  website: "Site",
  referral: "Indicação",
  portal: "Portal",
  social: "Redes Sociais",
  cold_call: "Cold Call",
  other: "Outro",
};

export const ACTIVITY_TYPE_LABELS: Record<string, string> = {
  call: "Ligação",
  email: "E-mail",
  meeting: "Reunião",
  visit: "Visita",
  note: "Nota",
  task: "Tarefa",
  whatsapp: "WhatsApp",
  sms: "SMS",
};
