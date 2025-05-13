import { useLocation } from "react-router-dom";

import Footer from "../components/Footer/Footer";
import Header from "../components/Header/Header";
import Router from "../routes/Router";

// Define route groups
const authRoutes = [
  "/auth/",
  "/login",
];

const notFoundRoutes = [
  "/404",
  "/*",
];

const roleRoutes = [
  "/doctor/",
  "/admin/",
  "/receptionist/",
  "/pharmacist/",
  "/lab-technician/"
];

const roleBasedRoutes = [...roleRoutes, ...authRoutes, ...notFoundRoutes];

const Layout = () => {
  const location = useLocation();
  const { pathname } = location; // Destructure pathname directly

  // Check if the current path starts with any role-based route
  const hideHeaderFooter = roleBasedRoutes.some(prefix => pathname.startsWith(prefix));

  return (
    <>
      {!hideHeaderFooter && <Header />}
      <main>
        <Router />
      </main>
      {!hideHeaderFooter && <Footer />}
    </>
  );
};

export default Layout;