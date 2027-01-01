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
