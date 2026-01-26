/**
 * Feedback Email Notifications
 *
 * Sends email notifications using Resend when feedback is analyzed.
 * - Reporter receives a thank-you email with summary
 * - Team members receive full analysis report
 */

import { v } from "convex/values";
import { internalAction, internalQuery } from "../_generated/server";
import { internal } from "../_generated/api";
import { Resend } from "resend";
import type { FeedbackType } from "../schema";

// Feedback type labels for display
const feedbackTypeLabels: Record<string, string> = {
  feature_request: "Feature Request",
  change_request: "Change Request",
  general: "General Feedback",
};

// Priority labels and colors
const priorityConfig: Record<string, { label: string; color: string }> = {
  nice_to_have: { label: "Nice to Have", color: "#22c55e" },
  important: { label: "Important", color: "#f59e0b" },
  critical: { label: "Critical", color: "#ef4444" },
};

// Effort labels
const effortLabels: Record<string, string> = {
  low: "Low (< 1 week)",
  medium: "Medium (1-4 weeks)",
  high: "High (> 4 weeks)",
};

// ============================================================================
// Internal Queries
// ============================================================================

/**
 * Get full feedback data for email
 */
export const getFeedbackForEmail = internalQuery({
  args: {
    feedbackId: v.id("feedback"),
  },
  returns: v.union(
    v.object({
      _id: v.id("feedback"),
      type: v.string(),
      title: v.string(),
      description: v.string(),
      priority: v.string(),
      status: v.string(),
      reporterName: v.string(),
      reporterEmail: v.string(),
      url: v.string(),
      createdAt: v.number(),
    }),
    v.null()
  ),
  handler: async (ctx, args) => {
    const feedback = await ctx.db.get(args.feedbackId);
    if (!feedback) {
      return null;
    }
    return {
      _id: feedback._id,
      type: feedback.type,
      title: feedback.title,
      description: feedback.description,
      priority: feedback.priority,
      status: feedback.status,
      reporterName: feedback.reporterName,
      reporterEmail: feedback.reporterEmail,
      url: feedback.url,
      createdAt: feedback.createdAt,
    };
  },
});

// ============================================================================
// Email Templates
// ============================================================================

