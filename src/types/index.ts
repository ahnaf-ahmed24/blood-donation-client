export type Role = "donor" | "volunteer" | "admin";
export type UserStatus = "active" | "blocked";
export type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export const DONATION_STATUSES: DonationStatus[] = [
  "pending",
  "inprogress",
  "done",
  "canceled",
];

export interface Profile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  role: Role;
  status: UserStatus;
  createdAt?: string;
}

export interface DonationRequest {
  id: string;
  createdBy: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddressLine: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: DonationStatus;
  donorName: string;
  donorEmail: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserRow {
  id: string;
  avatar: string;
  email: string;
  name: string;
  role: Role;
  status: UserStatus;
  bloodGroup: string;
  district: string;
  upazila: string;
  createdAt: string;
}

export interface DonorResult {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  role: Role;
}

export interface Funding {
  id: string;
  userName: string;
  userEmail: string;
  amount: number;
  currency: string;
  status: string;
  fundingDate: string;
  paymentMethod: "stripe" | "demo";
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  totalAmount?: number;
  stripeConfigured?: boolean;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data?: T;
  meta?: PageMeta & Record<string, unknown>;
}

export interface ChartBucket {
  label: string;
  count: number;
}

export interface AdminStats {
  totals: {
    users: number;
    donors: number;
    volunteers: number;
    admins: number;
    blockedUsers: number;
    funding: number;
    donationRequests: number;
    pending: number;
    inprogress: number;
    done: number;
    canceled: number;
  };
  charts: {
    requestsDaily: ChartBucket[];
    requestsWeekly: ChartBucket[];
    requestsMonthly: ChartBucket[];
    statusDistribution: { name: string; value: number }[];
    bloodGroupDistribution: { name: string; count: number }[];
    fundingMonthly: { label: string; amount: number }[];
  };
}

export interface CheckoutSession {
  mode: "stripe" | "demo";
  amount: number;
  currency: string;
  clientSecret?: string;
  paymentIntentId?: string;
  publishableKey?: string;
  notice?: string;
}

export interface ChatReply {
  reply: string;
  source: "ai" | "knowledge";
  disclaimer: string;
}
