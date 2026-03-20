# 📋 Tài liệu kết nối Backend ↔ Frontend

> **API Gateway Base URL**: `http://localhost:3000`
> Tất cả request từ frontend đều đi qua API Gateway. Mỗi response thành công có dạng: `{ success: true, data: {...} }`.
> Response lỗi: `{ success: false, error: { code: "ERROR_CODE", message: "..." } }`

## 🔐 Xác thực (Authentication)

Sử dụng JWT Bearer Token. Frontend cần gửi header:
```
Authorization: Bearer <accessToken>
```
- `accessToken` hết hạn sau **1h**, cần dùng `refreshToken` để lấy token mới.
- `refreshToken` hết hạn sau **7 ngày**.

### Token Payload (decoded từ accessToken)
```json
{
  "sub": "uuid-user-id",
  "email": "user@example.com",
  "roles": ["STUDENT", "INSTRUCTOR", "ADMIN"]
}
```

---

## 📁 Cấu trúc file frontend services

Dựa theo cấu trúc thư mục `src/services/`, cần tạo các file service sau:

| File Service | Mô tả |
|---|---|
| `axiosClient.js` | Axios instance chung, tự động gắn token, xử lý refresh token, base URL |
| `authService.js` | Đăng nhập, đăng ký, OTP, quên mật khẩu |
| `userService.js` | Hồ sơ cá nhân, đăng ký giảng viên |
| `courseService.js` | Khóa học, chương, bài học, tài nguyên, mã giảm giá |
| `searchService.js` | Tìm kiếm khóa học |
| `orderService.js` | Giỏ hàng, checkout, đơn hàng |
| `paymentService.js` | Thanh toán, nạp tiền |
| `learningService.js` | Ghi danh, tiến độ, xem bài |
| `reviewService.js` | Đánh giá khóa học |
| `certificateService.js` | Chứng chỉ |
| `walletService.js` | Ví, lịch sử giao dịch |
| `adminService.js` | Admin dashboard |
| `notificationService.js` | Thông báo |

---

## 🏠 1. Trang Chủ (Home / Khám phá)

**Page**: `src/pages/Home/Home.jsx`

### API cần gọi

#### 1.1. Lấy danh sách khóa học đã xuất bản (Published)
```
GET /api/v1/courses/published?page=1&limit=20
Auth: Không cần
```
**Response** `data`:
```json
{
  "items": [
    {
      "courseId": "uuid",
      "instructorId": "uuid",
      "title": "Tên khóa học",
      "slug": "ten-khoa-hoc",
      "description": "Mô tả",
      "topicId": "topic-id",
      "thumbnailUrl": "https://...",
      "basePrice": 500000,
      "salePrice": 299000,
      "currency": "VND",
      "status": "PUBLISHED",
      "totalSections": 5,
      "totalLessons": 30,
      "totalDurationSec": 36000,
      "ratingAvg": 4.5,
      "ratingCount": 120,
      "instructorName": "Nguyễn Văn A",
      "publishedAt": "2026-01-15T00:00:00Z"
    }
  ],
  "total": 100,
  "page": 1,
  "limit": 20
}
```

#### 1.2. Tìm kiếm khóa học (cho thanh search trên Home)
```
GET /api/v1/search?keyword=react&topicId=xxx&minPrice=0&maxPrice=500000&sortBy=rating&page=1&limit=20
Auth: Không cần
```
**Query params**:
| Param | Kiểu | Mô tả |
|---|---|---|
| `keyword` | string | Từ khóa tìm kiếm (case-insensitive) |
| `topicId` | string | Lọc theo chủ đề |
| `minPrice` | number | Giá tối thiểu |
| `maxPrice` | number | Giá tối đa |
| `sortBy` | string | `price_asc`, `price_desc`, `rating` (default: mới nhất) |
| `page` | number | Trang (default: 1) |
| `limit` | number | Số lượng (default: 20) |

**Response** `data`:
```json
{
  "items": [
    {
      "courseId": "uuid",
      "title": "Khóa học React",
      "slug": "khoa-hoc-react",
      "description": "Mô tả",
      "instructorId": "uuid",
      "instructorName": "Tên GV",
      "topicId": "topic-id",
      "basePrice": 500000,
      "salePrice": 299000,
      "currency": "VND",
      "ratingAvg": 4.5,
      "ratingCount": 50,
      "totalSections": 5,
      "totalLessons": 30,
      "totalDurationSec": 36000,
      "thumbnailUrl": "https://...",
      "publishedAt": "2026-01-15T00:00:00Z"
    }
  ],
  "total": 10,
  "page": 1,
  "limit": 20
}
```

#### 1.3. Thông báo (Icon chuông trên Header)
```
GET /api/v1/notifications/unread-count
Auth: ✅ Bearer Token
```
**Response** `data`:
```json
{ "unreadCount": 5 }
```

