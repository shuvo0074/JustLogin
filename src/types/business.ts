export interface Business {
  id: string;
  name: string;
  description?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  category?: string;
  logo?: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface Trainer {
  id: number;
  email: string;
  name: string;
  role: string;
  business_id: number;
  qr_code: string;
  is_email_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Class {
  id: string;
  name: string;
  description?: string;
  instructor?: string;
  startTime: string;
  endTime: string;
  date: string;
  capacity: number;
  bookedCount: number;
  businessId: string;
  schedule?: string;
  duration?: number;
  trainers?: Trainer[];
  createdAt: string;
  updatedAt: string;
}

export interface BusinessesResponse {
  businesses: Business[];
  total: number;
  page: number;
  limit: number;
}

export interface BusinessesState {
  businesses: Business[];
  isLoading: boolean;
  error: string | null;
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  selectedBusiness: Business | null;
  availableClasses: Class[];
  classesLoading: boolean;
  classesError: string | null;
  selectedClassToBook: Class | null;
  trainers: Trainer[];
  trainersLoading: boolean;
  trainersError: string | null;
}
