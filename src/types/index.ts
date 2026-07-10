export type AIProvider = "openai" | "gemini" | "mock";

export type Severity = "critical" | "high" | "medium" | "low";
export type ScopeStatus = "in_scope" | "out_of_scope" | "ambiguous";
export type MessageSource = "email" | "slack" | "whatsapp" | "call" | "other";

/** A single discrete request extracted from client communications. */
export interface ExtractedRequest {
  id: string;
  text: string;
  source: MessageSource;
  requestedBy?: string;
  quote?: string;
}

/** A classified request compared against the Statement of Work. */
export interface ClassifiedRequest {
  id: string;
  text: string;
  source: MessageSource;
  scope: ScopeStatus;
  severity: Severity;
  reasoning: string;
  estimatedHours: number;
  hourlyRate: number;
  estimatedRevenue: number;
  confidence: number; // 0-100
  category?: string;
}

export interface AnalysisTotals {
  totalRequests: number;
  inScopeCount: number;
  outOfScopeCount: number;
  ambiguousCount: number;
  totalHours: number;
  recoverableRevenue: number;
  averageConfidence: number;
}

export interface ChangeOrderEmail {
  subject: string;
  body: string;
}

export interface AnalysisResult {
  id: string;
  createdAt: string;
  projectName: string;
  clientName: string;
  provider: AIProvider;
  scopeOfWork: string;
  rawMessages: string;
  requests: ClassifiedRequest[];
  totals: AnalysisTotals;
  executiveSummary: string;
  changeOrderEmail: ChangeOrderEmail;
}

export interface AnalyzeRequestBody {
  projectName: string;
  clientName: string;
  scopeOfWork: string;
  messages: string;
  hourlyRate?: number;
  provider?: AIProvider;
  userId?: string;
}

export interface EmailSendRequest {
  to: string;
  cc?: string;
  bcc?: string;
  subject: string;
  body: string;
  attachmentName?: string;
  attachmentBase64?: string;
}

export interface ProvidersStatus {
  openai: boolean;
  gemini: boolean;
  mock: boolean;
  smtp: boolean;
  supabase: boolean;
  defaultHourlyRate: number;
}
