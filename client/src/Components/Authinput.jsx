import { createElement } from "react";

export const AuthInput = ({ id, type, placeholder, icon, value, onChange }) => (
  <div className="relative">
    <div className="absolute top-1/2 -translate-y-1/2 left-3 text-gray-500">
      {icon && createElement(icon, { size: 20 })}
    </div>
    <input
      required={true}
      id={id}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full bg-gray-900/50 border border-gray-700 rounded-lg py-3 pl-10 pr-4 text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500 transition-all"
    />
  </div>
);
