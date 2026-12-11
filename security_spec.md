# MEVIQUE E-Commerce Firestore Security Specification

## 1. Data Invariants
1. **Shipping Method Integrity**: Only the verified store admin (`mevique636@gmail.com` with `email_verified == true`) can create, update, or delete `/shippingMethods/{methodId}`. Shoppers can read shipping methods to calculate checkout totals.
2. **Order Ownership & PII Isolation**: Orders contain PII (`email`, `phone`, `address`, `postalCode`). Only the authenticated order owner (`customerUid == request.auth.uid`) or the verified store admin can `get` or `list` an order.
3. **Order Creation Guard**: Customers can only create orders with their own `request.auth.uid`, initial `status == 'pending'`, initial `paymentStatus == 'pending'`, server timestamps (`createdAt == request.time`, `updatedAt == request.time`), and a bounded `items` array (`1..20`).
4. **Admin Fulfillment Only**: Only the verified store admin can update `status`, `paymentStatus`, `trackingNumber`, and `updatedAt`. Customers cannot self-mark an order as `paid` or `delivered`.
5. **Immutable Audit Trail**: `orderNumber`, `invoiceNumber`, `customerUid`, `subtotal`, `total`, and `createdAt` can never be modified after creation. Orders cannot be deleted.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Order Creation**: `request.auth == null` -> `PERMISSION_DENIED`
2. **Unverified Email Spoof**: `request.auth.token.email == 'mevique636@gmail.com'` with `email_verified == false` -> `PERMISSION_DENIED`
3. **UID Impersonation**: Creating an order with `customerUid: 'victim_uid'` != `request.auth.uid` -> `PERMISSION_DENIED`
4. **Self-Paid Bypass**: Creating an order with `paymentStatus: 'paid'` or `status: 'shipped'` -> `PERMISSION_DENIED`
5. **Ghost Shadow Field**: Creating an order with extra `isAdminOverride: true` -> `PERMISSION_DENIED`
6. **Client Timestamp Forgery**: Creating an order with `createdAt: '2020-01-01'` != `request.time` -> `PERMISSION_DENIED`
7. **Unbounded Array Bomb**: Creating an order with `items` length 25 (> 20) -> `PERMISSION_DENIED`
8. **Empty Cart Order**: Creating an order with `items: []` -> `PERMISSION_DENIED`
9. **ID Poisoning**: Creating `/orders/` with a 200-char or symbol-filled `orderId` -> `PERMISSION_DENIED`
10. **Customer PII Snooping (`get`/`list`)**: User B attempting `get(/orders/orderA)` or blanket `list(/orders)` -> `PERMISSION_DENIED`
11. **Customer Status Tampering**: User A attempting to update their own order's `paymentStatus` to `'paid'` -> `PERMISSION_DENIED`
12. **Non-Admin Shipping Manipulation**: Regular shopper attempting to write `/shippingMethods/free` with `price: 0` -> `PERMISSION_DENIED`
