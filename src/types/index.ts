export enum UserRole {
  SHIPPER = "SHIPPER",
  MANAGER = "MANAGER",
  ADMIN = "ADMIN",
}

export enum ShipmentStatus {
  CREATED = "CREATED",
  PICKED_UP = "PICKED_UP",
  IN_TRANSIT = "IN_TRANSIT",
  AT_HUB = "AT_HUB",
  OUT_FOR_DELIVERY = "OUT_FOR_DELIVERY",
  DELIVERED = "DELIVERED",
  FAILED_ATTEMPT = "FAILED_ATTEMPT",
  RETURNED = "RETURNED",
  CANCELLED = "CANCELLED",
}

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  isActive: boolean;
  role: UserRole;
}

export interface Carrier {
  id: string;
  name: string;
  contactPhone: string;
  isActive: boolean;
}

export interface Address {
  id: string;
  country: string;
  zip: string;
  city: string;
  street: string;
  buildingNumber: string;
  latitude?: number;
  longitude?: number;
}

export interface Parcel {
  id: string;
  shipmentId: string;
  weight: number;
  width: number;
  height: number;
  length: number;
  isFragile: boolean;
  description?: string;
}

export interface ShipmentEvent {
  id: string;
  shipmentId: string;
  status: ShipmentStatus;
  location?: string;
  comment?: string;
  createdAt: string;
}

export interface PublicShipmentTracking {
  trackingNumber: string;
  status: ShipmentStatus;
  fromAddress: Pick<Address, "city">;
  toAddress: Pick<Address, "city">;
  events: Pick<ShipmentEvent, "status" | "createdAt">[] | null;
}

export interface Shipment {
  id: string;
  trackingNumber: string;
  status: ShipmentStatus;
  createdAt: string;
  shipper?: User;
  carrier?: Carrier;
  fromAddress: Address;
  toAddress: Address;
  parcels?: Parcel[];
  events?: ShipmentEvent[];
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
  fullName: string;
}

export interface UpdateUserInput {
  username?: string;
  email?: string;
  password?: string;
  fullName?: string;
}

export interface AddressInput {
  country: string;
  zip: string;
  city: string;
  street: string;
  buildingNumber: string;
  latitude?: number;
  longitude?: number;
}

export interface CreateParcelInput {
  weight: number;
  width: number;
  height: number;
  length: number;
  isFragile: boolean;
  description?: string;
}

export interface CreateShipmentInput {
  fromAddress: AddressInput;
  toAddress: AddressInput;
  parcels: CreateParcelInput[];
}

export interface CreateCarrierInput {
  name: string;
  contactPhone: string;
}
