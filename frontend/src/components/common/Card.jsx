export default function Card({ 
  children, 
  className = "", 
  variant = "default",
  hover = true,
  padding = "lg"
}) {
  const baseClasses = "rounded-2xl border transition-all duration-300";
  
  const variants = {
    default: "bg-white border-gray-200 shadow-sm",
    glass: "bg-white/80 backdrop-blur-xl border-white/20 shadow-2xl",
    gradient: "bg-gradient-to-br from-white via-emerald-50/50 to-cyan-50/50 border-emerald-100 shadow-lg",
    elevated: "bg-white border-gray-200 shadow-lg hover:shadow-2xl",
    outline: "bg-transparent border-2 border-emerald-200 hover:border-emerald-300"
  };
  
  const paddings = {
    none: "",
    sm: "p-4",
    md: "p-6",
    lg: "p-8",
    xl: "p-10"
  };
  
  const hoverEffect = hover ? "hover:transform hover:scale-[1.02] hover:shadow-xl" : "";

  return (
    <div className={`${baseClasses} ${variants[variant]} ${paddings[padding]} ${hoverEffect} ${className}`}>
      {children}
    </div>
  );
}