# Refactor Frontend để kết nối Backend API

## Mô tả

Hiện tại frontend sử dụng 100% dữ liệu hardcoded (mock data trong [data.ts](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/data.ts) và inline trong components). Cần refactor để tạo services layer kết nối với backend API qua API Gateway (`http://localhost:3000`), theo tài liệu [FRONTEND_BACKEND_INTEGRATION.md](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/FRONTEND_BACKEND_INTEGRATION.md).

## User Review Required

> [!IMPORTANT]
> **Phạm vi refactor**: Kế hoạch này tập trung vào việc tạo infrastructure (axios client, auth context, types, services) và refactor **9 component chính** để gọi API thực. Các component thuộc `student/`, `instructor/`, `admin/` chưa được refactor trong lần này — sẽ thực hiện ở phase sau.

> [!WARNING]
> **Xử lý lỗi API**: Khi API backend chưa chạy, các component sẽ hiện loading state rồi hiện lỗi kết nối. Dữ liệu mock trong [data.ts](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/data.ts) sẽ được giữ lại làm **fallback** để app vẫn hoạt động khi không có backend.

---

## Proposed Changes

### Phase 1: Infrastructure

#### [NEW] [.env](file:///d:/Thiết kế trang web học trực tuyến/.env)
- Thêm biến `VITE_API_BASE_URL=http://localhost:3000` và `VITE_GOOGLE_CLIENT_ID`

