import React from "react";
import { Mail, Lock } from "lucide-react";
import { AuroraBackground } from "../Utils/AuroraBackground";
import { GradientText } from "../Components/GradiantText";
import { LogoIcon } from "../Utils/LogoIcon";
import { AuthInput } from "../Components/Authinput";
import { useState, useEffect } from "react";
import { useAuth } from "../Apicalls/useAuthStore.js";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

const LoginPage = () => {
  const [userData, setUserData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!userData.email || !userData.password) return;

    try {
      setLoading(true);
      await login(userData);
      setLoading(false);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-gray-900 text-white flex items-center justify-center p-4 overflow-hidden">
      <AuroraBackground />
      <div className="relative z-10 w-full max-w-md">
        <div className="flex justify-center mb-6">
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="flex items-center space-x-2 hover:opacity-75 transition-opacity duration-300"
          >
            <LogoIcon />
            <span className="font-bold text-xl font-heading text-gray-100">
              EchoNews
            </span>
          </a>
        </div>

        <div className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 p-8 shadow-2xl">
          <h2 className="text-3xl font-bold font-heading text-center text-gray-100 mb-2">
            Welcome <GradientText>Back</GradientText>
          </h2>
          <p className="text-center text-gray-400 mb-8">
            Login to your EchoNews account.
          </p>

          <form className="space-y-6" onSubmit={handleLogin}>
            <AuthInput
              id="email"
              type="email"
              value={userData.email}
              onChange={(e) => {
                setUserData({ ...userData, email: e.target.value });
              }}
              placeholder="Email Address"
              icon={Mail}
            />
            <AuthInput
              id="password"
              type="password"
              value={userData.password}
              onChange={(e) => {
                setUserData({ ...userData, password: e.target.value });
              }}
              placeholder="Password"
              icon={Lock}
            />
            <button
              type="submit"
              className="w-full text-white font-semibold py-3 px-8 rounded-lg bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:shadow-lg hover:shadow-fuchsia-500/40 transform hover:-translate-y-0.5 transition-all duration-300"
            >
              {loading ? "Logging In..." : "Log In"}
            </button>
          </form>

          <p className="text-center mt-6 text-sm text-gray-400">
            Don’t have an account?{" "}
            <Link
              to="/signup"
              className="font-semibold text-fuchsia-400 hover:text-fuchsia-300
              transition-colors"
            >
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
