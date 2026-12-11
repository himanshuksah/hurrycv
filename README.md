<div align="center">

<img src="public/images/Technical-Himanshu-Logo.png" alt="Technical Himanshu Logo" width="180">

# HurryCV

### Create Your CV. Get Hired Faster.

**Your Complete Online CV & Resume Builder**

Build, import, edit, customize, preview, and download professional CVs with original template designs.

Developed by **Technical Himanshu**

[![Built with React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8%2B-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Supabase](https://img.shields.io/badge/Backend-Supabase-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)

</div>

---

## About HurryCV

**HurryCV** is a modern online CV and resume builder designed to help users create professional, well-structured resumes without struggling with complicated document editors.

Users can create new CVs, import existing resumes, edit extracted information, choose from original templates, preview their documents, and download professional PDF versions.

HurryCV is developed under the **Technical Himanshu** brand.

## Features

### CV & Resume Builder

- Create professional CVs from scratch.
- Edit and manage CV information.
- Choose from original CV template designs.
- Preview CVs before downloading.
- Generate downloadable PDF documents.

### Existing CV Import

- Import an existing CV or resume.
- Extract information from uploaded documents.
- Review and edit extracted details.
- Reuse existing information in a new CV design.

### Templates

- Original CV template designs.
- Live template previews.
- Free and Premium template access controls.
- Consistent document layouts.

### User Workspace

- Secure account-based CV workspaces.
- Manage personal CV documents.
- Access account-related features.
- Responsive workspace experience.

### Administration

- Account administration.
- Plan and template access management.
- Privacy-conscious administration tools.
- Responsive administrator experience.

## Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend UI |
| TypeScript | Type-safe development |
| TanStack Start | Application framework |
| TanStack Router | Application routing |
| Vite 8 | Development and build tooling |
| Tailwind CSS v4 | Styling |
| Supabase | Backend services and authentication integration |
| React Query | Server-state management |
| React Hook Form | Form management |
| Zod | Schema validation |
| Radix UI | Accessible UI components |
| Lucide React | Icons |
| Vitest | Testing |
| ESLint | Code quality |

## Project Structure

```text
hurrycv/
├── .lovable/
├── drizzle/
├── public/
│   └── branding/
│       └── technical-himanshu-logo.png
├── src/
├── supabase/
├── .env.example
├── .gitignore
├── AGENTS.md
├── README.md
├── SECURITY.md
├── bun.lock
├── drizzle.config.ts
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

*This is a simplified overview. Some directories and files may change as development continues.*

## Getting Started

### Prerequisites

Before running the project, install:

- [Bun](https://bun.sh/)
- Git
- A configured Supabase project or the managed backend configuration required by your deployment.

### 1. Clone the Repository

```bash
git clone https://github.com/himanshuksah/hurrycv.git
```

### 2. Open the Project

```bash
cd hurrycv
```

### 3. Install Dependencies

```bash
bun install
```

### 4. Configure Environment Variables

Create a local `.env` file using `.env.example` as a reference.

Add your own backend configuration:

```env
SUPABASE_PROJECT_ID=your_project_id
SUPABASE_PUBLISHABLE_KEY=your_publishable_key
SUPABASE_URL=https://your-project.supabase.co

VITE_SUPABASE_PROJECT_ID=your_project_id
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
VITE_SUPABASE_URL=https://your-project.supabase.co
```

Never commit private credentials, service-role keys, or production secrets.

### 5. Start Development Server

```bash
bun run dev
```

### 6. Build for Production

```bash
bun run build
```

## Available Commands

| Command | Description |
|---|---|
| `bun install` | Install dependencies |
| `bun run dev` | Start development server |
| `bun run build` | Create production build |
| `bun run build:dev` | Create development build |
| `bun run preview` | Preview production build |
| `bun run lint` | Run ESLint |
| `bun run test` | Run Vitest tests |
| `bun run test:watch` | Run tests in watch mode |

## Screenshots

Application screenshots will be added here as the project documentation is expanded.

Suggested screenshots:

- Homepage and landing page
- CV builder workspace
- Template selection
- CV editor
- Live CV preview
- PDF download preview
- User dashboard
- Administrator dashboard

## Branding

HurryCV is developed and maintained under the **Technical Himanshu** brand.

**Tagline:** Create Your CV. Get Hired Faster.

**Developer:** Technical Himanshu

- Website: https://technicalhimanshu.in
- GitHub: https://github.com/himanshuksah
- Repository: https://github.com/himanshuksah/hurrycv

## Security

Security is important to this project.

If you discover a security vulnerability, please follow the responsible disclosure instructions in [SECURITY.md](SECURITY.md).

Do not publish private credentials, API secrets, database passwords, or service-role keys in source code or repository files.

## License

Please refer to the repository's license file for applicable usage and redistribution terms.

---

<div align="center">

**HurryCV — Create Your CV. Get Hired Faster.**

Made with care by **Technical Himanshu**

</div>
