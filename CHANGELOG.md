# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.7] - 2025-01-26

### Fixed
- Fixed environment variable sharing with parent app - Convex components don't inherit env vars from parent, so API keys (OPENROUTER_API_KEY, RESEND_API_KEY, RESEND_FROM_EMAIL) must now be passed as arguments to the create mutations
- Added optional `openRouterApiKey`, `resendApiKey`, and `resendFromEmail` args to `bugReports.create` and `feedback.create` mutations
- Updated documentation to explain the API key passing pattern

## [0.1.0] - 2024-01-XX

### Added
- Initial release
- Bug report collection with browser diagnostics, console errors, and screenshots
- Feedback collection (feature requests, change requests, general feedback)
- AI analysis of submissions using OpenRouter/Claude
- Email notifications via Resend
- Support team routing by feedback type and bug severity
- React components: `BugReportProvider`, `BugReportButton`
- Convex component architecture for easy installation
