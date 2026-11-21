# Hurrycv

# Project: HurryCV

Build a complete, production-oriented SaaS web application named HurryCV.

Domain: hurrycv.com

Tagline: Create Your CV. Get Hired Faster.

Brand attribution: By TechnicalHimanshu

## 1. Product Vision

HurryCV is an online CV and resume builder that allows users worldwide to create professional resumes without design or technical knowledge.

Users should be able to create CVs from scratch, upload existing resumes, automatically extract their information, edit the extracted information, select professional templates, customize their resumes, and download professionally formatted PDF documents.

The application will initially be completely free. However, the architecture must support future premium templates, subscription plans, AI features and feature entitlements.

## 2. Target Audience

- Students.
- Fresh graduates.
- Job seekers.
- Working professionals.
- IT professionals.
- Freelancers.
- Executives.
- International job applicants.

## 3. Core Features

A. Public website:
- Professional homepage.
- Template gallery.
- Individual template previews.
- Features page.
- How It Works page.
- About page.
- Contact page.
- FAQ.
- Privacy Policy.
- Terms and Conditions.

B. Authentication:
- Public registration.
- Login and logout.
- Email verification.
- Forgot password.
- Password reset.
- User profiles.
- Account deletion.

C. User dashboard:
- Dashboard statistics.
- Create CV.
- Upload existing CV.
- My CVs.
- Template browsing.
- CV duplication.
- CV editing.
- PDF downloads.
- Account settings.

D. CV builder:
- Personal information.
- Professional summary.
- Work experience.
- Education.
- Skills.
- Projects.
- Certifications.
- Languages.
- Awards.
- Volunteer experience.
- Publications.
- References.
- Interests.
- Custom sections.

E. CV editor:
- Step-by-step editing.
- Live preview.
- Autosave.
- Drag-and-drop section ordering.
- Hide and show sections.
- Add and remove sections.
- Multiple records for relevant sections.
- Font customization.
- Color customization.
- Profile photo management.
- Page size configuration.

F. Existing CV upload:
- PDF support.
- DOCX support.
- Automatic text extraction.
- Structured information parsing.
- Extracted information review.
- Manual correction.
- Import into a new CV.
- Private file storage.

G. Templates:
- 10–15 initial templates.
- Professional templates.
- Modern templates.
- Minimalist templates.
- ATS-friendly templates.
- Creative templates.
- Student templates.
- Executive templates.
- Technical templates.

H. PDF:
- Professional PDF rendering.
- A4 and US Letter.
- Multiple pages.
- Correct page breaks.
- Embedded fonts.
- Clickable links.
- Proper photo rendering.
- No overlapping content.

I. Administration:
- Separate admin dashboard.
- User management.
- Template management.
- Template categories.
- Template publishing.
- Featured templates.
- Contact message management.
- Site settings.
- Activity logs.
- Dashboard analytics.

## 4. Technical Requirements

Use a modern, maintainable architecture.

Preferred technologies:
- React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- Supabase.
- PostgreSQL.
- Supabase Authentication.
- Supabase Storage.
- Lucide icons.

Use reusable components and a structured database.

Use Row Level Security to ensure users can only access their own private data.

Never expose secret API keys in frontend code.

## 5. Branding

Product name: HurryCV.

Primary color: #1B61E7.

Secondary color: #2563EB.

Background: White.

Text: #111827.

Secondary text: #64748B.

Typography: Inter or Manrope.

Attribution: By TechnicalHimanshu.

Create a professional logo concept using a simple, memorable wordmark.

Do not use third-party logos or copyrighted template designs.

## 6. Important Product Rules

- The platform must support public user registration.
- Users can create multiple independent CVs.
- Users can reuse information from previously uploaded resumes.
- All CV content must remain editable.
- Users can change templates without re-entering their information.
- Users must be able to preview templates before selecting them.
- CV data must autosave.
- Users must be able to download their CVs as PDFs.
- Uploaded files must remain private.
- Users must not be able to access other users' CVs.
- The admin must have separate permissions.
- The application must be mobile responsive.
- The initial release must not require payment.
- Future monetization must be possible without restructuring the entire application.

## 7. Development Instructions

Do not generate the entire application in one step.

First:

1. Analyze the complete requirements.
2. Recommend the final technical architecture.
3. Identify hosting and deployment requirements.
4. Design the database schema.
5. Define authentication and authorization.
6. Design the application route structure.
7. Design the CV data structure.
8. Plan the reusable template rendering engine.
9. Plan PDF generation.
10. Plan existing CV parsing.
11. Identify security risks.
12. Divide development into implementation phases.

Present the architecture and implementation plan for review before implementing the application.

Do not remove, simplify or silently ignore any requirement.

Prioritize maintainability, security, performance, scalability and a professional user experience.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://hurrycv.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/6498dbe9-bd36-4462-a560-d27951f529e7).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