#### [NEW] [types/index.ts](file:///d:/Thiết kế trang web học trực tuyến/src/types/index.ts)
- Định nghĩa TypeScript interfaces cho tất cả API entities:
  - `User`, `AuthTokens`, `LoginResponse`, `RegisterResponse`
  - [Course](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/course-detail.tsx#7-355), [CourseDetail](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/course-detail.tsx#7-355), [Section](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/search-page.tsx#26-29), `Lesson`, `Resource`
  - `CartItem`, [Cart](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/cart-page.tsx#7-99), `Order`, `OrderItem`
  - `Enrollment`, `LessonProgress`
  - [Review](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/course-detail.tsx#62-78), `ReviewStats`
  - `Certificate`
  - `WalletBalance`, `Transaction`
  - `Notification`
  - `PaginatedResponse<T>`, `ApiResponse<T>`

#### [NEW] [axiosClient.ts](file:///d:/Thiết kế trang web học trực tuyến/src/services/axiosClient.ts)
- Tạo axios instance với base URL từ env
- Request interceptor: tự động gắn `Bearer <accessToken>` từ localStorage
- Response interceptor: 
  - Tự bóc `response.data` (vì API trả `{ success, data }`)
  - Auto refresh token khi nhận 401, redirect `/login` nếu refresh thất bại

#### [NEW] [AuthContext.tsx](file:///d:/Thiết kế trang web học trực tuyến/src/contexts/AuthContext.tsx)
- React Context quản lý:
  - `user: User | null`, `isLoggedIn: boolean`, `isLoading: boolean`
  - `login(email, password)`, `register(email, password)`, `loginWithGoogle(idToken)`
  - `verifyOtp(email, otp)`, `logout()`
- Khi mount: kiểm tra `accessToken` trong localStorage → gọi `GET /api/v1/users/me` để khôi phục session
- Lưu token vào localStorage

---

### Phase 2: Service Layer (12 files)

Mỗi file export các function gọi API tương ứng:

#### [NEW] [authService.ts](file:///d:/Thiết kế trang web học trực tuyến/src/services/authService.ts)
- `register`, `verifyRegistrationOtp`, `resendOtp`, `login`, `googleLogin`, `refreshToken`, `logout`, `forgotPassword`, `resetPassword`

#### [NEW] [courseService.ts](file:///d:/Thiết kế trang web học trực tuyến/src/services/courseService.ts)
- `getPublishedCourses`, `getCourseDetail`, `getSections`, `getLessons`, `getLessonResources`
- Instructor: `getMyCourses`, `createCourse`, `updateCourse`, `deleteCourse`, `submitCourse`, `previewCourse`
- Sections/Lessons/Resources CRUD + reorder
- Coupons CRUD

#### [NEW] [searchService.ts](file:///d:/Thiết kế trang web học trực tuyến/src/services/searchService.ts)
- `searchCourses(params)` — keyword, topicId, price range, sort, pagination

#### [NEW] [userService.ts](file:///d:/Thiết kế trang web học trực tuyến/src/services/userService.ts)
- `getProfile`, `updateProfile`, `getInstructorPublicProfile`
- `applyInstructor`, `getApplicationStatus`, `getInstructorProfile`, `updateInstructorProfile`

#### [NEW] [orderService.ts](file:///d:/Thiết kế trang web học trực tuyến/src/services/orderService.ts)
- `getCart`, `addToCart`, `removeFromCart`, `checkout`, `getOrders`, `getOrderDetail`

#### [NEW] [paymentService.ts](file:///d:/Thiết kế trang web học trực tuyến/src/services/paymentService.ts)
- `getPaymentStatus`, `topup`

#### [NEW] [learningService.ts](file:///d:/Thiết kế trang web học trực tuyến/src/services/learningService.ts)
- `getMyCourses`, `getEnrollment`, `getProgress`, `completeLesson`, `sendHeartbeat`

#### [NEW] [reviewService.ts](file:///d:/Thiết kế trang web học trực tuyến/src/services/reviewService.ts)
- `getCourseReviews`, `getReviewStats`, `createReview`, `updateReview`, `deleteReview`

#### [NEW] [certificateService.ts](file:///d:/Thiết kế trang web học trực tuyến/src/services/certificateService.ts)
- `getMyCertificates`, `verifyCertificate`

#### [NEW] [walletService.ts](file:///d:/Thiết kế trang web học trực tuyến/src/services/walletService.ts)
- `getBalance`, `getTransactions`

#### [NEW] [notificationService.ts](file:///d:/Thiết kế trang web học trực tuyến/src/services/notificationService.ts)
- `getNotifications`, `markAsRead`, `markAllAsRead`, `getUnreadCount`

#### [NEW] [adminService.ts](file:///d:/Thiết kế trang web học trực tuyến/src/services/adminService.ts)
- `getApplications`, `getApplicationDetail`, `approveInstructor`, `rejectInstructor`, `banInstructor`, `unbanInstructor`
- `getSubmittedCourses`, `getCourseReviewDetail`, `publishCourse`, `needsFixes`

---

### Phase 3: Refactor Components

#### [MODIFY] [layout.tsx](file:///d:/Thiết kế trang web học trực tuyến/src/app/components/layout.tsx)
- Wrap toàn bộ app trong `<AuthProvider>`
- Thay `useState(false)` bằng `useAuth()` context
- Cập nhật [LayoutContext](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/layout.tsx#7-11) để expose `user`, `isLoggedIn`, [openLoginModal](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/layout.tsx#39-40)

#### [MODIFY] [auth-modal.tsx](file:///d:/Thiết kế trang web học trực tuyến/src/app/components/auth-modal.tsx)
- Gọi `authService.login()` / `authService.register()` thực tế
- Thêm loading state, error handling, hiển thị lỗi
- Thêm flow OTP sau đăng ký
- Thêm nút Quên mật khẩu
- Google login gọi `authService.googleLogin()`

#### [MODIFY] [navbar.tsx](file:///d:/Thiết kế trang web học trực tuyến/src/app/components/navbar.tsx)
- Lấy user info (name, avatar, email) từ auth context thay vì hardcode
- Gọi `notificationService.getUnreadCount()` cho badge chuông
- Cart count từ `orderService.getCart()`

#### [MODIFY] [landing-page.tsx](file:///d:/Thiết kế trang web học trực tuyến/src/app/components/landing-page.tsx)
- Gọi `courseService.getPublishedCourses()` khi mount, fallback [data.ts](file:///d:/Thi%E1%BA%BFt%20k%E1%BA%BF%20trang%20web%20h%E1%BB%8Dc%20tr%E1%BB%B1c%20tuy%E1%BA%BFn/src/app/components/data.ts) nếu API lỗi
- Loading skeleton khi đang fetch

#### [MODIFY] [search-page.tsx](file:///d:/Thiết kế trang web học trực tuyến/src/app/components/search-page.tsx)
- Gọi `searchService.searchCourses()` thay vì filter `courses` local
- Map search params (keyword, sort, filters) vào query params API
- Loading state + pagination

#### [MODIFY] [course-detail.tsx](file:///d:/Thiết kế trang web học trực tuyến/src/app/components/course-detail.tsx)
- Gọi `courseService.getCourseDetail(id)` để lấy course + sections + lessons
- Gọi `reviewService.getCourseReviews(courseId)` thay mock reviews
- Gọi `reviewService.createReview()` khi submit đánh giá
- Gọi `userService.getInstructorPublicProfile(instructorId)` cho tab giảng viên
- Gọi `orderService.addToCart(courseId)` khi click "Thêm vào giỏ hàng"

#### [MODIFY] [cart-page.tsx](file:///d:/Thiết kế trang web học trực tuyến/src/app/components/cart-page.tsx)
- Gọi `orderService.getCart()` thay `courses.slice(0,3)`
- Gọi `orderService.removeFromCart(courseId)` khi xóa

#### [MODIFY] [checkout-page.tsx](file:///d:/Thiết kế trang web học trực tuyến/src/app/components/checkout-page.tsx)
- Gọi `orderService.checkout()` thay vì `setCompleted(true)`
- Xử lý redirect đến `checkoutUrl` (Stripe/MoMo) hoặc hiện success (MOCK)
- Map payment method: `card` → `STRIPE`, `momo` → `MOMO`, default → `MOCK`

#### [MODIFY] [my-courses-page.tsx](file:///d:/Thiết kế trang web học trực tuyến/src/app/components/my-courses-page.tsx)
- Gọi `learningService.getMyCourses()` thay mock data
- Map `status` (`ACTIVE`/`COMPLETED`) vào filter tabs

---

## Verification Plan

### Automated Tests
- Không có test framework hiện tại trong dự án (không có vitest/jest). Sẽ xác minh bằng TypeScript build:
```bash
cd "d:\Thiết kế trang web học trực tuyến"
npx tsc --noEmit
```
- Đảm bảo `npm run build` (vite build) thành công không lỗi

### Manual Verification
- Chạy `npm run dev` và kiểm tra từng trang trên browser:
  1. **Trang chủ** — hiển thị loading rồi courses (hoặc fallback data nếu API chưa chạy)
  2. **Auth modal** — form đăng nhập/đăng ký gọi API, hiện lỗi nếu backend chưa chạy
  3. **Search** — gọi API search hoặc hiện lỗi gracefully
  4. **Course detail** — fetch course info từ API
  5. **Cart** — hiện giỏ hàng từ API
  6. **Checkout** — gọi checkout API
  7. **My courses** — hiện enrolled courses từ API
