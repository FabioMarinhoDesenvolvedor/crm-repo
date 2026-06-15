import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowLeft, Bed, Bath, Car, Maximize2, MapPin, DollarSign,
  Phone, Mail, CheckCircle, Calendar, Trash2, Building2,
} from "lucide-react";
import api from "@/lib/api";
import type { Property } from "@/types";
import { Button } from "@/components/ui/Button";
import { PropertyStatusBadge } from "@/components/ui/Badge";
import { formatCurrency, PROPERTY_TYPE_LABELS } from "@/lib/utils";

export default function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: property, isLoading } = useQuery<Property>({
    queryKey: ["property", id],
    queryFn: () => api.get(`/properties/${id}`).then((r) => r.data),
  });

  const updateStatusMutation = useMutation({
    mutationFn: (status: string) => api.put(`/properties/${id}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["property", id] }),
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/properties/${id}`),
    onSuccess: () => navigate("/properties"),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-ct-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!property) return null;

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-5">
      <button onClick={() => navigate("/properties")}
        className="flex items-center gap-2 text-ct-text-muted hover:text-ct-text transition-colors text-sm">
        <ArrowLeft size={16} /> Voltar
      </button>

      <motion.div className="ct-card overflow-hidden" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        {/* Image placeholder */}
        <div className="h-56 sm:h-72 bg-ct-elevated flex items-center justify-center relative">
          <Building2 size={64} className="text-ct-text-dim" />
          <div className="absolute top-4 left-4 right-4 flex items-start justify-between">
            <PropertyStatusBadge status={property.status} />
            <span className="bg-ct-bg/80 backdrop-blur-sm border border-ct-border rounded-full px-3 py-1 text-xs text-ct-text-muted">
              {property.listingType === "sale" ? "Venda" : "Aluguel"}
            </span>
          </div>
        </div>

        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h1 className="font-display font-700 text-2xl text-ct-text mb-1">{property.title}</h1>
              <div className="flex items-center gap-2 text-ct-text-muted">
                <MapPin size={14} />
                <span className="text-sm">{property.address}, {property.city} - {property.state}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="font-display font-700 text-3xl text-ct-gold">{formatCurrency(property.price)}</p>
              {property.listingType === "rent" && <p className="text-xs text-ct-text-muted">por mês</p>}
              {property.commission && (
                <p className="text-xs text-ct-green mt-1">Comissão: {property.commission}%</p>
              )}
            </div>
          </div>

          {/* Specs */}
          <div className="flex items-center gap-5 flex-wrap text-sm text-ct-text-muted border-y border-ct-border py-4 my-4">
            {property.area && <span className="flex items-center gap-1.5"><Maximize2 size={15} /> {property.area}m² área</span>}
            {property.builtArea && <span className="flex items-center gap-1.5"><Maximize2 size={15} /> {property.builtArea}m² construído</span>}
            {property.bedrooms && <span className="flex items-center gap-1.5"><Bed size={15} /> {property.bedrooms} quartos</span>}
            {property.bathrooms && <span className="flex items-center gap-1.5"><Bath size={15} /> {property.bathrooms} banheiros</span>}
            {property.parkingSpots && <span className="flex items-center gap-1.5"><Car size={15} /> {property.parkingSpots} vagas</span>}
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              {property.description && (
                <div className="mb-5">
                  <p className="font-display font-600 text-ct-text mb-2">Descrição</p>
                  <p className="text-sm text-ct-text-muted leading-relaxed">{property.description}</p>
                </div>
              )}

              {property.highlights?.length > 0 && (
                <div>
                  <p className="font-display font-600 text-ct-text mb-2">Diferenciais</p>
                  <div className="flex flex-wrap gap-2">
                    {property.highlights.map((h) => (
                      <span key={h} className="flex items-center gap-1 text-xs bg-ct-gold/10 text-ct-gold border border-ct-gold/20 rounded-full px-2.5 py-1">
                        <CheckCircle size={11} /> {h}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {/* Financial */}
              {(property.condoFee || property.iptu) && (
                <div className="ct-card p-4 space-y-2">
                  <p className="font-display font-600 text-ct-text text-sm">Custos</p>
                  {property.condoFee && (
                    <div className="flex justify-between text-sm">
                      <span className="text-ct-text-muted">Condomínio</span>
                      <span className="text-ct-text">{formatCurrency(property.condoFee)}/mês</span>
                    </div>
                  )}
                  {property.iptu && (
                    <div className="flex justify-between text-sm">
                      <span className="text-ct-text-muted">IPTU</span>
                      <span className="text-ct-text">{formatCurrency(property.iptu)}/ano</span>
                    </div>
                  )}
                </div>
              )}

              {/* Owner */}
              {property.ownerName && (
                <div className="ct-card p-4 space-y-2">
                  <p className="font-display font-600 text-ct-text text-sm">Proprietário</p>
                  <p className="text-sm text-ct-text">{property.ownerName}</p>
                  {property.ownerPhone && (
                    <a href={`tel:${property.ownerPhone}`} className="flex items-center gap-1.5 text-sm text-ct-text-muted hover:text-ct-gold transition-colors">
                      <Phone size={13} /> {property.ownerPhone}
                    </a>
                  )}
                  {property.ownerEmail && (
                    <a href={`mailto:${property.ownerEmail}`} className="flex items-center gap-1.5 text-sm text-ct-text-muted hover:text-ct-gold transition-colors">
                      <Mail size={13} /> {property.ownerEmail}
                    </a>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="space-y-2">
                <select
                  value={property.status}
                  onChange={(e) => updateStatusMutation.mutate(e.target.value)}
                  className="ct-input bg-ct-elevated appearance-none cursor-pointer w-full text-sm"
                >
                  <option value="available">Disponível</option>
                  <option value="reserved">Reservado</option>
                  <option value="sold">Vendido</option>
                  <option value="rented">Alugado</option>
                  <option value="inactive">Inativo</option>
                </select>
                <Button
                  variant="danger"
                  className="w-full"
                  size="sm"
                  onClick={() => { if (confirm("Excluir este imóvel?")) deleteMutation.mutate(); }}
                >
                  <Trash2 size={14} /> Excluir Imóvel
                </Button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Associated deals */}
      {property.deals && property.deals.length > 0 && (
        <div className="ct-card p-5">
          <p className="font-display font-600 text-ct-text mb-3">Negócios Associados</p>
          <div className="space-y-2">
            {property.deals.map((deal) => (
              <div key={deal.id} className="flex items-center justify-between p-3 bg-ct-elevated rounded-xl">
                <div>
                  <p className="text-sm font-medium text-ct-text">{deal.title}</p>
                  {deal.contact && (
                    <p className="text-xs text-ct-text-muted">{deal.contact.firstName} {deal.contact.lastName}</p>
                  )}
                </div>
                <span className="font-mono text-ct-gold text-sm font-600">{formatCurrency(deal.value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
