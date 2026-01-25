/**
 * @convex-dev/feedback
 *
 * Bug reports and feedback collection component for Convex applications.
 *
 * ## Installation
 *
 * ```bash
 * npm install @convex-dev/feedback
 * ```
 *
 * ## Setup
 *
 * 1. Add the component to your `convex/convex.config.ts`:
 *
 * ```typescript
 * import { defineApp } from "convex/server";
 * import feedback from "@convex-dev/feedback/convex.config";
 *
 * const app = defineApp();
 * app.use(feedback);
 * export default app;
 * ```
 *
 * 2. Set required environment variables in your Convex dashboard:
 * - `OPENROUTER_API_KEY` - For AI analysis (optional)
 * - `RESEND_API_KEY` - For email notifications (optional)
 * - `RESEND_FROM_EMAIL` - From address for emails (optional)
 *
 * ## Usage
 *
 * ### Convex Functions
 *
 * The component exposes these functions through `api.feedback`:
 *
 * - `api.feedback.bugReports.create` - Create a bug report
 * - `api.feedback.bugReports.list` - List bug reports
 * - `api.feedback.bugReports.get` - Get a bug report by ID
 * - `api.feedback.bugReports.updateStatus` - Update bug report status
 * - `api.feedback.bugReports.archive` - Archive a bug report
 * - `api.feedback.bugReports.unarchive` - Unarchive a bug report
 *
 * - `api.feedback.feedback.create` - Create feedback
 * - `api.feedback.feedback.list` - List feedback
 * - `api.feedback.feedback.get` - Get feedback by ID
 * - `api.feedback.feedback.updateStatus` - Update feedback status
 *
 * - `api.feedback.supportTeams.list` - List support teams
 * - `api.feedback.supportTeams.create` - Create a support team
 * - `api.feedback.supportTeams.update` - Update a support team
 *
 * ### React Components
 *
 * Import from `@convex-dev/feedback/react`:
 *
 * ```tsx
 * import { BugReportProvider, BugReportButton } from '@convex-dev/feedback/react';
 * ```
 *
 * @module
 */

// Type definitions
export type BugSeverity = 'low' | 'medium' | 'high' | 'critical';
export type BugStatus = 'open' | 'in-progress' | 'resolved' | 'closed';
export type FeedbackType = 'feature_request' | 'change_request' | 'general';
export type FeedbackPriority = 'nice_to_have' | 'important' | 'critical';
export type FeedbackStatus = 'open' | 'under_review' | 'planned' | 'in_progress' | 'completed' | 'declined';
export type ReporterType = 'staff' | 'customer';
export type Effort = 'low' | 'medium' | 'high';

// Export document types
export type {
  BugReport,
  Feedback,
  SupportTeam,
} from './types';
