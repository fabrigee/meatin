# Security Specification

## 1. Data Invariants
- **menu_items**: Read-only for all verified users. Writeable only by admins.
- **tables**: All verified users can read/write. `id` and `seats` must be positive integers.
- **orders**: All verified users can read/write. 
  - `createdAt` must be server time on creation and immutable.
  - `updatedAt` must be server time on update.
  - `status` must be a valid Enum string.
  - `items` must be a list.

## 2. The "Dirty Dozen" Payloads

1. **menu_items - Spoofed Admin Write**: Verified user tries to update a menu item price without being in the admins collection. (Expect: DENY)
2. **tables - Type Poisoning**: Updating `tables` status to a number instead of a string. (Expect: DENY)
3. **tables - Shadow Field**: Adding an unapproved field `isHacked` to a table. (Expect: DENY)
4. **orders - Client Timestamp Injection**: Setting `createdAt` to a custom timestamp in the past on order creation. (Expect: DENY)
5. **orders - Mutating Immutable Field**: Try to update `createdAt` on an existing order. (Expect: DENY)
6. **orders - Skipping Validation**: Updating an order without updating `updatedAt` to server time. (Expect: DENY)
7. **orders - Invalid Items Array**: Changing `items` to a string instead of an array. (Expect: DENY)
8. **menu_items - Array Denial of Vault**: Creating an image string larger than 1000 characters. (Expect: DENY)
9. **orders - Negative Total**: Setting the order `total` to a negative number. (Expect: DENY)
10. **tables - Invalid Status Enum**: Setting table status to "BROKEN". (Expect: DENY)
11. **orders - Path Variable Poisoning**: Attempting to create an order with an ID containing slashes or massive lengths. (Expect: DENY)
12. **orders - Anonymous Write**: Attempting to write to orders without being signed in or verified. (Expect: DENY)

## 3. Test Runner
We will generate `firestore.rules.test.ts`.