---

## 🔑 2. Xác thực (Auth)

**Pages**: `src/pages/Login/`, `src/pages/Register/`, `src/pages/ForgotPassword/`

### 2.1. Đăng ký
```
POST /api/v1/auth/register
Auth: Không cần
```
**Request body**:
```json
{ "email": "user@example.com", "password": "StrongP@ss1" }
```
**Response** `data` (status 201):
```json
{
  "email": "user@example.com",
  "requiresVerification": true,
  "message": "OTP sent to email"
}
```
> ⚠️ Sau khi đăng ký, chuyển sang màn hình nhập OTP.

### 2.2. Xác thực OTP (sau đăng ký)
```
POST /api/v1/auth/verify-registration-otp
Auth: Không cần
```
**Request body**:
```json
{ "email": "user@example.com", "otp": "123456" }
```
**Response** `data`:
```json
{
  "user": { "id": "uuid", "email": "user@example.com", "roles": ["STUDENT"] },
  "accessToken": "eyJhbGci...",
  "refreshToken": "a1b2c3d4e5f6..."
}
```
> ✅ Lưu `accessToken` + `refreshToken` vào localStorage/cookie. Chuyển về trang chủ.

### 2.3. Gửi lại OTP
```
POST /api/v1/auth/resend-registration-otp
Auth: Không cần
```
**Request body**:
```json
{ "email": "user@example.com" }
```
**Response** `data`:
```json
{ "message": "If the email exists and is pending verification, a new OTP has been sent." }
```

### 2.4. Đăng nhập
```
POST /api/v1/auth/login
Auth: Không cần
```
**Request body**:
```json
{ "email": "user@example.com", "password": "StrongP@ss1" }
```
**Response** `data`:
```json
{
  "user": { "id": "uuid", "email": "user@example.com", "roles": ["STUDENT"] },
  "accessToken": "eyJhbGci...",
  "refreshToken": "a1b2c3d4e5f6..."
}
```

### 2.5. Đăng nhập bằng Google
```
POST /api/v1/auth/google
Auth: Không cần
```
**Request body**:
```json
{ "idToken": "google-id-token-from-google-signin" }
```
**Response** `data`: Giống response đăng nhập (2.4)

### 2.6. Refresh Token
```
POST /api/v1/auth/refresh-token
Auth: Không cần
```
**Request body**:
```json
{ "refreshToken": "a1b2c3d4e5f6..." }
```
**Response** `data`:
```json
{
  "accessToken": "new-access-token",
  "refreshToken": "new-refresh-token"
}
```
> 🔄 Nên cài đặt Axios Interceptor tự động gọi khi nhận lỗi 401.

### 2.7. Đăng xuất
```
POST /api/v1/auth/logout
Auth: Không cần (nhưng cần refreshToken trong body)
```
**Request body**:
```json
{ "refreshToken": "a1b2c3d4e5f6..." }
```
**Response**: `{ success: true, message: "Logged out successfully" }`

### 2.8. Quên mật khẩu
```
POST /api/v1/auth/forgot-password
Auth: Không cần
```
**Request body**:
```json
{ "email": "user@example.com" }
```
**Response** `data`:
```json
{ "message": "If the email exists, a reset link has been sent", "resetToken": "abc123..." }
```

### 2.9. Đặt lại mật khẩu
```
POST /api/v1/auth/reset-password
Auth: Không cần
```
**Request body**:
```json
{ "token": "reset-token-from-email", "newPassword": "NewP@ss123" }
```
**Response** `data`:
```json
{ "message": "Password reset successfully" }
```

---

## 🔎 3. Tìm kiếm & Khám phá

### 3.1. Trang kết quả tìm kiếm
**Page**: `src/pages/Search/SearchResults.jsx`

→ Dùng API **1.2** (Search) ở trên.

### 3.2. Trang chi tiết khóa học (Course Landing Page)
**Page**: `src/pages/Course/CourseDetail.jsx`

#### Lấy chi tiết khóa học (public)
```
GET /api/v1/courses/:courseId
Auth: Không cần
```
**Response** `data`:
```json
{
  "course": {
    "courseId": "uuid",
    "instructorId": "uuid",
    "title": "Tên khóa học",
    "slug": "ten-khoa-hoc",
    "description": "Mô tả đầy đủ",
    "objectives": ["Mục tiêu 1", "Mục tiêu 2"],
    "requirements": ["Yêu cầu 1"],
    "outcomes": ["Kết quả 1"],
    "topicId": "topic-id",
    "thumbnailUrl": "https://...",
    "basePrice": 500000,
    "salePrice": 299000,
    "currency": "VND",
    "status": "PUBLISHED",
    "totalSections": 5,
    "totalLessons": 30,
    "totalDurationSec": 36000,
    "ratingAvg": 4.5,
    "ratingCount": 120,
    "instructorName": "Nguyễn Văn A"
  },
  "sections": [
    { "_id": "section-id", "courseId": "uuid", "title": "Chương 1", "orderIndex": 0 }
  ],
  "lessons": [
    {
      "_id": "lesson-id",
      "title": "Bài 1: Giới thiệu",
      "sectionId": "section-id",
      "orderIndex": 0,
      "durationSec": 600,
      "isPreview": true,
      "videoUrl": "https://... (chỉ có nếu isPreview=true)"
    }
  ]
}
```

