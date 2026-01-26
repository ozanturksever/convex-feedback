/**
 * Shared types for @convex-dev/feedback
 */

// ===== Interview Context Types =====

/**
 * Feature area definition for context
 */
export interface FeatureArea {
  name: string;
  description?: string;
}

/**
 * Known issue definition for duplicate detection
 */
export interface KnownIssue {
  title: string;
  description?: string;
}

/**
 * Custom questions to ask during interview
 */
export interface CustomQuestions {
  /** Extra questions for bug reports */
  bug?: string[];
  /** Extra questions for feedback */
  feedback?: string[];
}

/**
 * Context to help the AI interviewer ask better questions.
 * Pass this to BugReportButton to customize the interview experience.
 */
export interface InterviewContext {
  /** Application/product name (e.g., "Logsign SIEM") */
  appName?: string;
  /** Brief description of what the app does */
  appDescription?: string;
  /** Feature areas/modules in the app */
  featureAreas?: FeatureArea[];
  /** Known issues or FAQ items to help detect duplicates */
  knownIssues?: KnownIssue[];
  /** Domain-specific questions to include in the interview */
  customQuestions?: CustomQuestions;
  /** Free-form text for any other context the agent should know */
  additionalInstructions?: string;
}

// ===== Input Request Types =====

/**
 * Input request status
 */
export type InputRequestStatus = 'pending' | 'answered' | 'expired' | 'cancelled';

/**
 * Input types supported by the interview agent
 */
export type InputType = 'text' | 'choice' | 'form';

/**
 * Option for choice input type
 */
export interface InputOption {
  label: string;
  value: string;
  description?: string;
}

/**
 * Field for form input type
 */
export interface InputField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'email' | 'textarea';
  required: boolean;
  placeholder?: string;
}

/**
 * Configuration for input requests
 */
export interface InputConfig {
  placeholder?: string;
  multiline?: boolean;
  options?: InputOption[];
  fields?: InputField[];
}

/**
 * Input request document
 */
export interface InputRequest {
  _id: string;
  _creationTime: number;
  threadId: string;
  toolCallId: string;
  status: InputRequestStatus;
  inputType: InputType;
  prompt: string;
  config?: InputConfig;
  response?: string;
  respondedAt?: number;
  agentName: string;
  userId?: string;
  createdAt: number;
  expiresAt?: number;
}

// ===== Interview Message Types =====

/**
 * Role in the interview conversation
 */
export type MessageRole = 'assistant' | 'user';

/**
 * A message in the interview conversation
 */
export interface InterviewMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  inputRequest?: {
    requestId: string;
    inputType: InputType;
    prompt: string;
    config?: InputConfig;
  };
}

/**
 * Generated report from the interview
 */
export interface GeneratedReport {
  title: string;
  description: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  type?: 'feature_request' | 'change_request' | 'general';
  priority?: 'nice_to_have' | 'important' | 'critical';
  featureArea?: string;
  reproductionSteps?: string[];
}

/**
 * Interview state
 */
export interface InterviewState {
  threadId: string;
  messages: InterviewMessage[];
  waitingForInput: boolean;
  pendingRequest?: {
    requestId: string;
    inputType: InputType;
    prompt: string;
    config?: InputConfig;
  };
  isComplete: boolean;
  generatedReport?: GeneratedReport;
}

/**
 * Bug report document type
 * Note: _id is typed as string for portability. Use your app's Id type for full typing.
 */
export interface BugReport {
  _id: string;
  _creationTime: number;
  ticketNumber?: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  isArchived?: boolean;
  reporterType: 'staff' | 'customer';
  reporterId: string;
  reporterEmail: string;
  reporterName: string;
  url: string;
  route?: string;
  browserInfo: string;
  consoleErrors?: string;
  screenshotStorageId?: string;
  viewportWidth: number;
  viewportHeight: number;
  networkState: string;
  // AI Analysis
  aiSummary?: string;
  aiRootCauseAnalysis?: string;
  aiReproductionSteps?: string[];
  aiSuggestedFix?: string;
  aiEstimatedEffort?: 'low' | 'medium' | 'high';
  aiSuggestedSeverity?: 'low' | 'medium' | 'high' | 'critical';
  aiAnalyzedAt?: number;
  aiThreadId?: string;
  notificationsSentAt?: number;
  createdAt: number;
  updatedAt: number;
}

/**
 * Feedback document type
 */
export interface Feedback {
  _id: string;
  _creationTime: number;
  ticketNumber?: string;
  type: 'feature_request' | 'change_request' | 'general';
  title: string;
  description: string;
  priority: 'nice_to_have' | 'important' | 'critical';
  status: 'open' | 'under_review' | 'planned' | 'in_progress' | 'completed' | 'declined';
  isArchived?: boolean;
  reporterType: 'staff' | 'customer';
  reporterId: string;
  reporterEmail: string;
  reporterName: string;
  url: string;
  route?: string;
  browserInfo: string;
  consoleErrors?: string;
  screenshotStorageId?: string;
  viewportWidth: number;
  viewportHeight: number;
  networkState: string;
  // AI Analysis
  aiSummary?: string;
  aiImpactAnalysis?: string;
  aiActionItems?: string[];
  aiEstimatedEffort?: 'low' | 'medium' | 'high';
  aiSuggestedPriority?: 'nice_to_have' | 'important' | 'critical';
  aiAnalyzedAt?: number;
  aiThreadId?: string;
  notificationsSentAt?: number;
  createdAt: number;
  updatedAt: number;
}

/**
 * API Key document type (without the actual key)
 */
export interface ApiKey {
  _id: string;
  keyPrefix: string;
  name: string;
  expiresAt?: number;
  isRevoked: boolean;
  revokedAt?: number;
  createdAt: number;
  isExpired: boolean;
}

/**
 * API Key creation result (includes the full key)
 */
export interface ApiKeyCreated {
  key: string;
  keyPrefix: string;
  name: string;
  expiresAt: number | null;
  createdAt: number;
}

/**
 * Support team document type
 */
export interface SupportTeam {
  _id: string;
  _creationTime: number;
  teamName: string;
  memberEmails: string[];
  feedbackTypes: ('feature_request' | 'change_request' | 'general')[];
  bugReportSeverities: ('low' | 'medium' | 'high' | 'critical')[];
  isActive: boolean;
  createdAt: number;
  updatedAt: number;
}

/**
 * Options for registering feedback HTTP routes
 */
export interface RegisterFeedbackRoutesOptions {
  /**
   * Optional path prefix for all routes (e.g., "/feedback" -> "/feedback/api/items")
   * Default: "" (no prefix)
   */
  pathPrefix?: string;
  
  /**
   * The feedback component reference from the consumer app.
   * Required when using registerFeedbackRoutes from a consumer app.
   * 
   * @example
   * ```typescript
   * import { components } from "./_generated/api";
   * registerFeedbackRoutes(http, { component: components.feedback });
   * ```
   */
  component?: unknown;
}
