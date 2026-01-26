/**
 * @convex-dev/feedback - Convex Functions
 *
 * Export all Convex functions for use by the component.
 */

// Re-export all public functions
export * as bugReports from './bugReports';
export * as feedback from './feedback';
export * as supportTeams from './supportTeams';
export * as inputRequests from './inputRequests';
export * as agents from './agents';
export * as apiKeys from './apiKeys';
export * as prompts from './prompts';

// Export HTTP route registration helper
export { registerFeedbackRoutes, type RegisterFeedbackRoutesOptions } from './http';

// Re-export schema types and validators
export {
  bugSeverityValidator,
  bugStatusValidator,
  feedbackTypeValidator,
  feedbackPriorityValidator,
  feedbackStatusValidator,
  reporterTypeValidator,
  effortValidator,
  counterTypeValidator,
  type BugSeverity,
  type BugStatus,
  type FeedbackType,
  type FeedbackPriority,
  type FeedbackStatus,
  type ReporterType,
  type Effort,
  type CounterType,
} from './schema';

// Re-export prompt template type
export type { PromptTemplate } from './prompts';
export { promptTemplateValidator } from './prompts';