#### Lấy đánh giá của khóa học
```
GET /api/v1/reviews/course/:courseId?page=1&limit=20
Auth: Không cần
```
**Response** `data`:
```json
{
  "items": [
    {
      "_id": "review-id",
      "studentId": "uuid",
      "courseId": "uuid",
      "rating": 5,
      "comment": "Khóa học rất hay!",
      "status": "ACTIVE",
      "createdAt": "2026-01-20T00:00:00Z"
    }
  ],
  "total": 50,
  "page": 1,
  "limit": 20
}
```

#### Lấy thống kê đánh giá
```
GET /api/v1/reviews/course/:courseId/stats
Auth: Không cần
```
**Response** `data`:
```json
{ "ratingAvg": 4.5, "ratingCount": 120 }
```

#### Lấy thông tin giảng viên (hiển thị trên trang khóa học)
```
GET /api/v1/users/instructor/:userId
Auth: Không cần
```
**Response** `data`:
```json
{
  "userId": "uuid",
  "displayName": "Nguyễn Văn A",
  "bio": "Giảng viên 10 năm kinh nghiệm...",
  "avatarUrl": "https://...",
  "status": "ACTIVE"
}
```

---

## 🛒 4. Mua hàng & Thanh toán

### 4.1. Giỏ hàng (Cart)
**Page**: `src/pages/Cart/Cart.jsx`

#### Xem giỏ hàng
```
GET /api/v1/orders/cart
Auth: ✅ Bearer Token
```
**Response** `data`:
```json
{
  "id": "cart-uuid",
  "studentId": "uuid",
  "items": [
    {
      "id": "cart-item-uuid",
      "cartId": "cart-uuid",
      "courseId": "course-uuid",
      "titleSnapshot": "Tên khóa học",
      "priceSnapshot": 299000,
      "instructorId": "instructor-uuid",
      "addedAt": "2026-01-20T00:00:00Z"
    }
  ]
}
```

#### Thêm vào giỏ hàng
```
POST /api/v1/orders/cart
Auth: ✅ Bearer Token
```
**Request body**:
```json
{ "courseId": "course-uuid" }
```

#### Xóa khỏi giỏ hàng
```
DELETE /api/v1/orders/cart/:courseId
Auth: ✅ Bearer Token
```

### 4.2. Thanh toán (Checkout)
**Page**: `src/pages/Checkout/Checkout.jsx`

```
POST /api/v1/orders/checkout
Auth: ✅ Bearer Token
```
**Request body**:
```json
{
  "couponCode": "DISCOUNT20",
  "couponCourseId": "course-uuid-để-áp-dụng-coupon",
  "paymentProvider": "MOCK"
}
```
> **paymentProvider** có thể là: `"MOCK"` (test), `"STRIPE"`, `"MOMO"`

**Response** `data` (status 201):
```json
{
  "order": {
    "id": "order-uuid",
    "studentId": "uuid",
    "status": "PAID",
    "total": 299000,
    "couponCode": "DISCOUNT20",
    "discountAmount": 50000,
    "paymentIntentId": "payment-intent-uuid",
    "paidAt": "2026-01-20T00:00:00Z",
    "items": [
      {
        "courseId": "course-uuid",
        "instructorId": "instructor-uuid",
        "titleSnapshot": "Tên khóa học",
        "originalPrice": 299000,
        "finalPrice": 249000
      }
    ]
  },
  "paymentIntentId": "payment-intent-uuid",
  "checkoutUrl": "https://checkout.stripe.com/... (null nếu MOCK)"
}
```

> **Flow xử lý trên frontend**:
> - Nếu `checkoutUrl` !== null → Redirect user đến URL đó (Stripe/MoMo checkout page)
> - Nếu `checkoutUrl` === null (MOCK) → `order.status` đã là `"PAID"` → chuyển sang trang success
> - Sau khi thanh toán Stripe/MoMo xong, user được redirect về `/payment/success?session_id=xxx`

### 4.3. Kết quả thanh toán
**Page**: `src/pages/Payment/PaymentSuccess.jsx`, `src/pages/Payment/PaymentCancel.jsx`

