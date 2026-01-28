
export interface Location {
  name: string;
  lat: number;
  lng: number;
}

export type UserRole = 'driver' | 'company';

export interface Load {
  id: string;
  sender: string;
  origin: Location;
  destination: Location;
  weight: number;
  volume: number;
  palletCount?: number; 
  price: number;
  pickupTime: string;
  deliveryTime: string;
  description: string;
  isReferral?: boolean; // 是否為其他司機轉單
  referrerId?: string; // 轉單司機 ID
}

export interface ApiKey {
  id: string;
  key: string;
  name: string;
  createdAt: string;
  lastUsed: string;
}

export interface Webhook {
  id: string;
  url: string;
  events: string[];
  status: 'active' | 'inactive';
}

export interface Transaction {
  id: string;
  type: 'income' | 'withdraw' | 'commission'; // 新增 commission 類型
  amount: number;
  date: string;
  description: string;
  status: 'completed' | 'pending';
}

export interface PaymentMethod {
  id: string;
  type: 'linepay' | 'bank' | 'card';
  name: string;
  detail: string;
  isDefault: boolean;
}

export interface Device {
  id: string;
  name: string;
  lastActive: string;
  location: string;
  isCurrent: boolean;
}

export interface Truck {
  id: string;
  driverName: string;
  truckType: '3.5T' | '6.5T' | '10.5T' | '17T' | '35T';
  rating: number;
  totalEarnings: number;
  balance: number;
  escrowBalance: number;
  capacityWeight: number;
  capacityPallets: number;
  capacityVolume: number;
  currentLocation: Location;
  isOnline: boolean;
  paymentMethods: PaymentMethod[];
  transactions: Transaction[];
  securityScore: number;
  is2FAEnabled: boolean;
  devices: Device[];
}

export interface RouteMatch {
  loadId: string;
  efficiencyScore: number;
  additionalKilometers: number;
  estimatedProfit: number;
  explanation: string;
}

export interface Order {
  id: string;
  load: Load;
  status: 'picking-up' | 'loading' | 'in-transit' | 'completed';
  paymentStatus: 'escrow' | 'paid';
}
