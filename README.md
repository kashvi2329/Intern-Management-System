# Intern Management System (IMS)

A modern, responsive web application for managing internship lifecycles — from onboarding to certification.

![Berry Red & Off-White Theme](https://img.shields.io/badge/Theme-Berry%20Red%20%26%20Off--White-A0153E)
![Pure HTML/CSS/JS](https://img.shields.io/badge/Stack-HTML%20%7C%20CSS%20%7C%20JS-blue)
![No Dependencies](https://img.shields.io/badge/Dependencies-Zero-green)

## Features

### HR Admin Portal
- **Dashboard** — Real-time analytics with stat cards, bar charts, and donut charts
- **Add New Intern** — 3-step wizard form (Personal → Academic → Internship details)
- **Assign Mentor** — Searchable table with modal-based mentor assignment
- **Rejected by Mentor** — View rejections with reassignment workflow
- **Ongoing Internships** — Track active internships with project details
- **Completed Internships** — View finished internships and generate certificates
- **Issued Certificates** — Preview, download, and email certificates

### Mentor Portal
- **Dashboard** — Overview of new requests, ongoing, and completed interns
- **New Intern Requests** — Accept (with project assignment form) or Reject (with remarks)
- **Ongoing Internships** — Monitor progress and mark internships as complete
- **Completed Internships** — Historical record of past interns

### Design & UX
- Premium **berry red and off-white** theme
- Responsive layout for desktop, tablet, and mobile
- Animated stat cards, smooth transitions, and micro-interactions
- Toast notifications, modal overlays, and breadcrumb navigation
- Data tables with search, filter, sort, and pagination
- Role-based authentication with session management

## Quick Start

1. Clone the repository:
   ```bash
   git clone https://github.com/kashvi2329/Intern-Management-System.git
   ```
2. Open `index.html` in any browser — **no build step or server needed**.

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| HR Admin | hr@company.com | admin123 |
| Mentor 1 | mentor1@company.com | mentor123 |
| Mentor 2 | mentor2@company.com | mentor123 |

## Project Structure

```
ims/
├── index.html          # Main entry point
├── css/
│   ├── variables.css   # Design tokens (colors, spacing, typography)
│   └── styles.css      # Complete stylesheet
├── js/
│   ├── data.js         # Mock database & state management
│   ├── components.js   # Reusable UI components (tables, modals, toasts)
│   └── app.js          # SPA router & page renderers
└── assets/             # Static assets directory
```

## Tech Stack

- **HTML5** — Semantic structure
- **CSS3** — Custom properties, Grid, Flexbox, animations
- **Vanilla JavaScript** — Zero dependencies, SPA architecture
- **Google Fonts** — Inter typeface

## License

MIT