function generateReporterEmailHtml(feedback: {
  title: string;
  type: string;
  summary: string;
  reporterName: string;
}): string {
  const typeLabel = feedbackTypeLabels[feedback.type] || feedback.type;
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Thank You for Your Feedback</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 24px;">Thank You for Your Feedback!</h1>
  </div>
  
  <div style="background: #f8f9fa; padding: 30px; border: 1px solid #e9ecef; border-top: none; border-radius: 0 0 10px 10px;">
    <p style="margin-top: 0;">Hi ${feedback.reporterName},</p>
    
    <p>Thank you for submitting your ${typeLabel.toLowerCase()}. We've received it and our team has already started reviewing it.</p>
    
    <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #667eea; margin: 20px 0;">
      <h3 style="margin: 0 0 10px 0; color: #667eea;">${feedback.title}</h3>
      <p style="margin: 0; color: #666;">${feedback.summary}</p>
    </div>
    
    <p>We appreciate you taking the time to share your thoughts with us. Your feedback helps us improve and prioritize what matters most to our users.</p>
    
    <p>We'll keep you updated on the progress of your submission.</p>
    
    <p style="margin-bottom: 0;">Best regards,<br><strong>The Support Team</strong></p>
  </div>
  
  <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
    <p>This is an automated message. Please do not reply directly to this email.</p>
  </div>
</body>
</html>
`;
}

function generateTeamEmailHtml(
  feedback: {
    title: string;
    type: string;
    description: string;
    priority: string;
    reporterName: string;
    reporterEmail: string;
    url: string;
    createdAt: number;
  },
  analysis: {
    summary: string;
    impactAnalysis: string;
    actionItems: string[];
    estimatedEffort: string;
    suggestedPriority: string;
  }
): string {
  const typeLabel = feedbackTypeLabels[feedback.type] || feedback.type;
  const priorityInfo = priorityConfig[analysis.suggestedPriority] || priorityConfig.important;
  const effortLabel = effortLabels[analysis.estimatedEffort] || analysis.estimatedEffort;
  const submittedDate = new Date(feedback.createdAt).toLocaleString();
  
  const actionItemsHtml = analysis.actionItems
    .map((item) => `<li style="margin-bottom: 8px;">${item}</li>`)
    .join("");
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Feedback Analysis</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 700px; margin: 0 auto; padding: 20px; background: #f5f5f5;">
  <div style="background: white; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); overflow: hidden;">
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 25px 30px;">
      <h1 style="color: white; margin: 0; font-size: 22px;">New ${typeLabel} Received</h1>
      <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 14px;">AI-Analyzed Feedback Report</p>
    </div>
    
    <!-- Content -->
    <div style="padding: 30px;">
      <!-- Title & Priority Badge -->
      <div style="margin-bottom: 25px;">
        <h2 style="margin: 0 0 10px 0; color: #1a1a2e;">${feedback.title}</h2>
        <span style="display: inline-block; background: ${priorityInfo.color}; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600;">
          ${priorityInfo.label} Priority
        </span>
        <span style="display: inline-block; background: #e0e7ff; color: #4338ca; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; margin-left: 8px;">
          ${effortLabel}
        </span>
      </div>
      
      <!-- AI Summary -->
      <div style="background: #f0f4ff; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 10px 0; color: #4338ca; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">📋 AI Summary</h3>
        <p style="margin: 0; color: #333;">${analysis.summary}</p>
      </div>
      
      <!-- Impact Analysis -->
      <div style="background: #fff7ed; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 10px 0; color: #c2410c; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">⚡ Impact Analysis</h3>
        <p style="margin: 0; color: #333;">${analysis.impactAnalysis}</p>
      </div>
      
      <!-- Action Items -->
      <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 15px 0; color: #166534; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">✅ Suggested Action Items</h3>
        <ol style="margin: 0; padding-left: 20px; color: #333;">
          ${actionItemsHtml}
        </ol>
      </div>
      
      <!-- Original Feedback -->
      <div style="border: 1px solid #e5e7eb; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">📝 Original Feedback</h3>
        <p style="margin: 0; color: #333; white-space: pre-wrap;">${feedback.description}</p>
      </div>
      
      <!-- Reporter Info -->
      <div style="background: #f9fafb; padding: 15px 20px; border-radius: 8px; font-size: 14px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 5px 0; color: #6b7280;"><strong>Reporter:</strong></td>
            <td style="padding: 5px 0;">${feedback.reporterName}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: #6b7280;"><strong>Email:</strong></td>
            <td style="padding: 5px 0;"><a href="mailto:${feedback.reporterEmail}" style="color: #4338ca;">${feedback.reporterEmail}</a></td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: #6b7280;"><strong>Submitted:</strong></td>
            <td style="padding: 5px 0;">${submittedDate}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: #6b7280;"><strong>Page URL:</strong></td>
            <td style="padding: 5px 0;"><a href="${feedback.url}" style="color: #4338ca; word-break: break-all;">${feedback.url}</a></td>
          </tr>
        </table>
      </div>
    </div>
  </div>
  
  <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
    <p>This analysis was generated by AI. Please review and verify before taking action.</p>
  </div>
</body>
</html>
`;
}

