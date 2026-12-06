# API overview

Method, route and purpose only. All routes are under `/api`. No request or response bodies.

Access levels: **Public**, **Auth** (signed in), **Admin**.

## Auth (`/auth`, `/users`, `/admin-auth`)

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public, rate limited | Create an account |
| POST | `/auth/login` | Public, rate limited | Sign in |
| POST | `/auth/forgot-password`, `/verify-otp`, `/reset-password` | Public, rate limited | Email code flow |
| GET | `/auth/verify-email/:token` | Public | Confirm an email address |
| POST | `/auth/refresh-token` | Public | Issue a new token |
| POST | `/auth/logout`, `/auth/change-password` | Auth | Session and password |
| GET, PUT | `/auth/profile`, `/users/profile` | Auth | Read and edit profile |
| PUT | `/users/avatar` | Auth | Change avatar |
| GET, POST, PUT, DELETE | `/users/addresses`, `/users/addresses/:addressId` | Auth | Saved addresses |
| POST | `/admin-auth/login` | Public | Admin sign in |
| GET, POST | `/admin-auth/profile`, `/change-password`, `/change-email`, `/stats` | Admin | Admin account |

## Catalog

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/products`, `/products/:slug` | Public | List with filters, and detail |
| GET | `/products/search`, `/featured`, `/sale` | Public | Search and curated lists |
| GET | `/products/category/:categorySlug` | Public | Products of a category |
| GET | `/products/:productId/related`, `/:productId/reviews` | Public | Related items and reviews |
| POST | `/products/:productId/view` | Public | Count a view |
| GET | `/categories`, `/navbar`, `/sections`, `/:slug`, `/:slug/products` | Public | Category tree and listings |
| GET | `/banners/active`, `/page/:page`, `/category/:slug` | Public | Banners by place |
| GET | `/size-charts`, `/size-charts/category/:category`, `/:id` | Public | Size charts |
| GET | `/payment-methods`, `/payment-methods/:id` | Public | Accounts shown at checkout |

## Cart, wishlist and checkout (Auth)

| Method | Route | Purpose |
|---|---|---|
| GET | `/cart` | Current cart |
| POST | `/cart/add` | Add an item |
| PUT | `/cart/update` | Change quantity |
| DELETE | `/cart/remove`, `/cart/clear` | Remove one item, or all |
| POST, DELETE | `/cart/coupon/apply`, `/cart/coupon/remove` | Apply or remove a coupon |
| POST | `/promo-codes/validate`, `/promo-codes/apply` | Check or apply a promo code |
| DELETE | `/promo-codes/remove` | Remove it |
| GET | `/promo-codes/banners` | Active promo banners (public) |
| GET | `/wishlist` | Wishlist |
| POST, DELETE | `/wishlist/add/:productId`, `/wishlist/remove/:productId` | Add or remove |
| POST | `/wishlist/move-to-cart/:productId` | Move to cart |
| POST | `/orders` | Place an order |
| GET | `/orders`, `/orders/:orderId` | My orders |
| GET, PUT | `/orders/:orderId/track`, `/invoice`, `/cancel` | Placeholders, not implemented yet |
| GET | `/reviews/product/:productId` | Reviews of a product (public) |
| GET | `/reviews/can-review/:productId` | Whether the user bought it |
| POST, PUT, DELETE | `/reviews`, `/reviews/:reviewId` | Write, edit, delete |
| POST | `/reviews/:reviewId/helpful`, `/report` | Vote or report |
| POST | `/newsletter/subscribe`, `/unsubscribe` | Newsletter (public) |

## Admin (`/admin/*`, `/payments`, `/payment-methods`, `/banners`, `/size-charts`, `/manual-sales`)

Every route here requires the `admin` role.

| Area | Routes | Purpose |
|---|---|---|
| Dashboard | `GET /admin/dashboard/stats`, `/sales`, `/top-products`, `/top-categories`, `/recent-orders`, `/customer-stats` | Overview numbers and charts |
| Analytics | `GET /admin/analytics/overview`, `/sales-trend`, `/category-distribution`, `/top-products`, `/monthly-performance` | Reporting |
| Products | `GET, POST /admin/products`, `PUT, DELETE /admin/products/:productId`, `PATCH .../status`, `.../reorder`, `.../bulk-update`, `GET .../export`, `POST .../import` | Catalog management with image upload |
| Categories | `GET, POST /admin/categories`, `PUT, DELETE /:categoryId`, `PATCH .../status`, `.../reorder` | Category management |
| Orders | `GET /admin/orders`, `/stats`, `/export`, `/:orderId`, `PUT /:orderId/status` | Order handling |
| Payments | `GET /payments`, `/payments/:id`, `PATCH /payments/:id/status`, `POST /payments/:id/refund` | Confirm, fail or refund |
| Payment methods | `POST, PUT, PATCH, DELETE /payment-methods` | Manage the accounts shown at checkout |
| Customers | `GET /admin/customers`, `/stats`, `/:customerId`, `PUT`, `POST .../ban`, `.../unban`, `DELETE` | Customer management |
| Reviews | `GET /admin/reviews`, `/stats`, `DELETE /:id`, `POST /bulk-delete` | Moderation |
| Promo codes | `GET, POST, PUT, DELETE /admin/promo-codes`, `PATCH /:id/toggle`, `GET /:id/stats` | Promo management |
| Banners | `GET, POST, PUT, DELETE /banners`, `POST /banners/reorder`, `PATCH /:id/toggle-status` | Banner management |
| Size charts | `POST, PATCH, DELETE /size-charts` | Size chart management |
| Newsletter | `GET /admin/newsletter`, `/export`, `POST`, `PUT`, `DELETE` | Subscriber management |
| Manual sales | `GET, POST /admin/manual-sales`, `GET /stats`, `GET, PUT, DELETE /:id` | Offline sales |
| Uploads | `POST, DELETE /upload/*` | Image upload to Cloudinary |

## Other

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | Liveness check |
