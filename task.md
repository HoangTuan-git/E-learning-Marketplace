# Refactor Frontend API Integration

## Giai đoạn 1: Cơ sở hạ tầng (Infrastructure)
- [x] Cài đặt `axios` và tạo `.env`
- [x] Tạo `src/services/axiosClient.ts` (base URL, interceptors, auto refresh token)
- [x] Tạo `src/contexts/AuthContext.tsx` (quản lý user, token, login/logout state)
- [x] Tạo TypeScript types/interfaces cho API responses (`src/types/`)

## Giai đoạn 2: Service Layer
- [x] `src/services/authService.ts` — register, login, OTP, refresh, logout, google login, forgot/reset password
- [x] `src/services/courseService.ts` — published courses, course detail, sections, lessons, resources, coupons
- [x] `src/services/searchService.ts` — search courses
- [x] `src/services/userService.ts` — profile, instructor profile, apply instructor
- [x] `src/services/orderService.ts` — cart CRUD, checkout, order history
- [x] `src/services/paymentService.ts` — payment status, topup
- [x] `src/services/learningService.ts` — enrollments, progress, complete, heartbeat
- [x] `src/services/reviewService.ts` — CRUD reviews, stats
- [x] `src/services/certificateService.ts` — list certs, verify
- [x] `src/services/walletService.ts` — balance, transactions
- [x] `src/services/notificationService.ts` — list, read, unread count
- [x] `src/services/adminService.ts` — applications, course approval

## Giai đoạn 3: Refactor Components
- [ ] Refactor [layout.tsx](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/layout.tsx) → sử dụng `AuthContext`
- [ ] Refactor [auth-modal.tsx](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/auth-modal.tsx) → gọi `authService` thực tế
- [ ] Refactor [navbar.tsx](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/navbar.tsx) → user info từ auth context, notification count
- [ ] Refactor [landing-page.tsx](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/landing-page.tsx) → gọi `courseService.getPublishedCourses()`
- [ ] Refactor [search-page.tsx](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/search-page.tsx) → gọi `searchService.search()`
- [ ] Refactor [course-detail.tsx](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/course-detail.tsx) → gọi `courseService.getCourseDetail()` + `reviewService`
- [ ] Refactor [cart-page.tsx](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/cart-page.tsx) → gọi `orderService.getCart()` 
- [ ] Refactor [checkout-page.tsx](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/checkout-page.tsx) → gọi `orderService.checkout()`
- [ ] Refactor [my-courses-page.tsx](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/my-courses-page.tsx) → gọi `learningService.getMyCourses()`

## Giai đoạn 4: Xác minh (Verification)
- [ ] Build thành công (no TypeScript errors)
- [ ] Kiểm tra trên browser: tất cả trang render tốt
