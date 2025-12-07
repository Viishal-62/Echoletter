export const GradientText = ({ children, className }) => (
  <span
    className={`bg-gradient-to-r from-fuchsia-500 via-pink-500 to-rose-500 text-transparent bg-clip-text ${className}`}
  >
    {children}
  </span>
);