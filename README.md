# Sustainable Plumbing & Heating LLC — website starter

Independent small-business website, adapted from the architecture and service-inquiry pattern of [Lightning in the Air](https://github.com/Skyebud/lightning-in-the-air). Do not deploy to LITA's existing Firebase project or repo.

## Local preview

Unzip this archive. In the folder run `python -m http.server 8000` (or use VS Code Live Server), then open http://localhost:8000/ and http://localhost:8000/admin/. Local demo mode stores edits in this browser only, not in a shared database. Do not enter real customer information in demo mode. The demo public form opens an email draft. No external network is needed for demo mode.

## Hosting on GitHub Pages

Create a separate repository named `sustainable-plumbing-heating` in your GitHub account. Upload the contents of this archive, including the .nojekyll file. In Settings > Pages, deploy from the main branch at / (root). Do not upload Firebase service account keys or SMTP credentials. The public Firebase web configuration is not a service-account secret.

## Configure Firebase (new project only)

1. Create a new Firebase project, add a web app, and replace `window.FIREBASE_CONFIG = null` in `js/firebase-config.js` with that app's configuration. Enable Firestore, Storage, and email/password authentication. Add your GitHub Pages domain and any custom domain as authorized domains in Authentication.
2. Create an owner account in Firebase Authentication. Copy its UID; in Firestore create `admins/{uid}` with `active: true` (Boolean). Add any additional owners the same way. Do not provide public registration.
3. From the project folder run `firebase login`, then `firebase use --add` and select the NEW project. Confirm the selected project before deploying. Deploy security rules with `firebase deploy --only firestore:rules,storage`.
4. Sign into `/admin/`, review the supplied company details and click Publish changes. Public content is at `site/published`; private drafts at `site/draft`. Starter content is used if there is no published record. Uploaded files are public media; never upload private images. The admin can upload and replace image references, but old storage objects need manual cleanup.
5. For service requests, enable Blaze billing, install Node.js 22 and Firebase CLI, then run `npm install --prefix functions` and `firebase deploy --only functions`. The callable `submitServiceRequest` is in us-east1. It validates fields, checks a honeypot, rate-limits by IP and writes a private service request and email queue record atomically. Enable billing alerts and consider Firebase App Check before production; rate limiting alone is not comprehensive abuse prevention.
6. Install Firebase Trigger Email extension on the new project, watch `mail`, and configure SMTP with the client's own email provider. Publish the correct notification email in business settings. Confirm actual inbox delivery. The function itself only queues email; it does not send without the extension.

## Release checklist

- Confirm phone 518-354-2993 (from supplied newer logo), email, business hours, areas, service descriptions, and photos with the owner. Hours are intentionally unspecified; no customer testimonials are invented.
- Verify authentication, active admin rule, unauthorized access denial, private drafts and request records, image upload and gallery crop, publish, and realtime updates.
- Submit a test inquiry and verify the dashboard and email; test mobile navigation and keyboard access. Configure custom domain and HTTPS. Add a privacy notice and agreed data retention policy before collecting customer information.
- SEO metadata can be edited in the dashboard, but initial static HTML metadata should also be updated before production for crawlers that do not execute JavaScript.

## Architecture

`js/firebase-client.js`: independent modular Firebase client, as in LITA. `js/content-store.js`: public/draft content, uploads, subscriptions, inquiry callable. `js/public-site.js`: public UI. `js/admin-dashboard.js`: dashboard editor, requests, reviews and crop controls. `functions/index.js`: adapted LITA booking pattern. Security rules allow public published site data only, restrict drafts and inquiries to active admins, and prevent client writes to the email queue and rate limits. This is a one-page site rather than separate services and gallery pages. No changes were made to LITA.
