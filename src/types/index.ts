// Global type definitions for the React Native Time Management App

export type PlanStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED';

export interface TimeRange {
  startTime: string; // ISO string
  endTime: string; // ISO string
}

export interface Location {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  address?: string;
  createdAt: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface Plan {
  id: string;
  content: string;
  startTime: string;
  endTime: string;
  createdAt: string;
  updatedAt: string;
  locationId?: string;
  location?: Location;
  status: PlanStatus;
  tags?: Tag[];
}

export interface CreatePlanRequest {
  content: string;
  startTime: string;
  endTime: string;
  locationId?: string;
  tagIds?: string[];
}

export interface UpdatePlanRequest {
  content?: string;
  startTime?: string;
  endTime?: string;
  locationId?: string;
  status?: PlanStatus;
}
