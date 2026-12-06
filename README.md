<div align="center">

<img src="assets/banner.svg" alt="Tayaaki banner" width="100%">

<p><code>A fashion e-commerce store with colour and size variants, a promo-code engine, manual mobile-money payments and a full admin dashboard</code></p>

<p>
<a href="https://tayaaki.devstationit.com/"><img src="https://img.shields.io/badge/LIVE%20DEMO-tayaaki.devstationit.com-fbbf24?style=for-the-badge&labelColor=0B0E1A" alt="Live demo"></a>
<img src="https://img.shields.io/badge/SOURCE-Private%20(samples%20only)-8B7CF6?style=for-the-badge&logo=github&logoColor=C084FC&labelColor=0B0E1A" alt="Source: private, samples only">
<img src="https://img.shields.io/badge/TYPE-Client%20project-6366F1?style=for-the-badge&labelColor=0B0E1A" alt="Client project">
</p>

<p>
<img src="https://img.shields.io/badge/React%2018-0B0E1A?style=flat-square&logo=react&logoColor=8B7CF6" alt="React 18">
<img src="https://img.shields.io/badge/TypeScript-0B0E1A?style=flat-square&logo=typescript&logoColor=8B7CF6" alt="TypeScript">
<img src="https://img.shields.io/badge/Vite-0B0E1A?style=flat-square&logo=vite&logoColor=8B7CF6" alt="Vite">
<img src="https://img.shields.io/badge/Tailwind%20CSS-0B0E1A?style=flat-square&logo=tailwindcss&logoColor=8B7CF6" alt="Tailwind CSS">
<img src="https://img.shields.io/badge/Node.js-0B0E1A?style=flat-square&logo=nodedotjs&logoColor=8B7CF6" alt="Node.js">
<img src="https://img.shields.io/badge/Express-0B0E1A?style=flat-square&logo=express&logoColor=8B7CF6" alt="Express">
<img src="https://img.shields.io/badge/MongoDB-0B0E1A?style=flat-square&logo=mongodb&logoColor=8B7CF6" alt="MongoDB">
<img src="https://img.shields.io/badge/Cloudinary-0B0E1A?style=flat-square&logo=cloudinary&logoColor=8B7CF6" alt="Cloudinary">
</p>

<p>
<a href="#-showcase-notice">Notice</a> · <a href="#-overview">Overview</a> · <a href="#-preview">Preview</a> · <a href="#-highlights">Highlights</a> · <a href="#-architecture">Architecture</a> · <a href="#-backend-structure">Backend tree</a> · <a href="#-engineering-notes">Engineering</a> · <a href="#-code-samples">Code samples</a> · <a href="#-tech-stack">Tech Stack</a> · <a href="#-whats-in-the-private-repository">Private repo</a> · <a href="#-author">Author</a>
</p>

</div>

<img src="assets/divider.svg" width="100%" alt="">

## ◈ Showcase notice

