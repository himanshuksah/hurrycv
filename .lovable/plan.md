# Phase 9 — Public CV Viewer and Download

## Goal
Let a CV owner choose a CV to share, then give visitors a clean, read-only page where they can view it and save a matching PDF.

## Experience
- Add an owner-only sharing control to the CV builder with a clear publish/unpublish state and a copyable visitor link.
- Create a public, unlisted CV page at a unique link. It will never appear in search or in the sitemap.
- Render the same CV document and selected template visitors see in the builder, without exposing editing controls, account details, uploads, AI notes, or private originals.
- Give visitors a PDF download action that uses the existing matched print layout and supports A4 or US Letter.
- Show a helpful unavailable page when a link is unpublished, archived, removed, or invalid.

## Privacy and access
- Keep every CV private by default.
- Publish only when its owner explicitly enables sharing; owners can turn sharing off at any time.
- Store an opaque public share token separately from the CV ID, so visitor links do not reveal internal record identifiers.
- Limit public reads to the minimum needed for the presentation: title, selected template, CV document, and page settings.
- Continue serving profile photos through short-lived, page-specific access only when the owner has chosen to include one in the shared CV.

## Technical details
- Add publish-state and share-token fields to saved CVs, indexed for fast public lookup, with owner-only write access and a narrowly scoped anonymous read path for published records.
- Add owner-scoped server functions for publishing, unpublishing, and generating a share link.
- Add a public server function that retrieves only an active, published CV by token; the public route will use it for SSR-safe content loading.
- Add a public route and a reusable viewer page around the existing CV document renderer.
- Add focused tests for share-token validation, default-private behavior, public routing, and PDF filename behavior.

## Acceptance checks
- A CV is private until its owner explicitly publishes it.
- Anyone with a valid active link can view and save the selected CV, while invalid or unpublished links reveal no CV data.
- The viewer is usable on desktop and mobile and the downloaded PDF matches the viewer’s selected template and paper size.
- Existing private builder, dashboard, archive, and administration flows continue to work.