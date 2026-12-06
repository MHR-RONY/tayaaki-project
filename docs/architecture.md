# Architecture

Tayaaki is a React single-page app (storefront and admin in one build) that talks to an Express API on MongoDB. The backend is plain JavaScript organised as routes, controllers and models, with shared middleware for authentication, validation and errors.

## System overview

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

## Request path

1. The SPA calls the API with a Bearer token. The server also accepts an httpOnly `jwt` cookie.
2. Global middleware: Helmet, compression, a rate limit on `/api`, and a CORS allow-list that also accepts preview deployments.
3. The route attaches guards in order: `protect` (who), `authorize('admin')` (what role), validation (what shape).
4. The controller does the work, wrapped in `catchAsync`, and throws `AppError` for expected failures.
5. One error handler formats every error. In production it shows only operational messages and hides the rest.

## Roles

| Role | Can do |
|---|---|
| Customer | Browse, wishlist, cart, promo codes, checkout, reviews, profile and addresses |
| Admin | Everything under `/api/admin/*`: products, categories, banners, orders, payments, customers, reviews, newsletter, promo codes, size charts, manual sales, analytics |

## Checkout and manual payment

The shop takes payment by mobile money (bKash, Nagad, Rocket) with a transaction ID and an optional screenshot, or by cash on delivery with the delivery charge paid in advance. An admin confirms the payment.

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

How much is paid at checkout depends on the method:

| Method | Paid now | Due on delivery |
|---|---|---|
| `online` (bKash, Nagad, Rocket) | Full total | 0 |
| `cash-advance` | Delivery charge | Total minus delivery charge |

## Promo codes

A promo code is a Mongoose document that checks itself. `validatePromoCode(userId, cartTotal, cartItems)` runs these checks in order and returns the first failure:

1. Active flag. 2. Start and end date. 3. Total usage limit. 4. Per-user usage limit. 5. Minimum order amount. 6. Applicable categories or products. 7. Excluded products.

`calculateDiscount(cartTotal)` then applies a percentage or fixed value, caps a percentage by `maxDiscountAmount`, never goes above the cart total, and rounds to two decimals.

## Admin notifications

The admin layout polls an order-stats endpoint every 30 seconds. New orders since the last count raise two badges (orders and payments). The counts and the last seen total are kept in `localStorage`, so a reload does not reset them.

## Frontend structure

```mermaid
flowchart TD
  M[main.tsx] --> APP["App.tsx: providers and routes"]
  APP --> AU[AuthContext]
  APP --> CW[CartWishlistContext]
  APP --> AN[AdminNotificationContext]
  APP --> SF["Storefront pages (about 20)"]
  APP --> AG["Admin layout + guard"] --> AD["Admin pages (23)"]
  SF --> API["lib/*API.ts clients"]
  AD --> API
```

Every API area has its own small client in `src/lib` (`productAPI`, `cartAPI`, `promoCodeAPI`, `adminProductAPI` and so on). Admin calls go through one generic helper in `adminAuth.ts`.

## Deployment

| Part | Where |
|---|---|
| Frontend | Vercel, custom domain |
| API | Render, on its own subdomain |
| Database | MongoDB Atlas |
| Media | Cloudinary |

## Known limits

- Prices and totals in an order are taken from the request. The server checks stock but does not recompute prices.
- Stock is decremented with read, change and save, so two simultaneous orders for the last unit can both pass.
- The order number comes from the last order, so two orders at the same moment can collide.
- About ten endpoints are placeholders that answer "to be implemented".
- There are no automated tests.
