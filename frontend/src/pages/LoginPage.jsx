import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconUser, IconLock, IconHeartHandshake, IconPaw, IconLogin, IconEye, IconEyeOff } from '@tabler/icons-react';
import InputField from "../components/common/InputField";
import Button from "../components/common/Button";
import VirtualAssistant from "../components/common/VirtualAssistant";

export default function LoginPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Limpiar error cuando el usuario empiece a escribir
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.username.trim()) {
      newErrors.username = 'El usuario es requerido';
    }
    if (!formData.password.trim()) {
      newErrors.password = 'La contraseña es requerida';
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    
    try {
      // � Login real - Valida contra base de datos Oracle
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        // Guardar usuario en localStorage
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('isAuthenticated', 'true');
        
        // Mostrar mensaje de éxito
        console.log(data.message);
        
        // Redirigir a la página principal con recarga
        window.location.href = '/';
      } else {
        setErrors({ general: data.error });
      }
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      setErrors({ general: 'Error al conectar con el servidor' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-emerald-50 via-cyan-50 to-blue-50">
      {/* Elementos decorativos de fondo más sutiles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-emerald-300/20 to-cyan-300/20 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-gradient-to-br from-blue-300/20 to-purple-300/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
      </div>

      {/* Contenido principal */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          
          {/* Tarjeta principal más amplia */}
          <div className="bg-white/90 backdrop-blur-xl p-8 rounded-2xl shadow-xl border border-white/30 relative overflow-hidden">
            
            {/* Efecto de brillo superior */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"></div>
            
            {/* Header más compacto */}
            <div className="text-center mb-6">
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-xl flex items-center justify-center mb-3 shadow-md rotate-2 hover:rotate-0 transition-transform duration-300">
                <IconHeartHandshake size={24} className="text-white" />
              </div>
              
              <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent mb-1">
                Veterinaria Patitas
              </h1>
              
              <p className="text-sm text-gray-600 flex items-center justify-center gap-1">
                <IconPaw size={14} className="text-emerald-500" />
                Sistema de gestión veterinaria
                <IconPaw size={14} className="text-emerald-500" />
              </p>
            </div>

            {/* Formulario con mejor espaciado */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Mensaje de error general */}
              {errors.general && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {errors.general}
                </div>
              )}
              
              <div className="relative">
                <InputField
                  label="Usuario"
                  name="username"
                  placeholder="Ingresa tu usuario"
                  value={formData.username}
                  onChange={handleChange}
                  icon={IconUser}
                  error={errors.username}
                />
              </div>
              
              <div className="relative">
                <InputField
                  label="Contraseña"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  icon={IconLock}
                  error={errors.password}
                />
                
                {/* Toggle para mostrar/ocultar contraseña - posición alineada con el input */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-[43px] text-gray-400 hover:text-emerald-500 transition-colors duration-200 focus:outline-none z-10"
                >
                  {showPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}
                </button>
              </div>

              {/* Botón de login con mejor proporción */}
              <div className="pt-3">
                <Button
                  type="submit"
                  size="lg"
                  isLoading={isLoading}
                  icon={!isLoading ? IconLogin : undefined}
                  className="w-full"
                >
                  {isLoading ? "Verificando..." : "Iniciar Sesión"}
                </Button>
              </div>
            </form>
          </div>

          {/* Footer más compacto */}
          <div className="text-center mt-4">
            <p className="text-xs text-gray-400">
              © 2024 Veterinaria Patitas
            </p>
          </div>
        </div>
      </div>

      {/* Asistente Virtual - Componente reutilizable */}
      <VirtualAssistant assistantName="Patitas" />
    </div>
  );
}
