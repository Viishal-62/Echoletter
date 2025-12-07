export const FeatureCard = ({ icon, title, children }) => (
  <div className="group relative p-8 bg-gray-800/30 backdrop-blur-md rounded-2xl border border-gray-700/50 shadow-lg hover:shadow-fuchsia-500/10 transition-all duration-300 overflow-hidden">
    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-fuchsia-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
    <div className="relative z-10">
      <div className="text-fuchsia-400 mb-4">{icon}</div>
      <h3 className="text-xl font-bold font-heading text-gray-100 mb-2">
        {title}
      </h3>
      <p className="text-gray-400">{children}</p>
    </div>
  </div>
);
