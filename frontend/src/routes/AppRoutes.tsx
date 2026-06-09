import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Landing from "../pages/Landing";

import Dashboard from "../pages/Dashboard";
import MainLayout from "../layout/MainLayout";
import Alerts from "../pages/Alerts";
import Monitor from "../pages/Monitor";
import Manage from "../pages/Manage";
import Register from "../pages/Register";
 import Analyze from "../pages/Analyze";
import LoginParent from "../pages/LoginParent";
import LoginAdmin from "../pages/LoginAdmin";
const PageWrapper = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    transition={{ duration: 0.3 }}
  >
    {children}
  </motion.div>
);

const AppRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageWrapper>
              <Landing />
            </PageWrapper>
          }
        />

        <Route path="/login-admin" element={<LoginAdmin />} />
        <Route path="/login-parent" element={<LoginParent />} />


        <Route element={<MainLayout />}>
          <Route
            path="/dashboard"
            element={
              <PageWrapper>
                <Dashboard />
              </PageWrapper>
            }
          />

          

        <Route path="/register" element={<Register />} />

          

        <Route path="/manage" element={<Manage />} />

       

<Route path="/analyze" element={<Analyze />} />

          <Route path="/monitor" element={<Monitor />} />

          

        <Route path="/alerts" element={<Alerts />} />


        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </AnimatePresence>
  );
};

export default AppRoutes;
