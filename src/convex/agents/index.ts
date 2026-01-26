/**
 * Agent exports for the feedback component.
 *
 * This file exports public actions that can be called from the parent app.
 */

// Re-export all interview agent functions (public actions and queries)
export {
  startBugInterview,
  startFeedbackInterview,
  continueInterview,
  getSessionByThread,
} from "./feedbackInterviewAgent";

// Export public processing actions (for parent app to call with API keys)
export { processBugReportPublic } from "./bugReportAgent";
export { processFeedbackPublic } from "./feedbackAgent";

// Note: createSession and updateSession are internalMutation and cannot be re-exported here.
// They are accessed via internal.agents.feedbackInterviewAgent.* within the component.
