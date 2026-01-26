/**
 * Bug Report Email Notifications
 *
 * Sends email notifications using Resend when bug reports are analyzed.
 * - Reporter receives a thank-you email with summary
 * - Team members receive full analysis report
 */

import { v } from "convex/values";
import { internalAction, internalQuery } from "../_generated/server";
import { internal } from "../_generated/api";
import { Resend } from "resend";
import type { BugSeverity } from "../schema";

// Severity labels and colors
const severityConfig: Record<string, { label: string; color: string }> = {
  low: { label: "Low", color: "#22c55e" },
  medium: { label: "Medium", color: "#f59e0b" },
  high: { label: "High", color: "#ea580c" },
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
 * Get full bug report data for email
 */
export const getBugReportForEmail = internalQuery({
  args: {
    reportId: v.id("bugReports"),
  },
  returns: v.union(
    v.object({
      _id: v.id("bugReports"),
      title: v.string(),
      description: v.string(),
      severity: v.string(),
      status: v.string(),
      reporterName: v.string(),
      reporterEmail: v.string(),
      url: v.string(),
      consoleErrors: v.optional(v.string()),
      createdAt: v.number(),
    }),
    v.null()
  ),
  handler: async (ctx, args) => {
    const report = await ctx.db.get(args.reportId);
    if (!report) {
      return null;
    }
    return {
      _id: report._id,
      title: report.title,
      description: report.description,
      severity: report.severity,
      status: report.status,
      reporterName: report.reporterName,
      reporterEmail: report.reporterEmail,
      url: report.url,
      consoleErrors: report.consoleErrors,
      createdAt: report.createdAt,
    };
  },
});

// ============================================================================
// Email Templates
// ============================================================================

function generateReporterEmailHtml(report: {
  title: string;
  summary: string;
  reporterName: string;
}): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Thank You for Your Bug Report</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 30px; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 24px;">Thank You for Your Bug Report!</h1>
  </div>
  
  <div style="background: #f8f9fa; padding: 30px; border: 1px solid #e9ecef; border-top: none; border-radius: 0 0 10px 10px;">
    <p style="margin-top: 0;">Hi ${report.reporterName},</p>
    
    <p>Thank you for reporting this issue. We've received your bug report and our team is already investigating.</p>
    
    <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #ef4444; margin: 20px 0;">
      <h3 style="margin: 0 0 10px 0; color: #ef4444;">${report.title}</h3>
      <p style="margin: 0; color: #666;">${report.summary}</p>
    </div>
    
    <p>We take all bug reports seriously and will work to resolve this issue as quickly as possible. You may receive updates as we make progress.</p>
    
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
  report: {
    title: string;
    description: string;
    severity: string;
    reporterName: string;
    reporterEmail: string;
    url: string;
    consoleErrors?: string;
    createdAt: number;
  },
  analysis: {
    summary: string;
    rootCauseAnalysis: string;
    reproductionSteps: string[];
    suggestedFix: string;
    estimatedEffort: string;
  }
): string {
  const severityInfo = severityConfig[report.severity] || severityConfig.medium;
  const effortLabel = effortLabels[analysis.estimatedEffort] || analysis.estimatedEffort;
  const submittedDate = new Date(report.createdAt).toLocaleString();

  const reproductionStepsHtml = analysis.reproductionSteps
    .map((step) => `<li style="margin-bottom: 8px;">${step}</li>`)
    .join("");

  let consoleErrorsHtml = "";
  if (report.consoleErrors) {
    try {
      const errors = JSON.parse(report.consoleErrors);
      if (Array.isArray(errors) && errors.length > 0) {
        const errorItems = errors
          .slice(0, 10)
          .map(
            (err: { message?: string } | string) =>
              `<li style="margin-bottom: 4px; font-family: monospace; font-size: 12px; word-break: break-all;">${typeof err === 'string' ? err : err.message || JSON.stringify(err)}</li>`
          )
          .join("");
        consoleErrorsHtml = `
      <div style="background: #fef2f2; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 10px 0; color: #991b1b; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">🔴 Console Errors</h3>
        <ul style="margin: 0; padding-left: 20px; color: #333;">
          ${errorItems}
        </ul>
      </div>`;
      }
    } catch {
      // Invalid JSON, skip console errors section
    }
  }

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Bug Report Analysis</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 700px; margin: 0 auto; padding: 20px; background: #f5f5f5;">
  <div style="background: white; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); overflow: hidden;">
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 25px 30px;">
      <h1 style="color: white; margin: 0; font-size: 22px;">New Bug Report Received</h1>
      <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 14px;">AI-Analyzed Bug Report</p>
    </div>
    
    <!-- Content -->
    <div style="padding: 30px;">
      <!-- Title & Severity Badge -->
      <div style="margin-bottom: 25px;">
        <h2 style="margin: 0 0 10px 0; color: #1a1a2e;">${report.title}</h2>
        <span style="display: inline-block; background: ${severityInfo.color}; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600;">
          ${severityInfo.label} Severity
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
      
      <!-- Root Cause Analysis -->
      <div style="background: #fff7ed; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 10px 0; color: #c2410c; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">🔍 Root Cause Analysis</h3>
        <p style="margin: 0; color: #333;">${analysis.rootCauseAnalysis}</p>
      </div>
      
      <!-- Reproduction Steps -->
      <div style="background: #fefce8; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 15px 0; color: #854d0e; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">🔄 Reproduction Steps</h3>
        <ol style="margin: 0; padding-left: 20px; color: #333;">
          ${reproductionStepsHtml}
        </ol>
      </div>
      
      <!-- Suggested Fix -->
      <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 10px 0; color: #166534; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">💡 Suggested Fix</h3>
        <p style="margin: 0; color: #333;">${analysis.suggestedFix}</p>
      </div>
      
      ${consoleErrorsHtml}
      
      <!-- Original Bug Description -->
      <div style="border: 1px solid #e5e7eb; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">📝 Original Bug Description</h3>
        <p style="margin: 0; color: #333; white-space: pre-wrap;">${report.description}</p>
      </div>
      
      <!-- Reporter Info -->
      <div style="background: #f9fafb; padding: 15px 20px; border-radius: 8px; font-size: 14px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 5px 0; color: #6b7280;"><strong>Reporter:</strong></td>
            <td style="padding: 5px 0;">${report.reporterName}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: #6b7280;"><strong>Email:</strong></td>
            <td style="padding: 5px 0;"><a href="mailto:${report.reporterEmail}" style="color: #4338ca;">${report.reporterEmail}</a></td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: #6b7280;"><strong>Submitted:</strong></td>
            <td style="padding: 5px 0;">${submittedDate}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: #6b7280;"><strong>Page URL:</strong></td>
            <td style="padding: 5px 0;"><a href="${report.url}" style="color: #4338ca; word-break: break-all;">${report.url}</a></td>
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

function generateSimpleTeamEmailHtml(report: {
  title: string;
  description: string;
  severity: string;
  reporterName: string;
  reporterEmail: string;
  url: string;
  createdAt: number;
}): string {
  const severityInfo = severityConfig[report.severity] || severityConfig.medium;
  const submittedDate = new Date(report.createdAt).toLocaleString();

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Bug Report</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 700px; margin: 0 auto; padding: 20px; background: #f5f5f5;">
  <div style="background: white; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); overflow: hidden;">
    <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 25px 30px;">
      <h1 style="color: white; margin: 0; font-size: 22px;">New Bug Report Received</h1>
    </div>
    
    <div style="padding: 30px;">
      <div style="margin-bottom: 25px;">
        <h2 style="margin: 0 0 10px 0; color: #1a1a2e;">${report.title}</h2>
        <span style="display: inline-block; background: ${severityInfo.color}; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600;">
          ${severityInfo.label} Severity
        </span>
      </div>
      
      <div style="border: 1px solid #e5e7eb; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">Description</h3>
        <p style="margin: 0; color: #333; white-space: pre-wrap;">${report.description}</p>
      </div>
      
      <div style="background: #f9fafb; padding: 15px 20px; border-radius: 8px; font-size: 14px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 5px 0; color: #6b7280;"><strong>Reporter:</strong></td>
            <td style="padding: 5px 0;">${report.reporterName} (${report.reporterEmail})</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: #6b7280;"><strong>Submitted:</strong></td>
            <td style="padding: 5px 0;">${submittedDate}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: #6b7280;"><strong>Page URL:</strong></td>
            <td style="padding: 5px 0;"><a href="${report.url}" style="color: #4338ca;">${report.url}</a></td>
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
 * Send bug report notifications to reporter and team.
 */
export const sendBugReportNotifications = internalAction({
  args: {
    reportId: v.id("bugReports"),
    analysis: v.union(
      v.object({
        summary: v.string(),
        rootCauseAnalysis: v.string(),
        reproductionSteps: v.array(v.string()),
        suggestedFix: v.string(),
        estimatedEffort: v.string(),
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
    const fromEmail = args.resendFromEmail || process.env.RESEND_FROM_EMAIL || "bugs@resend.dev";

    // Get bug report data
    const report = await ctx.runQuery(
      internal.emails.bugReportEmails.getBugReportForEmail,
      {
        reportId: args.reportId,
      }
    );

    if (!report) {
      return {
        success: false,
        reporterEmailSent: false,
        teamEmailsSent: 0,
        error: "Bug report not found",
      };
    }

    let reporterEmailSent = false;
    let teamEmailsSent = 0;

    // Send email to reporter
    try {
      const summary = args.analysis?.summary || "We are investigating your report.";
      const reporterHtml = generateReporterEmailHtml({
        title: report.title,
        summary,
        reporterName: report.reporterName,
      });

      await resend.emails.send({
        from: fromEmail,
        to: [report.reporterEmail],
        subject: `Thank you for your bug report: ${report.title}`,
        html: reporterHtml,
      });

      reporterEmailSent = true;
      console.log(`Reporter email sent to ${report.reporterEmail}`);
    } catch (error) {
      console.error("Failed to send reporter email:", error);
    }

    // Get teams that handle this bug report severity
    const teams = await ctx.runQuery(internal.supportTeams.getTeamsForBugReportSeverity, {
      severity: report.severity as BugSeverity,
    });

    // Generate team email HTML
    const teamHtml = args.analysis
      ? generateTeamEmailHtml(
          {
            title: report.title,
            description: report.description,
            severity: report.severity,
            reporterName: report.reporterName,
            reporterEmail: report.reporterEmail,
            url: report.url,
            consoleErrors: report.consoleErrors,
            createdAt: report.createdAt,
          },
          args.analysis
        )
      : generateSimpleTeamEmailHtml({
          title: report.title,
          description: report.description,
          severity: report.severity,
          reporterName: report.reporterName,
          reporterEmail: report.reporterEmail,
          url: report.url,
          createdAt: report.createdAt,
        });

    // Send email to all team members from all matching teams
    for (const team of teams) {
      if (team.isActive && team.memberEmails.length > 0) {
        for (const email of team.memberEmails) {
          try {
            await resend.emails.send({
              from: fromEmail,
              to: [email],
              subject: `[Bug Report - ${severityConfig[report.severity]?.label || report.severity}] ${report.title}${args.analysis ? " - AI Analysis" : ""}`,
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

    return {
      success: true,
      reporterEmailSent,
      teamEmailsSent,
    };
  },
});