function generateSimpleTeamEmailHtml(feedback: {
  title: string;
  type: string;
  description: string;
  priority: string;
  reporterName: string;
  reporterEmail: string;
  url: string;
  createdAt: number;
}): string {
  const typeLabel = feedbackTypeLabels[feedback.type] || feedback.type;
  const priorityInfo = priorityConfig[feedback.priority] || priorityConfig.important;
  const submittedDate = new Date(feedback.createdAt).toLocaleString();

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Feedback</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 700px; margin: 0 auto; padding: 20px; background: #f5f5f5;">
  <div style="background: white; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); overflow: hidden;">
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 25px 30px;">
      <h1 style="color: white; margin: 0; font-size: 22px;">New ${typeLabel} Received</h1>
    </div>
    
    <div style="padding: 30px;">
      <div style="margin-bottom: 25px;">
        <h2 style="margin: 0 0 10px 0; color: #1a1a2e;">${feedback.title}</h2>
        <span style="display: inline-block; background: ${priorityInfo.color}; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600;">
          ${priorityInfo.label} Priority
        </span>
      </div>
      
      <div style="border: 1px solid #e5e7eb; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">Description</h3>
        <p style="margin: 0; color: #333; white-space: pre-wrap;">${feedback.description}</p>
      </div>
      
      <div style="background: #f9fafb; padding: 15px 20px; border-radius: 8px; font-size: 14px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 5px 0; color: #6b7280;"><strong>Reporter:</strong></td>
            <td style="padding: 5px 0;">${feedback.reporterName} (${feedback.reporterEmail})</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: #6b7280;"><strong>Submitted:</strong></td>
            <td style="padding: 5px 0;">${submittedDate}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: #6b7280;"><strong>Page URL:</strong></td>
            <td style="padding: 5px 0;"><a href="${feedback.url}" style="color: #4338ca;">${feedback.url}</a></td>
          </tr>
        </table>
      </div>
    </div>
  </div>
</body>
</html>
`;
}

// ============================================================================
// Email Sending Action
// ============================================================================

/**
 * Send feedback notifications to reporter and team.
 */
export const sendFeedbackNotifications = internalAction({
  args: {
    feedbackId: v.id("feedback"),
    analysis: v.union(
      v.object({
        summary: v.string(),
        impactAnalysis: v.string(),
        actionItems: v.array(v.string()),
        estimatedEffort: v.string(),
        suggestedPriority: v.string(),
      }),
      v.null()
    ),
    // Optional API keys - passed from parent app since components don't inherit env vars
    resendApiKey: v.optional(v.string()),
    resendFromEmail: v.optional(v.string()),
  },
  returns: v.object({
    success: v.boolean(),
    reporterEmailSent: v.boolean(),
    teamEmailsSent: v.number(),
    error: v.optional(v.string()),
  }),
  handler: async (
    ctx,
    args
  ): Promise<{
    success: boolean;
    reporterEmailSent: boolean;
    teamEmailsSent: number;
    error?: string;
  }> => {
    // Check for Resend API key - prefer args (from parent app), fallback to env
    const resendApiKey = args.resendApiKey || process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      console.warn("RESEND_API_KEY not configured. Skipping email notifications.");
      return {
        success: false,
        reporterEmailSent: false,
        teamEmailsSent: 0,
        error: "RESEND_API_KEY not configured",
      };
    }

    const resend = new Resend(resendApiKey);
    const fromEmail = args.resendFromEmail || process.env.RESEND_FROM_EMAIL || "feedback@resend.dev";

    // Get feedback data
    const feedback = await ctx.runQuery(internal.emails.feedbackEmails.getFeedbackForEmail, {
      feedbackId: args.feedbackId,
    });

    if (!feedback) {
      return {
        success: false,
        reporterEmailSent: false,
        teamEmailsSent: 0,
        error: "Feedback not found",
      };
    }

    let reporterEmailSent = false;
    let teamEmailsSent = 0;

    // Send email to reporter
    try {
      const summary = args.analysis?.summary || "We are reviewing your feedback.";
      const reporterHtml = generateReporterEmailHtml({
        title: feedback.title,
        type: feedback.type,
        summary,
        reporterName: feedback.reporterName,
      });

      await resend.emails.send({
        from: fromEmail,
        to: [feedback.reporterEmail],
        subject: `Thank you for your feedback: ${feedback.title}`,
        html: reporterHtml,
      });

      reporterEmailSent = true;
      console.log(`Reporter email sent to ${feedback.reporterEmail}`);
    } catch (error) {
      console.error("Failed to send reporter email:", error);
    }

    // Get teams for this feedback type
    const teams = await ctx.runQuery(internal.supportTeams.getTeamsForFeedbackType, {
      feedbackType: feedback.type as FeedbackType,
    });

    // Generate team email HTML
    const teamHtml = args.analysis
      ? generateTeamEmailHtml(
          {
            title: feedback.title,
            type: feedback.type,
            description: feedback.description,
            priority: feedback.priority,
            reporterName: feedback.reporterName,
            reporterEmail: feedback.reporterEmail,
            url: feedback.url,
            createdAt: feedback.createdAt,
          },
          args.analysis
        )
      : generateSimpleTeamEmailHtml({
          title: feedback.title,
          type: feedback.type,
          description: feedback.description,
          priority: feedback.priority,
          reporterName: feedback.reporterName,
          reporterEmail: feedback.reporterEmail,
          url: feedback.url,
          createdAt: feedback.createdAt,
        });

    const typeLabel = feedbackTypeLabels[feedback.type] || feedback.type;

    // Send email to all team members from all matching teams
    for (const team of teams) {
      if (team.isActive && team.memberEmails.length > 0) {
        for (const email of team.memberEmails) {
          try {
            await resend.emails.send({
              from: fromEmail,
              to: [email],
              subject: `[${typeLabel}] ${feedback.title}${args.analysis ? " - AI Analysis" : ""}`,
              html: teamHtml,
            });
            teamEmailsSent++;
            console.log(`Team email sent to ${email}`);
          } catch (error) {
            console.error(`Failed to send team email to ${email}:`, error);
          }
        }
      }
    }

    if (teams.length === 0) {
      console.log(`No teams configured for feedback type: ${feedback.type}`);
    }

    return {
      success: true,
      reporterEmailSent,
      teamEmailsSent,
    };
  },
});
