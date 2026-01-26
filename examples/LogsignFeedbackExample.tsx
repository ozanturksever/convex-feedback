/**
 * Example: Configuring BugReportButton with AI Interview for Logsign SIEM
 *
 * This example shows how to configure the convex-feedback package with
 * application-specific context to help the AI interviewer ask better,
 * domain-relevant questions.
 *
 * Copy and adapt this configuration for your own application.
 */

import { BugReportProvider, BugReportButton } from '@fatagnus/convex-feedback/react';
import type { InterviewContext } from '@fatagnus/convex-feedback';
import { api } from '../../../convex/_generated/api';

// =============================================================================
// Interview Context Configuration
// =============================================================================

/**
 * Logsign-specific interview context.
 * This helps the AI interviewer understand your application and ask
 * more relevant questions during bug reports and feedback sessions.
 */
export const logsignInterviewContext: InterviewContext = {
  // Application identity
  appName: 'Logsign SIEM',
  appDescription:
    'Logsign is a Security Information and Event Management (SIEM) platform ' +
    'that provides real-time monitoring, health check agents, threat detection, ' +
    'CRM for sales teams, license management, and a customer support portal.',

  // Feature areas - helps the AI ask "Which area were you working in?"
  featureAreas: [
    {
      name: 'Support',
      description: 'Ticket management, bug reports, knowledge base, and customer portal',
    },
    {
      name: 'Ops Center',
      description:
        'Real-time monitoring of organizations, clusters, machines, and health checks',
    },
    {
      name: 'CRM',
      description: 'Sales pipeline, deals, contacts, organizations, and activities',
    },
    {
      name: 'Business Platform',
      description: 'Organizations, partners, products, offers, pricing, and licenses',
    },
    {
      name: 'License Server',
      description: 'Serial management, license activation, partner management, and telemetry',
    },
    {
      name: 'Research',
      description: 'AI-powered integration research and documentation generation',
    },
    {
      name: 'DevOps Agent',
      description: 'AI assistant for DevOps troubleshooting and automation',
    },
    {
      name: 'Edge Agents',
      description: 'Remote health check agents, edge keys, and relay management',
    },
    {
      name: 'Admin',
      description: 'User management, role assignments, and system configuration',
    },
    {
      name: 'Customer Portal',
      description: 'Customer-facing ticket submission and knowledge base access',
    },
  ],

  // Known issues - helps detect duplicates and direct users to existing solutions
  knownIssues: [
    {
      title: 'Health check agent connection timeout',
      description:
        'Edge agents may show "disconnected" if the NATS connection is interrupted. ' +
        'Try restarting the agent or checking network connectivity.',
    },
    {
      title: 'License activation fails with "Invalid serial"',
      description:
        'Ensure the serial number is entered without spaces and matches the format ' +
        'provided in your purchase confirmation.',
    },
    {
      title: 'Dashboard charts not loading',
      description:
        'Charts may fail to load if data is still being aggregated. ' +
        'Wait a few minutes or check if the Convex backend is healthy.',
    },
  ],

  // Custom questions for deeper understanding
  customQuestions: {
    bug: [
      'Were you working with a specific customer organization or cluster?',
      'Did this issue start after a recent update or configuration change?',
      'Are other team members experiencing the same issue?',
    ],
    feedback: [
      'How would this improvement help your daily workflow?',
      'Have you seen this feature implemented well in other tools?',
      'Would this be useful for customers using the portal as well?',
    ],
  },

  // Additional context for the AI
  additionalInstructions:
    'Logsign users are typically security analysts, IT administrators, and sales teams. ' +
    'They may be reporting issues related to real-time data not updating, ' +
    'integration problems with third-party SIEM sources, or UI/UX improvements. ' +
    'For bug reports, always try to understand the data flow: ' +
    'is the issue with data ingestion, processing, or display? ' +
    'For feedback, consider whether the request applies to staff users, ' +
    'customer portal users, or both.',
};

// =============================================================================
// Example Component: Staff Layout with Feedback
// =============================================================================

interface LogsignFeedbackExampleProps {
  /** Current user session */
  session: {
    user: {
      id: string;
      email: string;
      name: string;
      role: string;
    };
  } | null;
  /** Child components to render */
  children: React.ReactNode;
}

/**
 * Example layout component showing full BugReportButton configuration
 * with AI interview mode enabled for the Logsign application.
 */
