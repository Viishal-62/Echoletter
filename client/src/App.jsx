import { Routes, Route, Navigate } from "react-router-dom";
import EchoNews from "./Components/EchoNews";

import SignupPage from "./Pages/SignupPage";

import { ProtectedRoute } from "./Route/ProtectedRoute";
import { Toaster } from "react-hot-toast";
import { useAuth } from "./Apicalls/useAuthStore";
import { useEffect } from "react";
import LoginPage from "./Pages/Loginpage";
import DashboardPage from "./Pages/Dashboard";
import ListenPage from "./Pages/ListenPage";

export const App = () => {
  const { user, checkAuth } = useAuth();

  useEffect(() => {
    checkAuth();
  }, []);

  console.log(user);
  return (
    <>
      <Routes>
        <Route path="/" element={<EchoNews />} />
        <Route
          path="/login"
          element={!user ? <LoginPage /> : <Navigate to="/dashboard" replace />}
        />
        <Route
          path="/signup"
          element={
            !user ? <SignupPage /> : <Navigate to="/dashboard" replace />
          }
        />

        <Route
          path="/dashboard"
          element={user ? <DashboardPage /> : <Navigate to="/login" replace />}
        />
        <Route path="/listen" element={<ListenPage />} />
      </Routes>

      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3000,
          style: { background: "#111", color: "#fff" },
        }}
      />
    </>
  );
};
