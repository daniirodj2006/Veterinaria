import { useState } from 'react';

export default function InputField({ 
  label, 
  type = "text", 
  name, 
  placeholder, 
  value, 
  onChange, 
  icon: Icon,
  error 
}) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="mb-4 w-full">
      <label 
        htmlFor={name} 
        className={`block font-medium mb-2 text-left transition-colors duration-200 text-sm ${
          isFocused || value 
            ? 'text-emerald-600' 
            : 'text-gray-700'
        }`}
      >
        {label}
      </label>
      
      <div className="relative group">
        {Icon && (
          <div className={`absolute left-3 top-1/2 transform -translate-y-1/2 transition-colors duration-200 z-10 pointer-events-none ${
            isFocused ? 'text-emerald-500' : 'text-gray-400'
          }`}>
            <Icon size={18} />
          </div>
        )}
        
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={`w-full ${Icon ? 'pl-10' : 'pl-4'} pr-10 py-3 
            border-2 rounded-lg transition-all duration-300 
            bg-white/90 backdrop-blur-sm
            placeholder:text-gray-400 text-sm
            focus:outline-none focus:bg-white
            hover:border-emerald-300 hover:shadow-sm
            ${isFocused 
              ? 'border-emerald-500 shadow-md shadow-emerald-500/20 transform scale-[1.01]' 
              : error
              ? 'border-red-300 focus:border-red-500'
              : 'border-gray-200'
            }
            ${error ? 'shake' : ''}
          `}
        />
        
        {/* Línea animada en la parte inferior */}
        <div className={`absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-full
          transition-all duration-300 ${
          isFocused ? 'w-full opacity-100' : 'w-0 opacity-0'
        }`} />
        
        {/* Efecto de brillo en focus */}
        {isFocused && (
          <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 pointer-events-none animate-pulse"></div>
        )}
      </div>
      
      {error && (
        <p className="mt-1.5 text-xs text-red-500 flex items-center animate-fadeIn">
          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
