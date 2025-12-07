import React, { useState } from "react";
import { User, Mail, Lock } from "lucide-react";
import { AuroraBackground } from "../Utils/AuroraBackground";
import { AuthInput } from "../Components/Authinput";
import { LogoIcon } from "../Utils/LogoIcon";
import { GradientText } from "../Components/GradiantText";
import { useAuth } from "../Apicalls/useAuthStore";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

const SignupPage = () => {
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const { signup } = useAuth();

  const handleSignup = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      await signup(userData);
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
            onClick={(e) => {
              e.preventDefault();
              setCurrentPage?.("home");
            }}
            className="flex items-center space-x-2"
          >
            <LogoIcon />
            <span className="font-bold text-xl font-heading text-gray-100">
              EchoNews
            </span>
          </a>
        </div>

        <div className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 p-8 shadow-2xl">
          <h2 className="text-3xl font-bold font-heading text-center text-gray-100 mb-2">
            Create Your <GradientText>Account</GradientText>
          </h2>
          <p className="text-center text-gray-400 mb-8">
            Start listening to the news today.
          </p>

          <form className="space-y-6" onSubmit={handleSignup}>
            <AuthInput
              id="name"
              type="text"
              placeholder="Full Name"
              icon={User}
              value={userData.name}
              onChange={(e) =>
                setUserData({ ...userData, name: e.target.value })
              }
            />
            <AuthInput
              id="email"
              type="email"
              placeholder="Email Address"
              value={userData.email}
              onChange={(e) =>
                setUserData({ ...userData, email: e.target.value })
              }
              icon={Mail}
            />
            <AuthInput
              id="password"
              type="password"
              placeholder="Password"
              value={userData.password}
              onChange={(e) =>
                setUserData({ ...userData, password: e.target.value })
              }
              icon={Lock}
            />
            <button
              type="submit"
              className="w-full text-white font-semibold py-3 px-8 rounded-lg bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:shadow-lg hover:shadow-fuchsia-500/40 transform hover:-translate-y-0.5 transition-all duration-300"
            >
              {loading ? "Signing Up..." : "Sign Up"}
            </button>
          </form>

          <p className="text-center mt-6 text-sm text-gray-400">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-fuchsia-400 hover:text-fuchsia-300 transition-colors"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
