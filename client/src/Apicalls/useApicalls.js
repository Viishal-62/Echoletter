import { axiosInstance } from "./AxiosInstance.js";
import { create } from "zustand";
import toast from "react-hot-toast";

export const useUserPreferencesStore = create((set, get) => ({
  preferences: null,
  newsletters: [],  

   
  setPreferences: async (data) => {
    try {
      const res = await axiosInstance.post("/user/set-pref", data);
      set({ preferences: data });
      toast.success(res.data?.message || "Preferences saved successfully");

      return {
        success: true,
        message: res.data?.message || "Preferences saved successfully",
      };
    } catch (error) {
      console.error("Error in setPreferences:", error);
      toast.error(error?.response?.data?.message || "Something went wrong");

      return {
        success: false,
        message: error?.response?.data?.message || "Something went wrong",
      };
    }
  },

 
  getPreferences: async () => {
    try {
      const res = await axiosInstance.get("/user/get-pref");

      
      set({ preferences: res.data.data });

      return {
        success: true,
        data: res.data.payload,
      };
    } catch (error) {
      console.error("Error in getPreferences:", error);
      return {
        success: false,
        message: error?.response?.data?.message || "Something went wrong",
      };
    }
  },

 
  getNewsLetter: async () => {
    try {
      const res = await axiosInstance.get("/newsLetter/my-newsletter");
      const newsletters = res.data?.data || [];

      console.log("Here is the newsletter" , newsletters)

      set({ newsletters : newsletters });  
 

      return {
        success: true,
        data: newsletters,
      };
    } catch (error) {
      console.error("Error in getNewsLetter:", error);

      toast.error(error?.response?.data?.message || "Failed to fetch newsletters");

      return {
        success: false,
        message: error?.response?.data?.message || "Something went wrong",
      };
    }
  },
}));
