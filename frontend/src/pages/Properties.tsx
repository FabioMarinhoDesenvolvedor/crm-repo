import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Building2, Bed, Bath, Car, Maximize2, MapPin } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import api from "@/lib/api";
import type { Property, PaginatedResponse } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input, Select, TextArea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { PropertyStatusBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { formatCurrency, PROPERTY_TYPE_LABELS } from "@/lib/utils";

const schema = z.object({
  title: z.string().min(1, "Obrigatório"),
  type: z.enum(["apartment", "house", "commercial", "land", "rural"]),
  listingType: z.enum(["sale", "rent"]),
  price: z.string().min(1, "Obrigatório"),
  address: z.string().min(1, "Obrigatório"),
  neighborhood: z.string().optional(),
  city: z.string().min(1, "Obrigatório"),
  state: z.string().min(1, "Obrigatório"),
  zipCode: z.string().optional(),
  area: z.string().optional(),
  bedrooms: z.string().optional(),
  bathrooms: z.string().optional(),
  parkingSpots: z.string().optional(),
  description: z.string().optional(),
  commission: z.string().optional(),
  ownerName: z.string().optional(),
  ownerPhone: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function Properties() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [listingFilter, setListingFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"grid" | "list">("grid");

  const { data, isLoading } = useQuery<PaginatedResponse<Property>>({
    queryKey: ["properties", search, typeFilter, statusFilter, listingFilter, page],
    queryFn: () => api.get("/properties", {
      params: { search, type: typeFilter, status: statusFilter, listingType: listingFilter, page, limit: 20 }
    }).then((r) => r.data),
    staleTime: 30000,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: "apartment", listingType: "sale" },
  });

  const createMutation = useMutation({
    mutationFn: (d: FormData) => api.post("/properties", {
      ...d,
      price: parseFloat(d.price),
      area: d.area ? parseFloat(d.area) : null,
      bedrooms: d.bedrooms ? parseInt(d.bedrooms) : null,
      bathrooms: d.bathrooms ? parseInt(d.bathrooms) : null,
      parkingSpots: d.parkingSpots ? parseInt(d.parkingSpots) : null,
      commission: d.commission ? parseFloat(d.commission) : null,
      highlights: [],
      images: [],
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      setShowModal(false);
      reset();
    },
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-7xl mx-auto">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-700 text-2xl text-ct-text">Imóveis</h1>
          <p className="text-sm text-ct-text-muted">{data?.meta.total || 0} imóveis</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus size={16} /> Novo Imóvel
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <Input
            placeholder="Buscar por título, endereço, bairro..."
            icon={<Search size={16} />}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select value={listingFilter} onChange={(e) => { setListingFilter(e.target.value); setPage(1); }}
          className="ct-input w-36 bg-ct-elevated appearance-none cursor-pointer">
          <option value="">Venda/Aluguel</option>
          <option value="sale">Venda</option>
          <option value="rent">Aluguel</option>
        </select>
        <select value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
          className="ct-input w-40 bg-ct-elevated appearance-none cursor-pointer">
          <option value="">Todos os tipos</option>
          <option value="apartment">Apartamento</option>
          <option value="house">Casa</option>
          <option value="commercial">Comercial</option>
          <option value="land">Terreno</option>
          <option value="rural">Rural</option>
        </select>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="ct-input w-36 bg-ct-elevated appearance-none cursor-pointer">
          <option value="">Todos os status</option>
          <option value="available">Disponível</option>
          <option value="reserved">Reservado</option>
          <option value="sold">Vendido</option>
          <option value="rented">Alugado</option>
        </select>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : !data?.data.length ? (
        <EmptyState
          icon={<Building2 size={24} />}
          title="Nenhum imóvel encontrado"
          description="Cadastre seu primeiro imóvel"
          action={<Button onClick={() => setShowModal(true)}><Plus size={16} /> Novo Imóvel</Button>}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.data.map((property, i) => (
            <motion.div
              key={property.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="ct-card overflow-hidden cursor-pointer hover:border-ct-gold/30 transition-all group gradient-border"
              onClick={() => navigate(`/properties/${property.id}`)}
            >
              {/* Image placeholder */}
              <div className="h-40 bg-ct-elevated relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Building2 size={40} className="text-ct-text-dim" />
                </div>
                <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
                  <PropertyStatusBadge status={property.status} />
                  <span className="text-xs bg-ct-bg/80 backdrop-blur-sm border border-ct-border rounded-full px-2 py-0.5 text-ct-text-muted">
                    {property.listingType === "sale" ? "Venda" : "Aluguel"}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="font-display font-600 text-ct-text text-sm leading-snug line-clamp-2">{property.title}</p>
                </div>
                <p className="font-display font-700 text-xl text-ct-gold mb-3">
                  {formatCurrency(property.price)}
                  {property.listingType === "rent" && <span className="text-sm font-body font-400 text-ct-text-muted">/mês</span>}
                </p>
                <div className="flex items-center gap-1 text-xs text-ct-text-muted mb-3">
                  <MapPin size={11} />
                  <span className="truncate">{property.neighborhood ? `${property.neighborhood}, ` : ""}{property.city}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-ct-text-muted">
                  {property.area && (
                    <span className="flex items-center gap-1"><Maximize2 size={11} />{property.area}m²</span>
                  )}
                  {property.bedrooms && (
                    <span className="flex items-center gap-1"><Bed size={11} />{property.bedrooms}</span>
                  )}
                  {property.bathrooms && (
                    <span className="flex items-center gap-1"><Bath size={11} />{property.bathrooms}</span>
                  )}
                  {property.parkingSpots && (
                    <span className="flex items-center gap-1"><Car size={11} />{property.parkingSpots}</span>
                  )}
                </div>
                <div className="mt-3 pt-3 border-t border-ct-border flex items-center justify-between text-xs text-ct-text-muted">
                  <span>{PROPERTY_TYPE_LABELS[property.type] || property.type}</span>
                  {property.commission && <span>{property.commission}% comissão</span>}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data && data.meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Anterior</Button>
          <span className="text-sm text-ct-text-muted">{page} / {data.meta.totalPages}</span>
          <Button variant="secondary" size="sm" disabled={page >= data.meta.totalPages} onClick={() => setPage(p => p + 1)}>Próximo</Button>
        </div>
      )}

      {/* Create Modal */}
      <Modal open={showModal} onClose={() => { setShowModal(false); reset(); }} title="Novo Imóvel" size="xl">
        <form onSubmit={handleSubmit((d) => createMutation.mutate(d))} className="space-y-4">
          <Input label="Título" placeholder="Apartamento Alto Padrão - Itaim Bibi" error={errors.title?.message} {...register("title")} />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Tipo" options={[
              { value: "apartment", label: "Apartamento" },
              { value: "house", label: "Casa" },
              { value: "commercial", label: "Comercial" },
              { value: "land", label: "Terreno" },
              { value: "rural", label: "Rural" },
            ]} {...register("type")} />
            <Select label="Finalidade" options={[
              { value: "sale", label: "Venda" },
              { value: "rent", label: "Aluguel" },
            ]} {...register("listingType")} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Preço (R$)" type="number" placeholder="500000" error={errors.price?.message} {...register("price")} />
            <Input label="Comissão (%)" type="number" placeholder="6" {...register("commission")} />
          </div>
          <Input label="Endereço" placeholder="Rua Iguatemi, 192" error={errors.address?.message} {...register("address")} />
          <div className="grid grid-cols-3 gap-4">
            <Input label="Bairro" placeholder="Itaim Bibi" {...register("neighborhood")} />
            <Input label="Cidade" error={errors.city?.message} {...register("city")} />
            <Input label="Estado" placeholder="SP" error={errors.state?.message} {...register("state")} />
          </div>
          <div className="grid grid-cols-4 gap-4">
            <Input label="Área (m²)" type="number" {...register("area")} />
            <Input label="Quartos" type="number" {...register("bedrooms")} />
            <Input label="Banheiros" type="number" {...register("bathrooms")} />
            <Input label="Vagas" type="number" {...register("parkingSpots")} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Proprietário" {...register("ownerName")} />
            <Input label="Tel. Proprietário" {...register("ownerPhone")} />
          </div>
          <TextArea label="Descrição" rows={3} {...register("description")} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => { setShowModal(false); reset(); }}>Cancelar</Button>
            <Button type="submit" className="flex-1" loading={createMutation.isPending}>Cadastrar Imóvel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
