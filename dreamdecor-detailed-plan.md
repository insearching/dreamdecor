# DreamDecor Website — Detailed Project Plan

## 1. Project outcome

Create a fast, elegant, responsive website for DreamDecor, a Chicago-based decor studio. The website will attract potential clients, present DreamDecor’s services and work, collect quote requests, and allow the owner to manage all important content without technical knowledge.

The visual direction is light, warm, and natural: sandy neutrals, soft beige and cream tones, dried florals, expressive display typography, and readable supporting text.

## 2. Definition of done

The project is complete when:

- The website works on desktop, tablet, and mobile screens.
- English is the primary language and Ukrainian is available as a secondary language.
- The architecture makes adding another language straightforward.
- The homepage contains DreamDecor information, services, an image carousel, a quote call-to-action, and a footer.
- Visitors can browse projects or gallery content.
- Visitors can submit a quote request with event and design details.
- The owner receives an email and an admin-panel notification for each quote request.
- The owner can search, filter, update the status of, and add private notes to quote requests.
- The owner can edit all visible content, upload images, manage services, manage gallery items, update contacts, and manage Instagram highlights.
- The site includes bot protection, secure admin access, basic SEO, accessibility checks, and performance testing.
- All images used from external sources are free and properly licensed.

## 3. Scope

### In scope

- Responsive public website
- DreamDecor introduction/about section
- “What we do” service categories with images and titles
- Project/gallery dashboard or showcase
- Animated photo carousel
- Quote-request page
- English and Ukrainian content
- Private owner admin panel with login and password
- Editable homepage, services, projects, carousel, footer, contacts, and social links
- Image upload and image optimization
- Instagram highlights, with a manually managed fallback
- Quote-request search, filtering, statuses, and private notes
- Email and admin-panel notifications
- Bot protection
- Domain, hosting, deployment, basic analytics, SEO, and launch support

### Out of scope for the first version

- Online booking calendar
- Online payments or deposits
- Client accounts
- Full CRM integration
- Automated quote generation
- Complex Instagram publishing automation
- Advanced marketing automation

## 4. Recommended technical approach

The recommended solution is a custom, simple admin experience built around managed services:

- **Public website:** Next.js for fast pages, responsive layouts, and interactive animations.
- **Database and secure admin access:** Supabase for quote requests, authentication, and database security.
- **Image management:** Cloudinary for storing, resizing, compressing, and delivering responsive images.
- **Bot protection:** Cloudflare Turnstile on the quote form.
- **Email notifications:** A transactional email provider such as Resend or an equivalent service.
- **Fonts:** Google Fonts, using one expressive/fancy display font and one highly readable body font.

Supabase supports authentication and row-level security for protecting private data. Cloudinary supports image transformations and automatic optimization. Cloudflare Turnstile provides server-side bot-verification tokens. The final provider choice should be confirmed before implementation because pricing and limits can change.

The owner should see one simplified admin interface with only practical controls: pages, services, projects, images, quote requests, contacts, and language content.

## 5. Content structure

### Homepage

1. Hero section with DreamDecor name, short message, background image, and quote button.
2. About DreamDecor section.
3. “What we do” section with service categories.
4. Featured work or project gallery.
5. Animated photo carousel.
6. Optional Instagram highlights.
7. Quote call-to-action.
8. Footer with logo, navigation, contacts, social links, and language switcher.

### Quote form

- Client name and contact information
- Event type
- Event address
- Event date and time
- Design theme or preferred style
- Service required
- Budget
- Additional notes
- Bot check

The implementation should also consider adding an email-confirmation field and consent/privacy checkbox before launch.

### Quote-request statuses

- New
- Contacted
- Completed

Each request should support private owner notes, search, filtering, and date sorting.

## 6. Milestones and tasks

### Milestone 1 — Requirements and visual direction

**Result:** Approved content list, visual direction, and page structure.

- [ ] Confirm final DreamDecor service categories.
- [ ] Confirm contact details for the footer.
- [ ] Confirm project/gallery categories.
- [ ] Confirm the wording and required fields of the quote form.
- [ ] Confirm the owner’s preferred display font from the Google Fonts expressive/fancy category.
- [ ] Create an initial palette of cream, beige, sand, brown, and muted green tones.
- [ ] Create a shortlist of free licensed images with a similar dried-floral/decor style.
- [ ] Confirm whether the owner wants a new logo or a text-based logo for version one.

**Estimate:** 8–12 hours.

### Milestone 2 — UX and responsive design

**Result:** Desktop and mobile designs ready for development.

- [ ] Create the homepage wireframe.
- [ ] Design the desktop homepage.
- [ ] Design the mobile homepage.
- [ ] Design the quote-request page.
- [ ] Design the project/gallery view.
- [ ] Define navigation and language-switching behavior.
- [ ] Define carousel and scroll-animation behavior.
- [ ] Define reduced-motion behavior for accessibility.
- [ ] Review the designs with the owner and record decisions.

**Estimate:** 16–24 hours.

### Milestone 3 — Content system and admin foundation

**Result:** Owner can securely log in and manage the main content.

