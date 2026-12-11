export type Role = "admin" | "consultant" | "viewer";

export type ApplicationStatus = "new" | "accepted" | "rejected";

export type TaxonomyType = "category" | "location" | "position";

export interface User {
  id: number;
  name: string;
  email: string;
  username: string;
  role: Role;
  status: string;
  phone?: string;
}

export interface Application {
  id: number;
  name: string;
  email: string;
  phone: string;
  position: string;
  cvUrl: string;
  message: string;
  type: string;
  status: ApplicationStatus;
  submittedAt: string;
  decidedAt: string | null;
  decisionReason: string | null;
  jobId: number | null;
}

export interface Job {
  id: number;
  title: string;
  description: string;
  picture: string | null;
  categoryId: number | null;
  locationId: number | null;
  positionId: number | null;
  jobDate: string | null;
  status: string;
  createdAt: string;
}

export interface TaxonomyItem {
  id: number;
  label: string;
  type: TaxonomyType;
  usage?: number;
}

export type EnquiryType = "register" | "client" | "enquiry";

export interface Registration {
  id: number;
  name: string;
  email: string;
  phone: string;
  position: string;
  message: string;
  type: EnquiryType | string;
  cvUrl: string;
  createdAt: string;
}

export interface Referral {
  id: number;
  yourName: string;
  friendName: string;
  yourEmail: string;
  friendEmail: string;
  yourPhone: string;
  friendPhone: string;
  position: string;
  cvUrl: string;
  message: string;
  createdAt: string;
}

export interface Testimonial {
  id: number;
  name: string;
  role: string;
  quote: string;
  picture: string | null;
  createdAt: string;
}

export interface ContentBlock {
  id: number;
  title: string;
  body: string;
  type: "candidate" | "clients";
  createdAt: string;
}

export interface DashboardStats {
  totalApplications: number;
  newApplications: number;
  acceptedApplications: number;
  rejectedApplications: number;
  openJobs: number;
  candidates: number;
  organisations: number;
  enquiries: number;
  referrals: number;
  weekly: { label: string; value: number }[];
  topPositions: { label: string; value: number }[];
}

export interface Paged<T> {
  rows: T[];
  total: number;
  page: number;
  perPage: number;
  pages: number;
}
