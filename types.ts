
export type Role = 'PASSENGER' | 'DRIVER' | 'COURIER' | 'DELIVERY_CLIENT' | 'ADMIN';

export type Language = 'DARIJA' | 'FRENCH' | 'ENGLISH' | 'ARABIC';

export type DriverStatus = 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

export type VehicleType = 'CAR' | 'MOTORCYCLE' | 'VAN' | 'TAXI';

export type AuthMethod = 'SMS' | 'WHATSAPP' | 'CALL';

export interface EmergencyContact {
  name: string;
  phone: string;
}

export interface Hotspot {
  id: string;
  lat: number;
  lng: number;
  intensity: number;
  label: string;
}

export interface ServicePoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: string;
}

export interface RideHistoryEntry {
  id: string;
  date: number;
  amount: number;
  platformFee: number;
  pickup: string;
  destination: string;
  status: RideStatus;
  paymentMethod: 'CASH' | 'WALLET';
}

export interface AdminCommission {
  id: string;
  rideId: string;
  driverId: string;
  amount: number;
  collected: boolean;
  timestamp: number;
  paymentMethod: 'COD' | 'WALLET';
  driverName?: string;
  grossFare?: number;
}

export interface Transaction {
  id: string;
  type: 'WITHDRAWAL' | 'REFILL' | 'COMMISSION_DEBT' | 'EARNINGS' | 'ADMIN_REVENUE' | 'PENALTY';
  amount: number;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  date: number;
  description: string;
}

export interface AdminProfile {
  uid: string;
  name: string;
  email: string;
  permissions: string[];
}

export interface RoadReport {
  id: string;
  type: 'POLICE' | 'POTHOLE' | 'TRAFFIC' | 'CONSTRUCTION' | 'WEATHER';
  lat: number;
  lng: number;
  timestamp: number;
  reporterName: string;
}

export type RideType = 
  | 'GO_ECONOMY' | 'GO_PREMIUM' | 'GO_TAXI' | 'GO_LUXURY' 
  | 'GO_GRAND_TAXI' | 'GO_INTERCITY' | 'GO_AIRPORT'
  | 'GO2MOTO' | 'GO2COURIER_MOTO' | 'GO_COURIER' | 'GO2COURIER';

export type RideStatus = 
  | 'SEARCHING' 
  | 'OFFERED'
  | 'PENDING' 
  | 'ACCEPTED' 
  | 'HEADING_TO_STORE' 
  | 'ARRIVED_AT_STORE' 
  | 'PICKING_UP' 
  | 'PICKED_UP' 
  | 'HEADING_TO_CLIENT' 
  | 'ARRIVED' 
  | 'COMPLETED' 
  | 'CANCELLED'
  | 'TIMED_OUT'
  | 'NO_DRIVERS';

export type MoroccanBank = 'Attijariwafa Bank' | 'Banque Populaire' | 'BMCE Bank' | 'CIH Bank' | 'BMCI' | 'Crédit du Maroc' | 'Société Générale' | 'Al Barid Bank';
export const MOROCCAN_BANKS: MoroccanBank[] = ['Attijariwafa Bank', 'Banque Populaire', 'BMCE Bank', 'CIH Bank', 'BMCI', 'Crédit du Maroc', 'Société Générale', 'Al Barid Bank'];

export interface BankAccount {
  bankName: MoroccanBank;
  accountHolder: string;
  rib: string;
  preferredMethod: 'BANK' | 'CARD';
  cardNumber?: string;
}

export interface VerificationStatus {
  license: 'VERIFIED' | 'REJECTED' | 'PENDING' | 'MISSING';
  licenseBack: 'VERIFIED' | 'REJECTED' | 'PENDING' | 'MISSING';
  cinFront: 'VERIFIED' | 'REJECTED' | 'PENDING' | 'MISSING';
  cinBack: 'VERIFIED' | 'REJECTED' | 'PENDING' | 'MISSING';
  selfie: 'VERIFIED' | 'REJECTED' | 'PENDING' | 'MISSING';
  insurance: 'VERIFIED' | 'REJECTED' | 'PENDING' | 'MISSING';
  registration: 'VERIFIED' | 'REJECTED' | 'PENDING' | 'MISSING';
  inspection: 'VERIFIED' | 'REJECTED' | 'PENDING' | 'MISSING';
  helmet?: 'VERIFIED' | 'REJECTED' | 'PENDING' | 'MISSING';
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  passengerName: string;
  timestamp: number;
}

export interface MaintenanceRecord {
  id: string;
  type: string;
  date: string;
  mileage: number;
  cost: number;
}

export interface FuelLog {
  id: string;
  amount: number;
  price: number;
  timestamp: number;
}

export interface VehicleDetails {
  type: VehicleType;
  brand: string;
  model: string;
  year: number;
  color: string;
  plate: string;
  seats: number;
  hasAC: boolean;
  fuelConsumption?: number; // Liters per 100km
}

export interface RideRequest {
  id: string;
  passengerId: string;
  driverId?: string;
  pickup: string;
  destination: string;
  type: RideType;
  fare: number;
  platformFee: number;
  peakPay?: number;
  paymentMethod: 'CASH' | 'WALLET';
  status: RideStatus;
  createdAt: number;
  driverEarnings?: number;
  platformRevenue?: number;
  cancelledBy?: Role;
  cancelReason?: string;
  pickupCode?: string;
  isMedinaPickup?: boolean;
  suggestedGate?: string;
  dispatchExpiresAt?: number;
  driverQueue?: string[];
  currentDriverIndex?: number;
  seatsRequested?: number;
  isTouristTour?: boolean;
  estimatedDistanceKm?: number;
  estimatedFuelLiters?: number;
  packageDetails?: {
    storeName?: string;
    isShoppingTask?: boolean;
    shoppingList?: string;
    itemsCost?: number;
  };
}

export interface DriverProfile {
  id: string;
  name: string;
  phoneNumber: string;
  photoUrl: string;
  status: DriverStatus;
  isAvailable: boolean;
  currentLat?: number;
  currentLng?: number;
  vehicle: VehicleDetails;
  rating: number;
  totalRides: number;
  digitalBalance: number; 
  dailyEarnings: number; 
  dailyGoal: number;
  maintenance: MaintenanceRecord[];
  fuelLogs: FuelLog[];
  isLuxuryQualified: boolean;
  verification: VerificationStatus;
  documents: {
    cinFrontUrl?: string;
    cinBackUrl?: string;
    licenseFrontUrl?: string;
    licenseBackUrl?: string;
    selfieUrl?: string;
    insuranceUrl?: string;
    registrationUrl?: string;
    inspectionUrl?: string;
    helmetUrl?: string;
  };
  bankAccount?: BankAccount;
  birthDate: string;
  experienceYears: number;
  reviews: Review[];
  emergencyContact: EmergencyContact;
  creditBalance: number;
  withdrawableBalance: number;
  totalPlatformFeesPaid: number;
  payoutHistory: Transaction[];
  cancelCount: number;
  flaggedUntil: number;
  lastCancelReset: number;
}

export interface PassengerProfile {
  name: string;
  phoneNumber: string;
  emergencyContact: EmergencyContact;
  preferredDrivers: string[];
  favoriteLocations: { label: string; address: string }[];
  totalRides: number;
  rating: number;
  cancelCount: number;
  flaggedUntil: number;
  lastCancelReset: number;
}

export interface ChatMessage {
  id: string;
  senderRole: Role;
  text?: string;
  voiceUrl?: string;
  timestamp: number;
}

export interface AuthState {
  isAuthenticated: boolean;
  role: Role | null;
  phoneNumber?: string;
}