#### Kiểm tra trạng thái thanh toán
```
GET /api/v1/payments/:paymentIntentId/status
Auth: ✅ Bearer Token
```
**Response** `data`:
```json
{
  "id": "payment-intent-uuid",
  "type": "ORDER_PAY",
  "studentId": "uuid",
  "orderId": "order-uuid",
  "amount": 299000,
  "currency": "VND",
  "provider": "STRIPE",
  "status": "SUCCEEDED",
  "providerIntentId": "stripe-session-id",
  "checkoutUrl": "https://..."
}
```

### 4.4. Lịch sử đơn hàng
```
GET /api/v1/orders/orders?page=1&limit=20
Auth: ✅ Bearer Token
```
**Response** `data`:
```json
{
  "items": [
    {
      "id": "order-uuid",
      "studentId": "uuid",
      "status": "PAID",
      "total": 299000,
      "couponCode": null,
      "discountAmount": null,
      "paymentIntentId": "uuid",
      "paidAt": "2026-01-20T00:00:00Z",
      "createdAt": "2026-01-20T00:00:00Z",
      "items": [...]
    }
  ],
  "total": 5,
  "page": 1,
  "limit": 20
}
```

#### Chi tiết đơn hàng
```
GET /api/v1/orders/orders/:orderId
Auth: ✅ Bearer Token
```

---

## 👨‍🎓 5. Khu vực Học Viên (Student Area)

### 5.1. Bảng điều khiển học tập (My Learning)
**Page**: `src/pages/MyLearning/MyLearning.jsx`

#### Danh sách khóa học đã ghi danh
```
GET /api/v1/learning/my-courses?page=1&limit=20
Auth: ✅ Bearer Token
```
**Response** `data`:
```json
{
  "items": [
    {
      "studentId": "uuid",
      "courseId": "course-uuid",
      "instructorId": "instructor-uuid",
      "titleSnapshot": "Tên khóa học",
      "status": "ACTIVE",
      "progressPercent": 45,
      "enrolledAt": "2026-01-20T00:00:00Z",
      "completedAt": null
    }
  ],
  "total": 10,
  "page": 1,
  "limit": 20
}
```
> `status`: `"ACTIVE"` (đang học) hoặc `"COMPLETED"` (đã hoàn thành)

### 5.2. Màn hình vào học (Course Player)
**Page**: `src/pages/CoursePlayer/CoursePlayer.jsx`

#### Lấy thông tin ghi danh + khóa học
```
GET /api/v1/learning/enrollments/:courseId
Auth: ✅ Bearer Token
```
**Response** `data`:
```json
{
  "studentId": "uuid",
  "courseId": "course-uuid",
  "instructorId": "uuid",
  "titleSnapshot": "Tên khóa học",
  "status": "ACTIVE",
  "progressPercent": 45,
  "enrolledAt": "2026-01-20T00:00:00Z"
}
```

#### Lấy tiến độ từng bài học
```
GET /api/v1/learning/:courseId/progress
Auth: ✅ Bearer Token
```
**Response** `data` (array):
```json
[
  {
    "studentId": "uuid",
    "courseId": "course-uuid",
    "lessonId": "lesson-uuid",
    "completed": true,
    "completedAt": "2026-01-20T00:00:00Z",
    "watchTimeSec": 580,
    "lastHeartbeatAt": "2026-01-20T10:30:00Z"
  }
]
```

#### Đánh dấu bài học hoàn thành
```
POST /api/v1/learning/:courseId/complete
Auth: ✅ Bearer Token
```
**Request body**:
```json
{ "lessonId": "lesson-uuid" }
```
**Response** `data`:
```json
{ "progressPercent": 50, "completed": false }
```
> Khi `completed: true` → khóa học đã hoàn thành, chứng chỉ tự động cấp qua event.

#### Gửi heartbeat xem video (mỗi ~30 giây)
```
POST /api/v1/learning/:courseId/watch-session
Auth: ✅ Bearer Token
```
**Request body**:
```json
{ "lessonId": "lesson-uuid", "deltaWatchSec": 30 }
```
**Response** `data`:
```json
{ "recorded": 30, "watchTimeSec": 580 }
```
> ⚠️ Frontend cần setInterval ~30s để gửi heartbeat khi user đang xem video.
> Server cap max 35s/lần, min 20s giữa 2 heartbeat (skip trong dev mode).

#### Lấy nội dung bài học (sections + lessons có video)
```
GET /api/v1/courses/:courseId
Auth: Không cần
```
> Dùng cùng API chi tiết khóa học (3.2). Video URL chỉ trả về cho bài `isPreview: true`.
> Với bài đã enrolled, frontend cần fetch từ course-service hoặc dùng data từ enrollment.

