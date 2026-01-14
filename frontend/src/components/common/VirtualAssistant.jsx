import { useState } from 'react';
import { IconHeartHandshake } from '@tabler/icons-react';

export default function VirtualAssistant({ initialMessage, assistantName = "Patitas" }) {
  const [showPet, setShowPet] = useState(true);
  const [petMessage, setPetMessage] = useState(initialMessage || `¡Hola! Soy ${assistantName}, tu asistente virtual 🐾`);

  // Mensajes con más personalidad y vida
  const petMessages = [
    `¡Hola! Soy ${assistantName}, tu compañero digital 🐕`,
    `🎉 ¡Bienvenido! Aquí ${assistantName} para ayudarte`,
    "📋 Sistema integral para gestión de veterinarias",
    "🐕 ¿Sabías que administro clientes, mascotas e historiales médicos?",
    "📅 Llevo control de citas, vacunaciones y tratamientos",
    "👨‍⚕️ Gestiono el registro de veterinarios y servicios médicos",
    "💾 Tu información está segura conmigo en SQL Developer",
    "🖥️ Mi interfaz es tan amigable que no necesitas ser experto",
    "⚡ Estoy aquí para optimizar tu trabajo diario",
    "🔒 La seguridad de tus datos es mi prioridad",
    `✨ ${assistantName} siempre a tu servicio`,
    "🏥 Juntos cuidamos mejor de las mascotas",
    "💡 ¿Necesitas ayuda? ¡Solo haz clic!",
    "🎯 Hago tu trabajo más fácil y eficiente",
    `🐾 ${assistantName} dice: ¡Cada mascota merece lo mejor!`
  ];

  const changePetMessage = () => {
    const randomMessage = petMessages[Math.floor(Math.random() * petMessages.length)];
    setPetMessage(randomMessage);
  };

  return (
    <>
      {/* Asistente Virtual - Diseño mejorado */}
      {showPet && (
        <div className="fixed bottom-6 right-6 z-50 group">
          {/* Globo de mensaje más amplio y mejorado con animación */}
          <div className="absolute bottom-28 right-0 bg-gradient-to-br from-white via-emerald-50/40 to-cyan-50/40 backdrop-blur-xl rounded-2xl p-5 shadow-2xl border border-emerald-200/60 w-80 transform transition-all duration-500 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 scale-95 group-hover:scale-100">
            {/* Header del globo mejorado */}
            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-emerald-200/40">
              <div className="w-7 h-7 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-lg flex items-center justify-center shadow-sm">
                <IconHeartHandshake size={16} className="text-white" />
              </div>
              <span className="text-sm font-bold text-emerald-700">{assistantName} Assistant</span>
            </div>
            
            {/* Contenido del mensaje con animación de fade */}
            <div 
              key={petMessage}
              className="text-sm text-gray-700 leading-relaxed animate-fadeIn"
              style={{
                animation: 'fadeInScale 0.5s ease-out'
              }}
            >
              {petMessage}
            </div>
            
            {/* Indicador de "más información" */}
            <div className="mt-3 pt-3 border-t border-emerald-200/40 flex items-center gap-1.5">
              <span className="text-xs text-emerald-600 font-medium animate-pulse">💡 Clic para más información</span>
            </div>
            
            {/* Flecha del globo mejorada */}
            <div className="absolute bottom-0 right-10 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[12px] border-t-white transform translate-y-full drop-shadow-sm"></div>
          </div>
          
          {/* Contenedor del asistente */}
          <div className="relative">
            
            {/* Botón para minimizar - Diseño mejorado */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowPet(false);
              }}
              className="absolute -top-1 -left-1 w-7 h-7 bg-red-500 hover:bg-red-600 text-white rounded-full transition-all duration-300 flex items-center justify-center shadow-md hover:shadow-lg z-30 hover:scale-110 border-2 border-white"
              aria-label="Cerrar asistente"
            >
              <svg 
                className="w-4 h-4 stroke-current stroke-2" 
                viewBox="0 0 24 24" 
                fill="none"
              >
                <path d="M6 6L18 18M6 18L18 6" strokeLinecap="round"/>
              </svg>
            </button>

            {/* Asistente Virtual - Animación suave */}
            <div 
              className="relative cursor-pointer transform hover:scale-110 transition-all duration-500"
              onClick={changePetMessage}
              role="button"
              tabIndex={0}
              aria-label={`Asistente virtual ${assistantName}`}
            >
              {/* Círculo exterior con gradiente */}
              <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 via-cyan-500 to-blue-500 rounded-full shadow-2xl flex items-center justify-center border-4 border-white/90 relative overflow-hidden">
                
                {/* Efecto de brillo animado suave */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent animate-pulse"></div>
                
                {/* Ícono principal */}
                <div className="relative z-10 flex flex-col items-center">
                  <IconHeartHandshake size={26} className="text-white mb-0.5" />
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                </div>
                
                {/* Partículas flotantes sutiles */}
                <div className="absolute top-3 left-4 w-1 h-1 bg-white/50 rounded-full animate-ping"></div>
                <div className="absolute bottom-4 right-3 w-1 h-1 bg-white/50 rounded-full animate-ping" style={{animationDelay: '0.5s'}}></div>
              </div>
              
              {/* Anillo exterior rotando suavemente */}
              <div className="absolute inset-0 w-20 h-20 border-2 border-emerald-300/40 rounded-full" style={{animation: 'spin 8s linear infinite'}}></div>
              
              {/* Indicador de estado activo */}
              <div className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-green-500 rounded-full border-2 border-white flex items-center justify-center shadow-md">
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
              </div>
              
              {/* Badge de información */}
              <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-white/95 backdrop-blur-sm px-2.5 py-0.5 rounded-full border border-emerald-200 shadow-md">
                <span className="text-xs font-bold text-emerald-700">AI</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Botón para mostrar el asistente si está oculto */}
      {!showPet && (
        <div className="fixed bottom-6 right-6 z-50">
          <button
            onClick={() => setShowPet(true)}
            className="w-16 h-16 bg-gradient-to-br from-emerald-500 via-cyan-500 to-blue-500 text-white rounded-full shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-125 hover:rotate-12 flex items-center justify-center border-4 border-white/90 relative overflow-hidden group"
            aria-label={`Abrir asistente ${assistantName}`}
          >
            {/* Efecto de brillo pulsante */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent animate-pulse"></div>
            
            {/* Onda expansiva continua */}
            <div className="absolute inset-0 rounded-full bg-emerald-400/30 animate-ping"></div>
            
            {/* Contenido con animación */}
            <div className="flex flex-col items-center relative z-10 group-hover:scale-110 transition-transform duration-300">
              <IconHeartHandshake size={22} className="mb-0.5 animate-pulse" />
              <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce"></div>
            </div>
            
            {/* Anillo rotatorio suave */}
            <div className="absolute inset-0 w-16 h-16 border-2 border-emerald-300/50 rounded-full" style={{animation: 'spin 4s linear infinite'}}></div>
            
            {/* Partículas decorativas */}
            <div className="absolute top-2 right-2 w-1 h-1 bg-white/70 rounded-full animate-ping" style={{animationDelay: '0s'}}></div>
            <div className="absolute bottom-2 left-2 w-1 h-1 bg-white/70 rounded-full animate-ping" style={{animationDelay: '0.5s'}}></div>
          </button>
        </div>
      )}
    </>
  );
}
