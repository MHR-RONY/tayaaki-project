# Database design

MongoDB with Mongoose. Models and relations only. There is no real data in this repository.

```mermaid
erDiagram
  USER ||--o| CART : has
  USER ||--o{ ORDER : places
  USER ||--o{ REVIEW : writes
  USER ||--o{ PROMO_CODE : creates
  PRODUCT ||--o{ REVIEW : receives
  CATEGORY ||--o{ PRODUCT : groups
  CATEGORY ||--o{ CATEGORY : parent_of
  ORDER ||--|| PAYMENT : paid_by
  ORDER }o--o{ PRODUCT : snapshots
  CART }o--o{ PRODUCT : holds
  PROMO_CODE }o--o{ PRODUCT : targets_or_excludes
  PROMO_CODE }o--o{ CATEGORY : targets

  USER {
    string firstName
    string lastName
    string email
    string phone
    string role "customer, admin"
    boolean isActive
    array addresses "embedded"
    array wishlist "product ids"
  }
  PRODUCT {
    string name
    string slug
    string sku
    number price
    number salePrice
    array images "url, color, isMain"
    array variants "size, color, stock"
    number totalStock
  }
  CATEGORY {
    string name
    string slug
    string categoryType "navbar, section"
    objectid parentCategory
    number sortOrder
    boolean isActive
  }
  CART {
    array items "product, variant, quantity, price"
    number totalAmount
    object coupon
    number finalAmount
  }
  ORDER {
    string orderNumber "TN-001"
    array items "name, sku, variant, price copied"
    object shippingAddress
    object pricing "subtotal, shipping, discount, total"
    object payment "method, provider, transactionId"
    string status
  }
  PAYMENT {
    string paymentMethod "cash-advance, online"
    string paymentProvider "bkash, nagad, rocket"
    string transactionId
    number amount
    number dueAmount
    string status "pending, completed, failed, refunded"
  }
  PROMO_CODE {
    string code
    string discountType "percentage, fixed"
    number discountValue
    number maxDiscountAmount
    date startDate
    date endDate
    number usageLimit
    number userUsageLimit
    boolean firstTimeUsersOnly
  }
  REVIEW {
    number rating "1 to 5"
    boolean isVerifiedPurchase
    boolean isApproved
  }
```

Other models: `Banner` (hero, page and category banners with order), `Newsletter` (subscribers with a source and status), `PaymentMethod` (the bKash, Nagad and Rocket accounts shown at checkout), `SizeChart` (measurements per category), `ManualSale` (offline sales entered by an admin).

## Models

| Model | Purpose | Notes |
|---|---|---|
| `User` | Account, role, addresses, wishlist | Password hashed with bcrypt. Email and phone are unique. Reset OTP and email verification fields are stored on the user. |
| `Product` | Catalog item | Variants hold size, colour and stock. Images carry the colour they belong to. |
| `Category` | Two kinds: `navbar` and `section` | A section category can link to a navbar category. Parent and sub-category fields give a tree. |
| `Cart` | One cart per user | Methods `addItem`, `removeItem`, `updateItemQuantity`, `applyCoupon`. A pre-save hook recomputes totals. |
| `Order` | A placed order | Each line copies name, sku, variant, price and image. |
| `Payment` | Manual payment record | Created with the order and confirmed by an admin. |
| `PromoCode` | Discount rule | Validates and calculates itself. Tracks use per user. |
| `Review` | Product review | One review per user per product (unique index). Admin approval flag. |
| `ManualSale` | Offline sale | Validated items, discount and shipping, indexed by date and seller. |

## Design choices

- **Order lines are snapshots.** Name, price, variant and image are copied, so an old order does not change when the product does.
- **Images know their colour.** The order picks the image that matches the chosen colour variant.
- **Promo logic lives on the model.** The rules sit next to the data they use, and the controller only calls them.
- **Two category types.** Navigation categories and homepage section categories are different things, so the admin can reorder each independently.
- **Unique review index on `(user, product)`.** Enforced by the database.

## Known limits

- `Order.shippingAddress.state` and `zipCode` are filled with placeholders at checkout, because the form collects only city.
- Per-user promo usage is stored as an embedded array on the promo code. It grows with the number of users.
