import { IconLoader } from '@tabler/icons-react';

export default function Button({ 
  children, 
  variant = "primary", 
  size = "md", 
  isLoading = false, 
  disabled = false,
  icon: Icon,
  className = "",
  ...props 
}) {
  const baseClasses = "relative overflow-hidden font-semibold rounded-xl transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-opacity-20 disabled:opacity-70 disabled:cursor-not-allowed group";
  
  const variants = {
    primary: "bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white shadow-lg hover:shadow-xl focus:ring-emerald-500 transform hover:scale-[1.02]",
    secondary: "bg-white border-2 border-emerald-500 text-emerald-600 hover:bg-emerald-50 focus:ring-emerald-500",
    outline: "border-2 border-gray-300 text-gray-700 hover:border-emerald-500 hover:text-emerald-600 focus:ring-emerald-500",
    ghost: "text-emerald-600 hover:bg-emerald-50 focus:ring-emerald-500",
    danger: "bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white shadow-lg hover:shadow-xl focus:ring-red-500"
  };
  
  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3",
    lg: "px-8 py-4 text-lg",
    xl: "px-10 py-5 text-xl"
  };

  return (
    <button
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {isLoading ? (
          <IconLoader size={20} className="animate-spin" />
        ) : Icon ? (
          <Icon size={20} />
        ) : null}
        {children}
      </span>
      
      {/* Efecto de brillo al hacer hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
    </button>
  );
}