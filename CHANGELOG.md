# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2025-02-17

### Added

- `ContactForm` React component with configurable fields (`name`, `email`, `subject`, `message`), labels, placeholders, and theme overrides.
- `useContactForm` hook for form state, validation, honeypot, and POST submission.
- Theming via CSS custom properties (`--jdcm-*`) and optional inline `theme` prop.
- Next.js App Router handler: `createMailerHandler()` from `jdc-react-mailer/handler` with Nodemailer SMTP, optional rate limit, CORS, and custom email template.
- Honeypot (`website`) field for spam protection.
- Accessible form: ARIA attributes, error messages, loading/success/error states, keyboard navigation, reduced-motion support.
- Package exports: main entry (component + types), `jdc-react-mailer/handler`, `jdc-react-mailer/style.css`.
- Build with tsup (ESM + CJS, declarations).
- Vitest tests for validation and hook behavior.
- README with install, quick start, API reference, and theming guide.

[Unreleased]: https://github.com/your-org/jdc-react-mailer/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/your-org/jdc-react-mailer/releases/tag/v0.1.0