#### Lấy tài nguyên bài học
```
GET /api/v1/courses/:courseId/sections/:sectionId/lessons/:lessonId/resources
Auth: Không cần
```
**Response** `data` (array):
```json
[
  {
    "_id": "resource-id",
    "lessonId": "lesson-id",
    "title": "Slide bài giảng",
    "type": "PDF",
    "url": "https://..."
  }
]
```

### 5.3. Hồ sơ cá nhân & Cài đặt (Profile)
**Page**: `src/pages/Profile/Profile.jsx`

#### Lấy hồ sơ
```
GET /api/v1/users/me
Auth: ✅ Bearer Token
```
**Response** `data`:
```json
{
  "userId": "uuid",
  "fullName": "Nguyễn Văn A",
  "avatarUrl": "https://...",
  "phone": "0901234567",
  "bio": "Giới thiệu bản thân"
}
```

#### Cập nhật hồ sơ
```
PUT /api/v1/users/me
Auth: ✅ Bearer Token
```
**Request body** (gửi các field cần update):
```json
{
  "fullName": "Nguyễn Văn B",
  "avatarUrl": "https://new-avatar.jpg",
  "phone": "0909876543",
  "bio": "Bio mới"
}
```

### 5.4. Ví & Lịch sử giao dịch (Wallet)
**Page**: `src/pages/Wallet/Wallet.jsx`

#### Xem số dư ví
```
GET /api/v1/wallet/balance
Auth: ✅ Bearer Token
```
**Response** `data`:
```json
{ "balance": 1500000 }
```

#### Lịch sử giao dịch
```
GET /api/v1/wallet/transactions?page=1&limit=20
Auth: ✅ Bearer Token
```
**Response** `data`:
```json
{
  "items": [
    {
      "id": "tx-uuid",
      "walletId": "wallet-uuid",
      "type": "CREDIT",
      "amount": 500000,
      "description": "Wallet top-up",
      "refType": "TOPUP",
      "refId": "ref-uuid",
      "createdAt": "2026-01-20T00:00:00Z"
    }
  ],
  "total": 10,
  "page": 1,
  "limit": 20
}
```
> `type`: `"CREDIT"` (nạp/nhận) hoặc `"DEBIT"` (trừ/rút).
> `refType`: `"TOPUP"`, `"INSTRUCTOR_EARNING"`, etc.

#### Nạp tiền vào ví
```
POST /api/v1/payments/topup
Auth: ✅ Bearer Token
```
**Request body**:
```json
{
  "amount": 500000,
  "provider": "STRIPE"
}
```
**Response** `data`:
```json
{
  "id": "payment-intent-uuid",
  "type": "TOPUP",
  "amount": 500000,
  "status": "PENDING",
  "checkoutUrl": "https://checkout.stripe.com/..."
}
```
> Redirect user đến `checkoutUrl` để hoàn tất nạp tiền.

### 5.5. Chứng chỉ của tôi (My Certificates)
**Page**: `src/pages/Certificates/MyCertificates.jsx`

#### Danh sách chứng chỉ
```
GET /api/v1/certificates
Auth: ✅ Bearer Token
```
**Response** `data` (array):
```json
[
  {
    "_id": "cert-id",
    "studentId": "uuid",
    "courseId": "course-uuid",
    "enrollmentId": "enrollment-id",
    "certificateNo": "CERT-1708000000-A1B2C3D4",
    "verificationUrl": "/api/v1/certificates/verify/CERT-...",
    "issuedAt": "2026-01-25T00:00:00Z"
  }
]
```

#### Xác thực chứng chỉ (public)
```
GET /api/v1/certificates/verify/:certificateId
Auth: Không cần
```
**Response** `data`:
```json
{
  "valid": true,
  "certificate": { ... }
}
```

### 5.6. Đánh giá khóa học
#### Tạo đánh giá
```
POST /api/v1/reviews
Auth: ✅ Bearer Token
```
**Request body**:
```json
{ "courseId": "course-uuid", "rating": 5, "comment": "Khóa học tuyệt vời!" }
```
> ⚠️ Học viên phải đã enrolled trong khóa học mới được đánh giá. Mỗi học viên chỉ đánh giá 1 lần/khóa.

#### Cập nhật đánh giá
```
PUT /api/v1/reviews/:reviewId
Auth: ✅ Bearer Token
```
**Request body**:
```json
{ "rating": 4, "comment": "Cập nhật nhận xét" }
```

#### Xoá đánh giá
```
DELETE /api/v1/reviews/:reviewId
Auth: ✅ Bearer Token
```

### 5.7. Thông báo
**Component**: `src/components/layout/NotificationDropdown.jsx`

