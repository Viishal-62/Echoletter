import { X } from "lucide-react";

export const CustomToast = ({ t, message, type = "success" }) => {
  const colors = {
    success: "bg-gradient-to-r from-green-400 via-green-500 to-green-600",
    error: "bg-gradient-to-r from-red-400 via-red-500 to-red-600",
    info: "bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600",
  };

  return (
    <div
      className={`
        flex items-center justify-between w-full max-w-md p-4 rounded-xl text-white
        ${colors[type]} backdrop-blur-md border border-white/20 shadow-xl
        transform transition-all duration-300
        ${t.visible ? "translate-x-0 opacity-100" : "translate-x-20 opacity-0"}
      `}
    >
      <div className="flex items-center space-x-3">
        <span className="font-semibold text-sm md:text-base">{message}</span>
      </div>
      <button
        onClick={() => t.dismiss()}
        className="ml-4 p-1 rounded-full hover:bg-white/20 transition"
      >
        <X size={18} />
      </button>
    </div>
  );
};
