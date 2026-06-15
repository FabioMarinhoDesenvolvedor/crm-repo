export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: string;
}

export interface Contact {
  id: string;
  type: "lead" | "client" | "partner";
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  cpf?: string;
  source?: string;
  status: string;
  stage: string;
  notes?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  birthday?: string;
  occupation?: string;
  income?: number;
  budget?: number;
  propertyInterest?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  _count?: { deals: number; activities: number; appointments: number };
  deals?: Deal[];
  activities?: Activity[];
  appointments?: Appointment[];
  tasks?: Task[];
  documents?: Document[];
}

export interface Property {
  id: string;
  title: string;
  type: "apartment" | "house" | "commercial" | "land" | "rural";
  status: "available" | "reserved" | "sold" | "rented" | "inactive";
  listingType: "sale" | "rent";
  price: number;
  condoFee?: number;
  iptu?: number;
  address: string;
  neighborhood?: string;
  city: string;
  state: string;
  zipCode?: string;
  area?: number;
  builtArea?: number;
  bedrooms?: number;
  bathrooms?: number;
  parkingSpots?: number;
  floor?: number;
  totalFloors?: number;
  yearBuilt?: number;
  description?: string;
  highlights: string[];
  images: string[];
  commission?: number;
  ownerName?: string;
  ownerPhone?: string;
  ownerEmail?: string;
  portalCode?: string;
  createdAt: string;
  updatedAt: string;
  _count?: { deals: number; appointments: number };
  deals?: Deal[];
  appointments?: Appointment[];
}

export interface Deal {
  id: string;
  title: string;
  stage: "prospecting" | "qualification" | "proposal" | "negotiation" | "closing" | "won" | "lost";
  value: number;
  commission?: number;
  probability: number;
  expectedCloseDate?: string;
  closedAt?: string;
  lostReason?: string;
  notes?: string;
  contactId: string;
  propertyId?: string;
  contact?: Pick<Contact, "id" | "firstName" | "lastName" | "email" | "phone">;
  property?: Pick<Property, "id" | "title" | "type" | "price" | "city">;
  activities?: Activity[];
  tasks?: Task[];
  createdAt: string;
  updatedAt: string;
  _count?: { activities: number; tasks: number };
}

export interface Activity {
  id: string;
  type: "call" | "email" | "meeting" | "visit" | "note" | "task" | "whatsapp" | "sms";
  title: string;
  description?: string;
  outcome?: string;
  duration?: number;
  contactId?: string;
  dealId?: string;
  contact?: Pick<Contact, "id" | "firstName" | "lastName">;
  deal?: Pick<Deal, "id" | "title">;
  createdAt: string;
}

export interface Appointment {
  id: string;
  title: string;
  type: "visit" | "call" | "meeting" | "signing" | "other";
  status: "scheduled" | "confirmed" | "completed" | "cancelled" | "no_show";
  startAt: string;
  endAt: string;
  location?: string;
  notes?: string;
  contactId?: string;
  propertyId?: string;
  contact?: Pick<Contact, "id" | "firstName" | "lastName" | "phone">;
  property?: Pick<Property, "id" | "title" | "address" | "city">;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  priority: "low" | "medium" | "high" | "urgent";
  dueDate?: string;
  completedAt?: string;
  contactId?: string;
  propertyId?: string;
  dealId?: string;
  contact?: Pick<Contact, "id" | "firstName" | "lastName">;
  deal?: Pick<Deal, "id" | "title">;
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: string;
  name: string;
  type: "contract" | "proposal" | "id" | "property_doc" | "other";
  status: "draft" | "sent" | "signed" | "archived";
  url: string;
  size?: number;
  contactId?: string;
  contact?: Pick<Contact, "id" | "firstName" | "lastName">;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export interface DashboardData {
  kpis: {
    totalContacts: number;
    newContactsThisMonth: number;
    contactsGrowth: number;
    totalProperties: number;
    availableProperties: number;
    totalDeals: number;
    activeDeals: number;
    wonDealsThisMonth: number;
    wonValueThisMonth: number;
    wonValueLastMonth: number;
    revenueGrowth: number;
    commission: number;
    pendingTasks: number;
    overdueTasks: number;
    conversionRate: number;
  };
  pipeline: Array<{ stage: string; _count: { id: number }; _sum: { value: number | null } }>;
  upcomingAppointments: Appointment[];
  recentActivities: Activity[];
}