#### Danh sách thông báo
```
GET /api/v1/notifications?page=1&limit=20
Auth: ✅ Bearer Token
```
**Response** `data`:
```json
{
  "items": [
    {
      "_id": "notif-id",
      "userId": "uuid",
      "type": "ORDER_PAID",
      "title": "Payment Successful",
      "message": "Your order has been confirmed. Courses: React Basics",
      "data": { "orderId": "order-uuid" },
      "read": false,
      "createdAt": "2026-01-20T00:00:00Z"
    }
  ],
  "total": 20,
  "page": 1,
  "limit": 20
}
```
> `type` có thể là: `ORDER_PAID`, `CERTIFICATE_ISSUED`, `COURSE_PUBLISHED`, `INSTRUCTOR_APPROVED`

#### Đánh dấu đã đọc 1 thông báo
```
PUT /api/v1/notifications/:notificationId/read
Auth: ✅ Bearer Token
```

#### Đánh dấu tất cả đã đọc
```
PUT /api/v1/notifications/read-all
Auth: ✅ Bearer Token
```

#### Đếm thông báo chưa đọc
```
GET /api/v1/notifications/unread-count
Auth: ✅ Bearer Token
```

### 5.8. Đăng ký làm giảng viên
```
POST /api/v1/users/instructor/apply
Auth: ✅ Bearer Token
```
**Request body**:
```json
{
  "fullName": "Nguyễn Văn A",
  "expertise": "Web Development",
  "experience": "5 năm kinh nghiệm...",
  "motivation": "Muốn chia sẻ kiến thức..."
}
```

#### Xem trạng thái đơn đăng ký
```
GET /api/v1/users/instructor/application
Auth: ✅ Bearer Token
```
**Response** `data`:
```json
{
  "userId": "uuid",
  "data": { "fullName": "...", "expertise": "...", ... },
  "status": "PENDING",
  "createdAt": "2026-01-20T00:00:00Z"
}
```
> `status`: `"PENDING"` | `"APPROVED"` | `"REJECTED"`

---

## 👨‍🏫 6. Khu vực Giảng Viên (Instructor Dashboard)

> Tất cả API trong khu vực này yêu cầu user có role `INSTRUCTOR`.

### 6.1. Quản lý khóa học

#### Danh sách khóa học của tôi
```
GET /api/v1/courses/instructor/mine?page=1&limit=20
Auth: ✅ Bearer Token (INSTRUCTOR)
```
**Response** `data`:
```json
{
  "items": [
    {
      "courseId": "uuid",
      "title": "Khóa học React",
      "status": "DRAFT",
      "basePrice": 500000,
      "salePrice": 299000,
      "totalSections": 5,
      "totalLessons": 30,
      "ratingAvg": 4.5,
      "ratingCount": 50,
      "createdAt": "2026-01-10T00:00:00Z"
    }
  ],
  "total": 5,
  "page": 1,
  "limit": 20
}
```

#### Tạo khóa học mới
```
POST /api/v1/courses
Auth: ✅ Bearer Token (INSTRUCTOR)
```
**Request body**:
```json
{
  "title": "Khóa học mới",
  "description": "Mô tả khóa học",
  "objectives": ["Mục tiêu 1"],
  "requirements": ["Yêu cầu 1"],
  "outcomes": ["Kết quả 1"],
  "topicId": "topic-id",
  "thumbnailUrl": "https://...",
  "basePrice": 500000,
  "salePrice": 299000
}
```

#### Cập nhật khóa học
```
PUT /api/v1/courses/:courseId
Auth: ✅ Bearer Token (INSTRUCTOR)
```
> ⚠️ Chỉ cho phép khi `status` là `DRAFT` hoặc `NEEDS_FIXES`. Không thể sửa khi đã `SUBMITTED` hoặc `PUBLISHED`.

#### Xoá khóa học
```
DELETE /api/v1/courses/:courseId
Auth: ✅ Bearer Token (INSTRUCTOR)
```
> Soft delete. Không thể xoá khi đã `SUBMITTED` hoặc `PUBLISHED`.

#### Gửi khóa học để duyệt
```
POST /api/v1/courses/:courseId/submit
Auth: ✅ Bearer Token (INSTRUCTOR)
```
> Chuyển status từ `DRAFT`/`NEEDS_FIXES` → `SUBMITTED`

#### Xem trước khóa học
```
GET /api/v1/courses/:courseId/preview
Auth: ✅ Bearer Token (INSTRUCTOR)
```
**Response** `data`:
```json
{
  "course": { ... },
  "sections": [ ... ],
  "lessons": [ ... ]
}
```

### 6.2. Quản lý Chương (Section)

#### Tạo chương
```
POST /api/v1/courses/:courseId/sections
Auth: ✅ Bearer Token (INSTRUCTOR)
```
**Request body**:
```json
{ "title": "Chương 1: Giới thiệu", "orderIndex": 0 }
```

