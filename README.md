# NEXORA — Business & Operations Consulting

Official public website: https://nexora-q0l2.onrender.com  
Owner workspace: https://nexora-q0l2.onrender.com/owner/

## Repository structure

- `index.html` — public website and 40-question business health check.
- `workspace.html` — private owner/staff workspace.
- `owner/index.html` — canonical /owner route redirect to the workspace.

## Deployment

This repository is deployed on Render as a static site. The production domain above is the canonical URL. After pushing to `main`, verify both routes and the Render deploy status.

## Supabase

The workspace uses the Supabase project configured in the browser client. Its browser key is a publishable key; never put a service-role or secret key in frontend files.

The live database was inspected on 2027-01-01:
- RLS is enabled on all public tables.
- Workspace data policies require an active NEXORA staff profile.
- Website visits permit constrained anonymous inserts; reads are restricted to active owners/admins.
- The owner profile is linked to the configured owner auth account.

Do not replace these policies with broad `TO authenticated` policies. Any future schema or policy changes must be tested against both anonymous and signed-in users. Keep role assignment restricted to trusted admin-side operations.

## Functional notes

- The public health check has 40 questions across seven dimensions. Results are calculated in the visitor's browser and are not submitted to NEXORA.
- The contact form opens a prefilled WhatsApp message for the visitor to review and send.
- Workspace exports currently provide CSV. PDF report generation is not implemented in the workspace; the public health-check result can be printed/saved as PDF through the browser.
- Website visit analytics are recorded only after the visitor opts in.

## Contact

Phone / WhatsApp: +91 82780 07748  
Email: nexora11104@gmail.com


## Operations, SEO and external setup

- `/health` is a static availability marker for external uptime monitors; it does not run database diagnostics.
- `robots.txt`, `sitemap.xml`, a custom `404.html`, and `favicon.svg` are included.
- The public site has canonical/Open Graph metadata and Organization structured data for NEXORA.
- The owner workspace uses Supabase Auth password sign-in plus an active staff-profile role check. Never add a password or Supabase secret/service-role key to frontend files.
- The workspace remains excluded from search indexing.
- Clarity, Google Search Console and Google Business Profile require account ownership/verification and project/property IDs. They are not enabled until those account-side steps are completed.
- Supabase Free projects may pause after a week of low activity. Scheduled synthetic traffic is not a guarantee; monitor Supabase warning emails and use real application activity, or upgrade for guaranteed no inactivity pausing.


## Automated availability checks

GitHub Actions checks the public homepage, business health-check page and `/health` endpoint every 15 minutes, and can also be run manually from the Actions tab. GitHub scheduled workflows are best-effort (not a guaranteed 15-minute SLA); configure GitHub notifications for workflow failures. This checks public HTTP availability only, not Supabase database health.