export function LogsignFeedbackExample({ session, children }: LogsignFeedbackExampleProps) {
  // Build reporter info from session
  const reporterInfo = {
    reporterType: 'staff' as const,
    reporterId: session?.user?.id ?? 'unknown',
    reporterEmail: session?.user?.email ?? 'unknown@example.com',
    reporterName: session?.user?.name ?? 'Unknown User',
  };

  return (
    <BugReportProvider>
      {/* Your app content */}
      {children}

      {/* Bug Report / Feedback Button with AI Interview */}
      <BugReportButton
        // Reporter information
        {...reporterInfo}
        // Bug report API endpoints
        bugReportApi={{
          create: api.feedbackPublic.createBugReport,
          generateUploadUrl: api.feedbackPublic.generateBugReportUploadUrl,
        }}
        // Feedback API endpoints
        feedbackApi={{
          create: api.feedbackPublic.createFeedback,
          generateUploadUrl: api.feedbackPublic.generateFeedbackUploadUrl,
        }}
        // Interview API endpoints (required for AI interview mode)
        interviewApi={{
          startBugInterview: api.feedback.agents.feedbackInterviewAgent.startBugInterview,
          startFeedbackInterview: api.feedback.agents.feedbackInterviewAgent.startFeedbackInterview,
          continueInterview: api.feedback.agents.feedbackInterviewAgent.continueInterview,
          getPendingForThread: api.feedback.inputRequests.getPendingForThread,
          getSessionByThread: api.feedback.agents.feedbackInterviewAgent.getSessionByThread,
        }}
        // Enable AI interview mode
        enableInterview={true}
        // Default to interview mode (users can toggle to quick form)
        defaultMode="interview"
        // Pass application-specific context
        interviewContext={logsignInterviewContext}
        // UI customization
        position={{ bottom: 20, right: 20 }}
        buttonColor="red"
        showFeedback={true}
        // Event handlers
        onSuccess={(type) => {
          console.log(`${type} submitted successfully`);
          // You could show a toast notification here
        }}
        onError={(error, type) => {
          console.error(`Failed to submit ${type}:`, error);
          // You could show an error notification here
        }}
      />
    </BugReportProvider>
  );
}

// =============================================================================
// Example Component: Customer Portal with Feedback
// =============================================================================

interface CustomerPortalFeedbackProps {
  session: {
    user: {
      id: string;
      email: string;
      name: string;
    };
  } | null;
  children: React.ReactNode;
}

/**
 * Example for customer portal - simpler context, customer-focused questions
 */
export function CustomerPortalFeedback({ session, children }: CustomerPortalFeedbackProps) {
  // Customer-specific interview context
  const customerContext: InterviewContext = {
    appName: 'Logsign Support Portal',
    appDescription: 'Customer support portal for submitting tickets and accessing the knowledge base',
    featureAreas: [
      { name: 'Ticket Submission', description: 'Creating and tracking support tickets' },
      { name: 'Knowledge Base', description: 'Self-service documentation and guides' },
      { name: 'Account Settings', description: 'Profile and notification preferences' },
    ],
    customQuestions: {
      bug: [
        'Does this issue prevent you from submitting a support ticket?',
        'What browser and device are you using?',
      ],
      feedback: [
        'What would make the support portal more useful for you?',
        'Are there features from other support portals you wish we had?',
      ],
    },
  };

  const reporterInfo = {
    reporterType: 'customer' as const,
    reporterId: session?.user?.id ?? 'unknown',
    reporterEmail: session?.user?.email ?? 'unknown@example.com',
    reporterName: session?.user?.name ?? 'Unknown User',
  };

  return (
    <BugReportProvider>
      {children}

      <BugReportButton
        {...reporterInfo}
        bugReportApi={{
          create: api.feedbackPublic.createBugReport,
          generateUploadUrl: api.feedbackPublic.generateBugReportUploadUrl,
        }}
        feedbackApi={{
          create: api.feedbackPublic.createFeedback,
          generateUploadUrl: api.feedbackPublic.generateFeedbackUploadUrl,
        }}
        interviewApi={{
          startBugInterview: api.feedback.agents.feedbackInterviewAgent.startBugInterview,
          startFeedbackInterview: api.feedback.agents.feedbackInterviewAgent.startFeedbackInterview,
          continueInterview: api.feedback.agents.feedbackInterviewAgent.continueInterview,
          getPendingForThread: api.feedback.inputRequests.getPendingForThread,
          getSessionByThread: api.feedback.agents.feedbackInterviewAgent.getSessionByThread,
        }}
        enableInterview={true}
        defaultMode="form" // Customers default to quick form, can opt into interview
        interviewContext={customerContext}
        showFeedback={true}
      />
    </BugReportProvider>
  );
}

// =============================================================================
// Minimal Example: Quick Form Only (No Interview)
// =============================================================================

/**
 * If you don't want AI interview mode, simply omit the interview props.
 * The component works exactly as before.
 */
export function MinimalFeedbackExample({ session, children }: LogsignFeedbackExampleProps) {
  return (
    <BugReportProvider>
      {children}

      <BugReportButton
        reporterType="staff"
        reporterId={session?.user?.id ?? 'unknown'}
        reporterEmail={session?.user?.email ?? 'unknown@example.com'}
        reporterName={session?.user?.name ?? 'Unknown User'}
        bugReportApi={{
          create: api.feedbackPublic.createBugReport,
          generateUploadUrl: api.feedbackPublic.generateBugReportUploadUrl,
        }}
        feedbackApi={{
          create: api.feedbackPublic.createFeedback,
          generateUploadUrl: api.feedbackPublic.generateFeedbackUploadUrl,
        }}
        // No interview props = form-only mode
      />
    </BugReportProvider>
  );
}
