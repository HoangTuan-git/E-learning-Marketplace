import { createBrowserRouter } from "react-router";
import { Layout } from "./components/layout";
import { LandingPage } from "./components/landing-page";
import { SearchPage } from "./components/search-page";
import { CourseDetail } from "./components/course-detail";
import { CartPage } from "./components/cart-page";
import { CheckoutPage } from "./components/checkout-page";
import { ProfilePage } from "./components/profile-page";
import { BecomeInstructorPage } from "./components/become-instructor";
import { MyCoursesPage } from "./components/my-courses-page";
import { StudentDashboard } from "./components/student/student-dashboard";
import { InstructorDashboard } from "./components/instructor/instructor-dashboard";
import { AdminDashboard } from "./components/admin/admin-dashboard";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: LandingPage },
      { path: "search", Component: SearchPage },
      { path: "course/:id", Component: CourseDetail },
      { path: "cart", Component: CartPage },
      { path: "checkout", Component: CheckoutPage },
      { path: "profile", Component: ProfilePage },
      { path: "my-courses", Component: MyCoursesPage },
      { path: "student/*", Component: StudentDashboard },
      { path: "become-instructor", Component: BecomeInstructorPage },
      { path: "instructor/*", Component: InstructorDashboard },
    ],
  },
  {
    path: "/admin/*",
    Component: AdminDashboard,
  },
]);