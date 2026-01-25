# Contributing to @fatagnus/convex-feedback

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing.

## Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/ozanturksever/convex-feedback.git
   cd convex-feedback
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the package**
   ```bash
   npm run build
   ```

4. **Run type checking**
   ```bash
   npm run typecheck
   ```

## Project Structure

```
src/
├── index.ts              # Main exports
├── types.ts              # TypeScript types
├── convex/               # Convex backend
│   ├── convex.config.ts  # Component configuration
│   ├── schema.ts         # Database schema
│   ├── bugReports.ts     # Bug report functions
│   ├── feedback.ts       # Feedback functions
│   ├── supportTeams.ts   # Support team functions
│   ├── agents/           # AI agents
│   └── emails/           # Email notifications
└── react/                # React components
    ├── index.ts          # React exports
    ├── BugReportButton.tsx
    └── BugReportContext.tsx
```

## Making Changes

1. **Create a branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes**
   - Follow the existing code style
   - Add types for new functionality
   - Update documentation if needed

3. **Test your changes**
   ```bash
   npm run typecheck
   npm run build
   ```

4. **Commit your changes**
   - Use clear, descriptive commit messages
   - Follow conventional commit format: `feat:`, `fix:`, `docs:`, etc.

5. **Submit a pull request**
   - Describe your changes clearly
   - Reference any related issues

## Code Style

- Use TypeScript for all code
- Export types for public APIs
- Use descriptive variable and function names
- Add JSDoc comments for public functions
- Keep functions small and focused

## Reporting Issues

When reporting issues, please include:

- A clear description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Convex and package versions
- Any relevant code snippets

## License

By contributing, you agree that your contributions will be licensed under the Apache-2.0 License.
