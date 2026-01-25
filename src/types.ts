/**
 * Shared types for @convex-dev/feedback
 */

/**
 * Bug report document type
 * Note: _id is typed as string for portability. Use your app's Id type for full typing.
 */
export interface BugReport {
  _id: string;
  _creationTime: number;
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