#### Danh sách chương
```
GET /api/v1/courses/:courseId/sections
Auth: Không cần
```

#### Cập nhật chương
```
PUT /api/v1/courses/:courseId/sections/:sectionId
Auth: ✅ Bearer Token (INSTRUCTOR)
```

#### Xoá chương
```
DELETE /api/v1/courses/:courseId/sections/:sectionId
Auth: ✅ Bearer Token (INSTRUCTOR)
```

#### Sắp xếp lại chương
```
PUT /api/v1/courses/:courseId/sections/reorder
Auth: ✅ Bearer Token (INSTRUCTOR)
```
**Request body**:
```json
{ "orderedIds": ["section-id-1", "section-id-2", "section-id-3"] }
```

### 6.3. Quản lý Bài học (Lesson)

#### Tạo bài học
```
POST /api/v1/courses/:courseId/sections/:sectionId/lessons
Auth: ✅ Bearer Token (INSTRUCTOR)
```
**Request body**:
```json
{
  "title": "Bài 1: Hello World",
  "videoUrl": "https://...",
  "durationSec": 600,
  "isPreview": false,
  "orderIndex": 0
}
```

#### Danh sách bài học trong chương
```
GET /api/v1/courses/:courseId/sections/:sectionId/lessons
Auth: Không cần
```

#### Cập nhật bài học
```
PUT /api/v1/courses/:courseId/sections/:sectionId/lessons/:lessonId
Auth: ✅ Bearer Token (INSTRUCTOR)
```

#### Xoá bài học
```
DELETE /api/v1/courses/:courseId/sections/:sectionId/lessons/:lessonId
Auth: ✅ Bearer Token (INSTRUCTOR)
```

#### Sắp xếp lại bài học
```
PUT /api/v1/courses/:courseId/sections/:sectionId/lessons/reorder
Auth: ✅ Bearer Token (INSTRUCTOR)
```
**Request body**:
```json
{ "orderedIds": ["lesson-id-1", "lesson-id-2"] }
```

### 6.4. Quản lý Tài nguyên (Resource)

#### Thêm tài nguyên cho bài học
```
POST /api/v1/courses/:courseId/sections/:sectionId/lessons/:lessonId/resources
Auth: ✅ Bearer Token (INSTRUCTOR)
```
**Request body**:
```json
{ "title": "Slide PDF", "type": "PDF", "url": "https://..." }
```

#### Xoá tài nguyên
```
DELETE /api/v1/courses/:courseId/sections/:sectionId/lessons/:lessonId/resources/:resourceId
Auth: ✅ Bearer Token (INSTRUCTOR)
```

### 6.5. Quản lý Mã giảm giá (Coupon)

#### Tạo coupon
```
POST /api/v1/courses/:courseId/coupons
Auth: ✅ Bearer Token (INSTRUCTOR)
```
**Request body**:
```json
{
  "code": "DISCOUNT20",
  "discountType": "PERCENT",
  "discountValue": 20,
  "maxUses": 100,
  "startAt": "2026-01-01T00:00:00Z",
  "endAt": "2026-12-31T23:59:59Z"
}
```
> `discountType`: `"PERCENT"` hoặc `"FIXED"`

#### Danh sách coupon
```
GET /api/v1/courses/:courseId/coupons
Auth: ✅ Bearer Token (INSTRUCTOR)
```

#### Xoá coupon
```
DELETE /api/v1/courses/:courseId/coupons/:couponId
Auth: ✅ Bearer Token (INSTRUCTOR)
```

### 6.6. Thống kê doanh thu (Instructor Wallet)

→ Dùng chung API Wallet ở mục **5.4**. Giao dịch loại `INSTRUCTOR_EARNING` hiển thị doanh thu từ bán khóa học.

### 6.7. Hồ sơ giảng viên

#### Xem hồ sơ giảng viên của mình
```
GET /api/v1/users/instructor/me
Auth: ✅ Bearer Token (INSTRUCTOR)
```

#### Cập nhật hồ sơ giảng viên
```
PUT /api/v1/users/instructor/me
Auth: ✅ Bearer Token (INSTRUCTOR)
```
**Request body**:
```json
{
  "displayName": "Tên hiển thị mới",
  "bio": "Giới thiệu mới",
  "avatarUrl": "https://..."
}
```

### 6.8. Xem đánh giá từ học viên

→ Dùng API **3.2** - Lấy đánh giá của khóa học (`GET /api/v1/reviews/course/:courseId`)

---

## 🛡️ 7. Quản trị hệ thống (Admin Dashboard)

> Tất cả API admin yêu cầu user có role `ADMIN`.

**Page**: `src/pages/Admin/AdminDashboard.jsx`

### 7.1. Quản lý đơn đăng ký giảng viên

