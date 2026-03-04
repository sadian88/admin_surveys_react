// ─── Auth ──────────────────────────────────────────────────────────────────

export interface AdminUser {
  id: number;
  username: string;
  role: string;
}

export interface LoginPayload {
  username: string;
  pass: string;
}

export interface LoginResponse {
  access_token: string;
  user: AdminUser;
}

// ─── Dashboard ─────────────────────────────────────────────────────────────

export interface DashboardStats {
  totalStudents: number;
  activeNfcs: number;
  attendanceToday: number;
  avgSurveyProgress: number;
  attendanceRate: number;
}

// ─── Survey ────────────────────────────────────────────────────────────────

export type SurveyQuestionType =
  | 'rating'
  | 'radio'
  | 'select'
  | 'checkbox'
  | 'text'
  | 'email'
  | 'date'
  | 'number'
  | 'textarea'
  | 'file'
  | 'signature';

export interface SurveyOption {
  label: string;
  value: string;
}

export interface SurveyQuestionDependency {
  parentQuestionId: string;
  triggerValue: string;
}

export interface SurveyQuestion {
  id: string;
  label: string;
  type: SurveyQuestionType;
  required?: boolean;
  placeholder?: string;
  options?: SurveyOption[];
  min?: number;
  max?: number;
  step?: number;
  dependency?: SurveyQuestionDependency;
}

export interface SurveySection {
  id?: string;
  title: string;
  questions: SurveyQuestion[];
}

export interface SurveyConfig {
  title?: string;
  description?: string;
  sections: SurveySection[];
}

export interface Survey {
  id: number;
  title: string;
  config: SurveyConfig;
  isActive: boolean;
  createdAt: string;
}

export interface SurveyResponse {
  id: number;
  attendeeId: number;
  surveyId: number;
  answers: Record<string, unknown>;
  isCompleted: boolean;
  updatedAt: string;
  attendee?: Attendee;
}

// ─── Registration ──────────────────────────────────────────────────────────

export type DocumentType = 'IDENTIDAD' | 'CEDULA' | 'PASAPORTE' | 'PEP';
export type GenderType = 'FEMENINO' | 'MASCULINO' | 'OTRO';

export interface Registration {
  id: number;
  firstName: string;
  middleName?: string;
  lastName: string;
  nationality: string;
  birthDate: string;
  documentType: DocumentType;
  documentNumber: string;
  gender?: GenderType;
  age?: number;
  address?: string;
  phonePrimary: string;
  phoneSecondary?: string;
  email?: string;
  ventureName: string;
  createdAt: string;
  updatedAt: string;
}

export type RegistrationPayload = Omit<Registration, 'id' | 'createdAt' | 'updatedAt'>;

// ─── Attendee ──────────────────────────────────────────────────────────────

export type NfcStatus = 'ACTIVE' | 'INACTIVE';

export interface Attendee {
  id: number;
  documentNumber: string;
  fullName: string;
  nfcUid?: string;
  nfcStatus: NfcStatus;
  surveyProgress: number;
  createdAt: string;
}

// ─── Course ────────────────────────────────────────────────────────────────

export interface Course {
  id: number;
  name: string;
  description?: string;
  courseDate: string;
  isActive: boolean;
}

export interface CoursePayload {
  name: string;
  description?: string;
  courseDate: string;
}
