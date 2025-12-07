import { create } from "zustand";
import { axiosInstance } from "./AxiosInstance.js";
import toast from "react-hot-toast";

export const useAuth = create((set, get) => ({
  user: null,

  // Login
  login: async (payload) => {
    try {
      const { data } = await axiosInstance.post("/auth/login", payload);
      if (data.success) {
        set({ user: data.user });
        toast.success(data.message || "Logged in successfully");
      } else {
        toast.error(data.message || "Login failed");
      }
      return data;
    } catch (error) {
      const message = error?.response?.data?.message || error.message || "Login failed";
      toast.error(message);
      return { success: false, message };
    }
  },

  // Signup
  signup: async (payload) => {
    try {
      const { data } = await axiosInstance.post("/auth/signup", payload);
      if (data.success) {
        set({ user: data.user });
        toast.success(data.message || "Signed up successfully");
      } else {
        toast.error(data.message || "Signup failed");
      }
      return data;
    } catch (error) {
      const message = error?.response?.data?.message || error.message || "Signup failed";
      toast.error(message);
      return { success: false, message };
    }
  },

  // Logout
  logout: async () => {
    try {
      const { data } = await axiosInstance.post("/auth/logout");
      if (data.success) {
        set({ user: null });
        toast.success(data.message || "Logged out successfully");
      } else {
        toast.error(data.message || "Logout failed");
      }
      return data;
    } catch (error) {
      const message = error?.response?.data?.message || error.message || "Logout failed";
      toast.error(message);
      return { success: false, message };
    }
  },

  checkAuth : async() =>{
    try {
        const { data } = await axiosInstance.get("/auth/me");
        if (data.success) {
            set({ user: data.user });
        }
      
    } catch (error) {
        console.log("something went wrong in check auth" , error)
      
      
    }
  }

 
}));
