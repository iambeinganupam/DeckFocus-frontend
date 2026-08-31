export type UserRole = 'USER' | 'ADMIN';

export type SubmissionStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'REVIEW_COMPLETED'
  | 'REJECTED';

export type ReviewRequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export type PaymentType = 'PREPAID' | 'POSTPAID';

export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface TeamMember {
  name: string;
  email: string;
  mobile: string;
  role?: string;
  is_leader?: boolean;
}

export interface Mentor {
  id: number | string;
  name: string;
  role: string;
  organization: string;
  domain: string;
  avatar_initials?: string;
  avatarInitials?: string;
  avatar_url?: string | null;
  avatarUrl?: string;
  rating: number;
  reviews_count?: number;
  reviewsCount?: number;
  experience: string;
  turnaround_time?: string;
  turnaroundTime?: string;
  specialties: string[];
  bio: string;
  price?: number;
  verified: boolean;
  available: boolean;
  featured?: boolean;
  contact_email?: string | null;
  meeting_link?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface MentorConnection {
  review_request_id: number;
  submission_id: number;
  submission_title: string;
  mentor: Mentor;
  payment_type: string;
  payment_status: string;
  status: string;
  meeting_link?: string | null;
  admin_notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubmissionFile {
  id: number;
  submission_id: number;
  file_name: string;
  file_url: string;
  cloudinary_public_id?: string;
  file_type?: string;
  file_size: number;
  created_at?: string;
}

export interface Review {
  id: number;
  submission_id: number;
  admin_id: number;
  review_request_id?: number;
  rating: number | null;
  feedback: string;
  created_at: string;
}

export interface ReviewRequest {
  id: number;
  submission_id: number;
  admin_id: number;
  mentor_id?: number | null;
  mentor?: Mentor | null;
  payment_type: PaymentType;
  status: ReviewRequestStatus;
  message?: string | null;
  admin_notes?: string | null;
  meeting_link?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface Payment {
  id: number;
  user_id: number;
  review_request_id: number;
  amount: number;
  status: PaymentStatus;
  gateway_order_id?: string;
  gateway_payment_id?: string;
  created_at: string;
}

export interface Submission {
  id: number;
  user_id: number;
  title: string;
  hackathon_name?: string | null;
  description: string;
  objectives?: string | null;
  submission_type: string;
  submission_categories?: string[];
  idea_validation_required?: boolean;
  idea_validation_criteria?: string[];
  idea_validation_notes?: string | null;
  team_members?: TeamMember[];
  demo_url?: string | null;
  github_url?: string | null;
  review_areas?: string[];
  payment_model?: 'PREPAID' | 'POSTPAID' | string;
  status: SubmissionStatus;
  created_at: string;
  updated_at?: string;
  files?: SubmissionFile[];
  review_requests?: ReviewRequest[];
  review?: Review | null;
  payments?: Payment[];
}

export interface AuthTokens {
  access_token: string;
  token_type?: string;
}

export interface RazorpayConfig {
  key_id: string;
}