> **This is a showcase repository.** It contains selected, simplified code samples only. The full source code is private. Please contact me before any use or collaboration: [mhrrony.com](https://mhrrony.com)

Tayaaki was built for a client, and I own the code and the right to show it. The live store is at **[tayaaki.devstationit.com](https://tayaaki.devstationit.com/)**. Nothing in this repository runs on its own. See [What's in the private repository](#-whats-in-the-private-repository).

<img src="assets/divider.svg" width="100%" alt="">

## ◈ Overview

Tayaaki sells men's, women's and kids' fashion in Bangladesh. Customers pick a colour and size, add to a cart, apply a promo code and pay by bKash, Nagad or Rocket, or by cash on delivery with the delivery charge paid in advance. The owner runs the whole business from an admin dashboard.

I built both sides myself: a React and TypeScript single-page app, and an Express API on MongoDB. The parts worth reading:

- **A promo code that validates itself.** Dates, total and per-user limits, minimum order, targeted categories and products, exclusions, and a capped discount. The rules sit on the Mongoose model.
- **Manual mobile-money payments done properly.** A reused transaction ID is refused, each order creates a payment record, and an admin confirms it. Cash on delivery collects the delivery charge first.
- **An admin dashboard for a real shop.** Products with variants, size charts, banners, orders, payments, customers, reviews, newsletter, analytics, and manual entry of offline sales.

> **Honest scope.** This was an earlier backend, written in plain JavaScript. It has no automated tests, and the order endpoint takes prices from the request. A few endpoints are still placeholders. The [Engineering notes](#-engineering-notes) list every limit and how I fixed the same problem in later projects.

<img src="assets/divider.svg" width="100%" alt="">

## ◈ Preview

**Desktop**

<table width="100%">
<tr>
<td width="50%" valign="top">

**Storefront home**<br/>
<img src="docs/images/home.png" alt="Tayaaki storefront home page" width="100%">

</td>
<td width="50%" valign="top">

**Admin dashboard**<br/>
<img src="docs/images/admin-panel.png" alt="Tayaaki admin dashboard" width="100%">

</td>
</tr>
</table>

**Mobile**

<table width="100%">
<tr>
<td width="33%" valign="top">

**Home**<br/>
<img src="docs/images/mobile-home.png" alt="Tayaaki mobile home page" width="100%">

</td>
<td width="33%" valign="top">

**Categories**<br/>
<img src="docs/images/mobile-categories.png" alt="Tayaaki mobile categories page" width="100%">

</td>
<td width="33%" valign="top">

**Cart**<br/>
<img src="docs/images/mobile-cart.png" alt="Tayaaki mobile cart" width="100%">

</td>
</tr>
</table>

Open the [live demo](https://tayaaki.devstationit.com/) to browse the store.

<img src="assets/divider.svg" width="100%" alt="">

## ◈ Highlights

<table width="100%">
<tr>
<td width="33%" valign="top">

**Colour and size variants**<br/>
Each variant has its own stock. Images carry a colour, and the order stores the image of the colour the customer chose.

</td>
<td width="33%" valign="top">

**Promo-code engine**<br/>
Percentage or fixed, cap, date window, total and per-user limits, first-time-user flag, category and product targeting, exclusions.

</td>
<td width="33%" valign="top">

**Manual mobile money**<br/>
bKash, Nagad and Rocket with a transaction ID and a screenshot. Duplicate IDs are refused. An admin confirms each payment.

</td>
</tr>
<tr>
<td width="33%" valign="top">

**Cash on delivery with advance**<br/>
Only the delivery charge is paid now. The due amount for the courier is stored with the payment.

</td>
<td width="33%" valign="top">

**Admin dashboard**<br/>
23 admin pages: orders, payments, products, categories, banners, customers, reviews, newsletter, inventory, analytics.

</td>
<td width="33%" valign="top">

**Query builder**<br/>
A chainable `APIFeatures` class gives every list endpoint filter, search, sort, field limiting and pagination.

</td>
</tr>
<tr>
<td width="33%" valign="top">

**Size charts**<br/>
Measurements per category in inches or centimetres, shown on the product page.

</td>
<td width="33%" valign="top">

**Manual sales**<br/>
An admin can record an offline sale with items, discount and shipping, so revenue figures include it.

</td>
<td width="33%" valign="top">

**Funnel tracking**<br/>
Typed Meta Pixel events for view, add to cart, checkout, purchase, search, wishlist and lead.

</td>
</tr>
</table>

Beyond that: wishlist and move-to-cart, verified-purchase reviews with admin approval and a helpful vote, saved addresses, a newsletter, light and dark themes, and a cart and wishlist counter in the header.

<img src="assets/divider.svg" width="100%" alt="">

## ◈ Architecture

Every request passes a security layer, then a route with its guards, then a controller. Controllers call Mongoose directly. This backend predates the stricter service layer I use in later projects.

```mermaid
flowchart LR
  subgraph Browser
    SPA["React 18 SPA<br/>storefront + admin<br/>Vite, React Router, TanStack Query"]
  end
  subgraph API["Express API, /api"]
    SEC["Helmet, compression,<br/>rate limit, CORS allow-list"]
    RT["Routes<br/>20 public and user files,<br/>10 admin files"]
    GD["Guards<br/>protect, authorize, validation"]
    CT["Controllers<br/>logic and Mongoose calls"]
  end
  DB[("MongoDB<br/>13 models")]
  CL["Cloudinary<br/>product and banner images"]
  ML["Mailgun<br/>order and reset emails"]

  SPA -- "Bearer token or httpOnly cookie" --> SEC --> RT --> GD --> CT --> DB
  CT --> CL
  CT --> ML
```

### Checkout and manual payment

```mermaid
sequenceDiagram
  autonumber
  actor C as Customer
  participant A as API
  participant D as MongoDB
  actor M as Admin
  C->>A: POST /api/orders (items, customer info, payment info, pricing)
  A->>D: reject a transaction ID that was already used
  A->>A: next order number (TN-001, TN-002, ...)
  loop each item
    A->>D: load product, check stock, pick the image of the chosen colour
    A->>D: decrement stock
  end
  A->>D: create order as pending
  A->>D: save the address on a first order, clear the cart
  A->>D: create a Payment record as pending
  A-->>M: admin email, sent without blocking the response
  A-->>C: 201 with the order
  M->>A: PATCH /api/payments/:id/status
  A->>D: mark completed or failed
```

### Data model

```mermaid
erDiagram
  USER ||--o| CART : has
  USER ||--o{ ORDER : places
  USER ||--o{ REVIEW : writes
  PRODUCT ||--o{ REVIEW : receives
  CATEGORY ||--o{ PRODUCT : groups
  CATEGORY ||--o{ CATEGORY : parent_of
  ORDER ||--|| PAYMENT : paid_by
  ORDER }o--o{ PRODUCT : snapshots
  PROMO_CODE }o--o{ PRODUCT : targets_or_excludes
  PROMO_CODE }o--o{ CATEGORY : targets
```

More: [`docs/architecture.md`](docs/architecture.md) (request path, promo rules, payment table) · [`docs/database-design.md`](docs/database-design.md) (fields and design choices) · [`docs/api-overview.md`](docs/api-overview.md) (every route)

<img src="assets/divider.svg" width="100%" alt="">

## ◈ Backend structure

This is the real layout of the private backend. Files marked **sample** are published in [`code-samples/`](code-samples/). The rest are private.

```text
backend/
├── server.js                     # app setup: Helmet, rate limit, CORS allow-list, route mounts (private)
├── package.json
├── config/                       # 4 files: database, Cloudinary, email, optional object storage
├── routes/                       # 20 files + admin/ (10). Guards and wiring, no logic.
│   ├── auth.js · adminAuth.js · users.js
│   ├── products.js · categories.js · banners.js · sizeCharts.js
│   ├── cart.js · wishlist.js · promoCodes.js · orders.js · reviews.js
│   ├── payment.js · payments.js · paymentMethods.js · manualSales.js
│   ├── newsletter.js · upload.js · backup.js · admin.js
│   └── admin/                    # analytics · categories · customers · dashboard · newsletter
│                                 #   orders · products · promoCodes · reports · reviews
├── controllers/                  # 17 files + admin/ (9). Logic and Mongoose calls.
│   ├── orderController.js        # sample: order creation, stock, payment record, admin email
│   ├── promoCodeController.js · cartController.js · productController.js · reviewController.js
│   ├── authController.js · adminAuthController.js · forgotPasswordController.js
│   ├── paymentController.js · paymentMethodController.js · manualSaleController.js
│   ├── categoryController.js · sizeChartController.js · newsletterController.js
│   ├── wishlistController.js · uploadController.js · backupController.js
│   └── admin/                    # analytics · banner · category · customer · dashboard
│                                 #   newsletter · order · product · review
├── models/                       # 13 Mongoose models
│   ├── PromoCode.js              # sample: self-validating discount rules
│   └── User · Product · Category · Cart · Order · Payment · PaymentMethod
│       Review · Banner · Newsletter · SizeChart · ManualSale
├── middleware/                   # 6 files
│   ├── auth.js                   # sample: protect, authorize, optional auth, login rate limit
│   ├── validation.js             # sample: express-validator chains
│   ├── errorHandler.js           # sample: one error format
│   └── upload.js · error.js · notFound.js
├── utils/
│   ├── apiFeatures.js            # sample: filter, search, sort, paginate
│   ├── catchAsync.js             # sample: async wrapper
│   ├── AppError.js               # sample: operational error class
│   └── email · emailService · mailgunEmail · helpers · backupScheduler · emailTemplates/
└── scripts/                      # one-off maintenance and seed scripts (private)
```

### How a request moves through these folders

`POST /api/orders`

| Step | File | What happens |
|---|---|---|
| 1 | `server.js` | Helmet, compression, rate limit, CORS, JSON parsing |
| 2 | `routes/orders.js` | `router.use(protect)` for every order route |
| 3 | `middleware/auth.js` | Verify the token, load the user, refuse a deactivated account |
| 4 | `controllers/orderController.js` | Check the transaction ID, check and decrement stock, create the order |
| 5 | `models/Order.js`, `Payment.js` | Order lines copy name, price, variant and image. A payment record starts as pending |
| 6 | `utils/emailService.js` | Admin notification, sent without waiting |
| 7 | `middleware/errorHandler.js` | Any `AppError` becomes a clean JSON error |

### Frontend structure

```text
src/
├── main.tsx · App.tsx            # providers and routes (about 20 storefront routes, 23 admin routes)
├── pages/                        # 28 storefront pages: Index, Shop, ProductDetail, Cart, Checkout, Wishlist,
│   │                             #   Profile, SignIn, SignUp, ForgotPassword, size guide, policies, FAQ ...
│   └── admin/                    # 23 admin pages: Dashboard, Products, Orders, Payments, Customers,
│                                 #   Categories, Banners, PromoCodes, SizeCharts, ManualSales, Analytics ...
├── components/                   # header, hero, product card, filter bar, bottom nav, chat widget ...
│   └── admin/                    # product modal, promo code form, invoice generator, reorder tools
├── contexts/
│   └── AdminNotificationContext.tsx   # sample: order and payment badges
├── lib/                          # one small API client per area, plus auth and tracking
│   ├── CartWishlistContext.tsx   # sample: header counters
│   ├── adminAuth.ts              # sample: generic admin API helper
│   ├── facebookPixel.ts          # sample: typed Pixel events
│   └── productAPI · cartAPI · promoCodeAPI · adminProductAPI · reviewAPI · wishlistAPI ...
├── hooks/                        # theme, mobile detection, toast, admin auth
└── services/                     # order and payment clients
```

<img src="assets/divider.svg" width="100%" alt="">

## ◈ Engineering notes

### Challenges and how I solved them

| Challenge | What I did |
|---|---|
| **Promo rules grew with every client request** | I put the rules on the model: `validatePromoCode` returns the first failing reason in a fixed order, and `calculateDiscount` is a separate function. The controllers only call them, so a new rule is one new check. |
| **A discount must never create a negative total** | The discount is capped by `maxDiscountAmount` and then by the cart total, and rounded to two decimals. |
| **Mobile-money payments are verified by hand** | Each order creates a `Payment` as pending. The admin confirms it. A transaction ID that already exists is refused before anything else happens. |
| **Cash on delivery with a deposit** | The payment record stores what is paid now and what is due on delivery, so the courier collects the right amount. |
| **The shop sells the same shirt in several colours** | Variants hold stock per size and colour. Images carry a colour, and the order picks the matching image so the order history looks right. |
| **Many list screens needed the same filters** | One chainable `APIFeatures` class, instead of re-writing filter, sort and pagination in every controller. |
| **The admin needs to notice new orders without refreshing** | The admin context polls order stats every 30 seconds and keeps the unread counts in `localStorage`. |
| **Admin API calls failed with empty or non-JSON answers** | One generic helper reads the body as text first, handles an empty body, and returns a typed result. |
| **Registering with Bangladesh phone numbers** | The validator normalises `+8800...` to `+880...` before checking that the phone is unique. |

### What I would change today

I list these on purpose. They are real limits of the version that is live. Most are already fixed in my later work, for example in [gramer-bazar-project](https://github.com/MHR-RONY/gramer-bazar-project).

- **Server-side pricing.** The order uses the price and totals sent by the browser. I would load each product, price the lines on the server and recompute the promo discount, as I do in Gramer Bazar.
- **Atomic stock.** Stock is read, changed and saved. Two simultaneous orders for the last unit can both pass. A conditional `findOneAndUpdate` with `stock >= quantity` closes this.
- **Order numbers.** The next number is derived from the last order. Two orders at once can collide. A counter document with `$inc` would fix it.
- **Placeholder endpoints.** About ten endpoints, such as order tracking and cancel, answer "to be implemented". Some admin report routes return fixed demo data.
- **Tests.** There are none. First candidates: promo validation, the discount cap, and order creation.
- **Typed backend.** The backend is plain JavaScript. My later backends use TypeScript and Zod.
- **Rate limits.** The login limiter keeps its counters in memory, so it only covers one server process. It needs a shared store for several.
- **Cleanup.** There are two error-handler files and a few duplicate API files in `src/lib`, left from iterations. I would remove them.
- **Currency text.** A promo error message still shows a rupee sign. It should show the shop currency.

<img src="assets/divider.svg" width="100%" alt="">

## ◈ Code samples

Eight backend files and four frontend files, copied from the production source with only a header comment added (the Pixel ID became an environment variable). You read the real code. They do not run on their own, because the models, config and services around them are private.

### Backend

| File | What it shows |
|---|---|
| [`models/PromoCode.js`](code-samples/backend/models/PromoCode.js) | A discount that validates itself, with per-user use tracking |
| [`controllers/orderController.js`](code-samples/backend/controllers/orderController.js) | Order creation, stock, colour-matched images, payment record, admin email |
| [`middleware/auth.js`](code-samples/backend/middleware/auth.js) | JWT from header or cookie, role guards, optional auth, login rate limit |
| [`middleware/validation.js`](code-samples/backend/middleware/validation.js) | Validation chains, async uniqueness checks, phone normalisation |
| [`middleware/errorHandler.js`](code-samples/backend/middleware/errorHandler.js) | Mongoose and JWT errors become clean messages, internals hidden in production |
| [`utils/apiFeatures.js`](code-samples/backend/utils/apiFeatures.js) | Chainable filter, search, sort, field limit and pagination |
| [`utils/catchAsync.js`](code-samples/backend/utils/catchAsync.js) | Async wrapper, so controllers need no try/catch |
| [`utils/AppError.js`](code-samples/backend/utils/AppError.js) | Operational error class |

### Frontend

| File | What it shows |
|---|---|
| [`AdminNotificationContext.tsx`](code-samples/frontend/AdminNotificationContext.tsx) | Polling badges for new orders and payments, kept across reloads |
| [`CartWishlistContext.tsx`](code-samples/frontend/CartWishlistContext.tsx) | Shared counters, skipped on admin routes and when signed out |
| [`adminAuth.ts`](code-samples/frontend/adminAuth.ts) | One typed API helper for the admin area |
| [`facebookPixel.ts`](code-samples/frontend/facebookPixel.ts) | Typed Meta Pixel events across the shop funnel |

<img src="assets/divider.svg" width="100%" alt="">

## ◈ Tech Stack

| Layer | Technologies | Purpose |
|---|---|---|
| Frontend | React 18, TypeScript, Vite 5, React Router 6 | Single-page app |
| UI | Tailwind CSS 3, shadcn/ui (Radix), Framer Motion, Recharts | Components, animation, admin charts |
| Data fetching | TanStack Query | Server state |
| Backend | Node.js, Express 4 (JavaScript) | REST API |
| Database | MongoDB with Mongoose 8 | Users, products, orders, payments |
| Auth | jsonwebtoken, bcryptjs, httpOnly cookie or Bearer token | Sessions |
| Validation | express-validator | Request checks |
| Security | Helmet, express-rate-limit, CORS allow-list | Headers and limits |
| Media | Cloudinary, Multer | Images |
| Email | Mailgun | Orders and password reset |
| Tracking | Meta Pixel | Funnel events |
| Hosting | Vercel (frontend), Render (API), MongoDB Atlas | Production |

<img src="assets/divider.svg" width="100%" alt="">

## ◈ My role

I designed and built the whole product for the client: the React storefront and admin dashboard, the Express API, the data model, the promo and payment rules, the email notifications, and the deployment and domain setup.

<img src="assets/divider.svg" width="100%" alt="">

## ◈ What's in the private repository

This repository is a guided excerpt. These parts exist in the full project and are **not published here**:

| Area | Private |
|---|---|
| Backend | `server.js`, 25 more controllers, 12 more models, all route files, email and storage utilities, maintenance scripts |
| Frontend | About 50 pages, the admin screens, all components, the API clients, themes and brand assets |
| Configuration | Environment files, deployment settings, CORS list |
| Content | Product data, images, customer, order and payment records |

[`.env.example`](.env.example) lists the names of the variables the project reads, with placeholder values only.

<img src="assets/divider.svg" width="100%" alt="">

## ◈ Author

**Mhr Rony**: Full-stack developer (MERN and TypeScript) from Bangladesh. Founder of DevStation IT.

<p>
  <a href="https://mhrrony.com"><img src="https://img.shields.io/badge/Portfolio-mhrrony.com-0B0E1A?style=flat-square&logo=googlechrome&logoColor=9B8CFA" alt="Portfolio"></a>
  <a href="https://github.com/MHR-RONY"><img src="https://img.shields.io/badge/GitHub-MHR--RONY-0B0E1A?style=flat-square&logo=github&logoColor=EEF0FA" alt="GitHub"></a>
  <a href="https://devstationit.com"><img src="https://img.shields.io/badge/DevStation%20IT-devstationit.com-0B0E1A?style=flat-square&logo=googlechrome&logoColor=8B7CF6" alt="DevStation IT"></a>
</p>

<sub>All rights reserved. See [LICENSE](LICENSE). Please contact me before any use or collaboration.</sub>