- [ ] Create the database structure for site content.
- [ ] Create the database structure for quote requests.
- [ ] Configure owner authentication.
- [ ] Protect admin routes and private data.
- [ ] Create editable homepage sections.
- [ ] Create service/category management.
- [ ] Create project/gallery management.
- [ ] Create carousel management.
- [ ] Add English and Ukrainian content fields.
- [ ] Add image upload and image selection.
- [ ] Create footer/contact management.
- [ ] Create the quote-request management view.

**Estimate:** 20–28 hours.

### Milestone 4 — Public website

**Result:** The public DreamDecor website is functional and responsive.

- [ ] Build the hero and introduction sections.
- [ ] Build the services section.
- [ ] Build the project/gallery section.
- [ ] Build the animated carousel.
- [ ] Build the quote call-to-action.
- [ ] Build the footer.
- [ ] Add English/Ukrainian language switching.
- [ ] Add responsive layouts for mobile and desktop.
- [ ] Add optimized image loading and lazy loading.
- [ ] Add Instagram highlights if a stable integration is available.
- [ ] Add manual Instagram content fallback through the admin panel.

**Estimate:** 28–40 hours.

### Milestone 5 — Quote workflow and notifications

**Result:** Visitors can submit quote requests and the owner can manage them.

- [ ] Build the quote form.
- [ ] Add client, event, design, service, budget, and notes fields.
- [ ] Add field validation and helpful error messages.
- [ ] Add bot protection.
- [ ] Validate and sanitize submissions on the server.
- [ ] Store submissions securely.
- [ ] Send an email notification to the owner.
- [ ] Add an admin-panel notification.
- [ ] Add status changes.
- [ ] Add search and filtering.
- [ ] Add private notes.
- [ ] Test successful and failed submissions.

**Estimate:** 16–24 hours.

### Milestone 6 — Testing, launch, and training

**Result:** The site is ready for public use and the owner knows how to maintain it.

- [ ] Test desktop, tablet, and mobile layouts.
- [ ] Test English and Ukrainian pages.
- [ ] Test all animations and carousel controls.
- [ ] Test keyboard navigation and readable contrast.
- [ ] Test form validation and email delivery.
- [ ] Check image sizes and loading performance.
- [ ] Configure domain and production hosting.
- [ ] Configure backups and error monitoring.
- [ ] Add page titles, descriptions, and social sharing metadata.
- [ ] Add analytics with appropriate privacy settings.
- [ ] Create a short owner training guide.
- [ ] Complete final owner acceptance review.

**Estimate:** 16–24 hours.

## 7. Estimate and schedule

Estimated implementation time is approximately **104–152 hours**, including a 25% buffer for revisions, content delays, testing, and unexpected technical issues.

Without a fixed deadline, a realistic schedule is:

- **Week 1:** Requirements and visual direction
- **Week 2:** Desktop/mobile design
- **Weeks 3–4:** Admin panel and content system
- **Weeks 5–6:** Public website and animations
- **Week 7:** Quote workflow and notifications
- **Week 8:** Testing, training, and launch

This assumes the owner supplies decisions, contact information, translations, and content promptly.

## 8. Approximate costs

### One-time development

Estimated development cost: **$7,000–$18,000**.

The lower end is more realistic if the first version uses a focused design, a limited number of services/projects, supplied content, and only a few revision rounds. Additional branding, custom illustrations, many pages, or complex Instagram behavior will increase the cost.

A smaller MVP could potentially launch for approximately **$5,000–$8,000**, with advanced features added later.

### Ongoing services

- Domain: approximately **$15–35 per year**.
- Production hosting: approximately **$20/month** for a paid production plan.
- Database and secure admin services: approximately **$25/month** for a paid plan when needed.
- Image hosting and optimization: free at small scale, then a paid plan if traffic or media volume grows.
- Transactional email: free or low-cost initially, depending on monthly volume.
- Free licensed images: generally **$0**; optional premium photography budget: **$100–300**.
- Optional logo and visual identity: approximately **$300–1,500**.
- Optional maintenance and support: approximately **$100–400/month**.

Provider prices should be confirmed before purchase. Current reference pages include Vercel pricing, Supabase pricing, Cloudinary pricing, and Resend pricing.

## 9. Risks and responses

- **The owner does not have content ready.** Use temporary licensed images and placeholder copy while collecting final content.
- **The admin panel feels too complicated.** Show only essential fields and test the first version with the owner before launch.
- **Large images slow down the website.** Enforce upload guidance and use responsive transformations and lazy loading.
- **Instagram access is unreliable.** Treat manually selected Instagram highlights as the dependable fallback.
- **Quote emails are missed.** Keep every submission visible in the admin panel in addition to email notifications.
- **Admin access is attacked.** Use secure authentication, protected routes, rate limits, server-side validation, and row-level security.
- **Translations become difficult later.** Add language fields to the content model from the beginning.

## 10. First actions

1. Confirm the DreamDecor service categories.
2. Collect the owner’s phone, email, address/service area, and social links.
3. Collect any available project photos and descriptions.
4. Select two or three preferred Google Font combinations.
5. Approve the first visual moodboard and color direction.
6. Decide whether version one needs a logo or can use a text-based wordmark.

## 11. Owner decisions still needed

- Final service categories
- Contact details
- Initial project/gallery content
- Preferred quote-form wording
- Logo decision
- Preferred font direction
- Whether to show Instagram highlights at launch or add them manually later
- Final launch budget and target date