#### Danh sách đơn đăng ký
```
GET /api/v1/admin/applications?status=PENDING&page=1&limit=20
Auth: ✅ Bearer Token (ADMIN)
```
**Response** `data`:
```json
{
  "items": [
    {
      "userId": "uuid",
      "data": { "fullName": "...", "expertise": "..." },
      "status": "PENDING",
      "avatarUrl": "https://...",
      "createdAt": "2026-01-20T00:00:00Z"
    }
  ],
  "total": 5,
  "page": 1,
  "limit": 20
}
```

#### Chi tiết đơn đăng ký
```
GET /api/v1/admin/applications/:applicationId
Auth: ✅ Bearer Token (ADMIN)
```

#### Duyệt giảng viên
```
POST /api/v1/admin/instructors/:userId/approve
Auth: ✅ Bearer Token (ADMIN)
```
**Response** `data`:
```json
{ "message": "Instructor <userId> approved successfully" }
```

#### Từ chối giảng viên
```
POST /api/v1/admin/instructors/:userId/reject
Auth: ✅ Bearer Token (ADMIN)
```

#### Cấm giảng viên
```
POST /api/v1/admin/instructors/:userId/ban
Auth: ✅ Bearer Token (ADMIN)
```

#### Bỏ cấm giảng viên
```
POST /api/v1/admin/instructors/:userId/unban
Auth: ✅ Bearer Token (ADMIN)
```

### 7.2. Phê duyệt khóa học

#### Danh sách khóa học chờ duyệt
```
GET /api/v1/admin/courses/submitted?page=1&limit=20
Auth: ✅ Bearer Token (ADMIN)
```

#### Chi tiết khóa học cần duyệt (kèm sections + lessons)
```
GET /api/v1/admin/courses/:courseId/review-detail
Auth: ✅ Bearer Token (ADMIN)
```
**Response** `data`:
```json
{
  "course": { ... },
  "sections": [ ... ],
  "lessons": [ ... ]
}
```

#### Phê duyệt xuất bản
```
POST /api/v1/admin/courses/:courseId/publish
Auth: ✅ Bearer Token (ADMIN)
```
> Chuyển status → `PUBLISHED`. Tự động index vào search, tạo snapshot cho learning-service, gửi thông báo cho instructor.

#### Yêu cầu sửa lại
```
POST /api/v1/admin/courses/:courseId/needs-fixes
Auth: ✅ Bearer Token (ADMIN)
```
> Chuyển status → `NEEDS_FIXES`. Instructor có thể sửa và submit lại.

---

## ⚙️ Cấu hình Axios Client (`src/services/axiosClient.js`)

```javascript
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: gắn accessToken
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: tự động refresh token khi 401
axiosClient.interceptors.response.use(
  (response) => response.data, // tự bóc { success, data } → trả về data trực tiếp
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const { data } = await axios.post(`${API_BASE_URL}/api/v1/auth/refresh-token`, { refreshToken });
        localStorage.setItem('accessToken', data.data.accessToken);
        localStorage.setItem('refreshToken', data.data.refreshToken);
        originalRequest.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return axiosClient(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
```

## 📁 File `.env` cho Frontend

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

---

## 🔗 Sơ đồ luồng sự kiện (Event-Driven Flows)

> Các sự kiện quan trọng mà frontend cần biết (xảy ra tự động ở backend):

| Sự kiện | Trigger | Kết quả |
|---|---|---|
| `user.created` | Sau verify OTP thành công | User Service tạo profile |
| `instructor.approved` | Admin approve instructor | Auth thêm role INSTRUCTOR, gửi notification |
| `course.published` | Admin publish course | Index vào search, snapshot cho learning, notification cho instructor |
| `order.paid` | Payment thành công | Learning tạo enrollment, Wallet ghi nhận doanh thu instructor, Notification |
| `course.enrolled` | Sau order.paid | Notification cho student |
| `course.completed` | Đủ 90% bài + 70% watch time | Certificate tự động cấp |
| `certificate.issued` | Sau course.completed | Notification cho student |
| `review.created` | Student tạo review | Course + Search cập nhật rating |

---

## 📊 Tóm tắt Status Enums

### Course Status
`DRAFT` → `SUBMITTED` → `PUBLISHED` hoặc `NEEDS_FIXES` → cycle lại

### Order Status
`PENDING` → `PAID` hoặc `CANCELLED`

### Payment Intent Status
`PENDING` → `SUCCEEDED` hoặc `FAILED`

### Enrollment Status
`ACTIVE` → `COMPLETED`

### Account Status
`PENDING_VERIFICATION` → `ACTIVE` | `LOCKED` | `BANNED`

### Instructor Application Status
`PENDING` → `APPROVED` | `REJECTED`

### User Roles
`STUDENT` (default), `INSTRUCTOR`, `ADMIN`
