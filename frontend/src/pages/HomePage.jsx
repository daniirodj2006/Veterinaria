import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconUserPlus, IconEdit, IconTrash, IconSearch, IconUsers, IconPaw, IconLogout, IconDatabase, IconPackage, IconVaccine, IconCalendar, IconArrowRight, IconReceipt, IconChartBar } from '@tabler/icons-react';
import VirtualAssistant from "../components/common/VirtualAssistant";
import Button from "../components/common/Button";

export default function HomePage() {
  const navigate = useNavigate();
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingCliente, setEditingCliente] = useState(null);
  const [notification, setNotification] = useState(null);
  const [formData, setFormData] = useState({
    cedula: '',
    nombre: '',
    apellido1: '',
    apellido2: '',
    telefono: '',
    correo: ''
  });

  // Obtener datos del usuario
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Función para mostrar notificación
  const showNotification = (message, type = 'success', dbInfo = null) => {
    setNotification({ message, type, dbInfo });
    setTimeout(() => setNotification(null), 5000);
  };

  // Función para cerrar sesión
  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('isAuthenticated');
    window.location.href = '/login';
  };

  // Cargar clientes reales desde Oracle al montar el componente
  useEffect(() => {
    fetchClientes();
  }, []);

  // Función para obtener todos los clientes desde la API
  const fetchClientes = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('http://localhost:5000/api/clientes');
      const data = await response.json();
      
      if (data.success) {
        setClientes(data.data);
        console.log('📊 Usando: PKG_CLIENTE.SP_SELECT_CLIENTES');
      } else {
        setError(data.error || 'Error al cargar clientes');
      }
    } catch (err) {
      console.error('Error al cargar clientes:', err);
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  // Función para crear o actualizar cliente con la API real
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar campos requeridos
    if (!formData.cedula || !formData.nombre || !formData.apellido1) {
      showNotification('Cédula, nombre y primer apellido son requeridos', 'error');
      return;
    }
    
    try {
      if (editingCliente) {
        // Actualizar cliente existente
        const response = await fetch(`http://localhost:5000/api/clientes/${editingCliente.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
          showNotification(
            `✅ Cliente actualizado: ${formData.nombre} ${formData.apellido1}`,
            'success',
            'PKG_CLIENTE.SP_UPDATE_CLIENTE'
          );
          fetchClientes();
          handleCloseModal();
        } else {
          showNotification(`❌ Error: ${data.error}`, 'error');
        }
      } else {
        // Crear nuevo cliente
        const response = await fetch('http://localhost:5000/api/clientes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
          showNotification(
            `✅ Cliente creado: ${formData.nombre} ${formData.apellido1}`,
            'success',
            'PKG_CLIENTE.SP_INSERT_CLIENTE'
          );
          fetchClientes();
          handleCloseModal();
        } else {
          showNotification(`❌ Error: ${data.error}`, 'error');
        }
      }
    } catch (error) {
      console.error('Error al guardar cliente:', error);
      showNotification('❌ Error al conectar con el servidor', 'error');
    }
  };

  // Función para eliminar cliente con la API real
  const handleDelete = async (id, nombreCompleto) => {
    if (!window.confirm(`¿Estás seguro de eliminar a ${nombreCompleto}?`)) {
      return;
    }
    
    try {
      const response = await fetch(`http://localhost:5000/api/clientes/${id}`, {
        method: 'DELETE'
      });
      
      const data = await response.json();
      
      if (data.success) {
        showNotification(
          `✅ Cliente eliminado: ${nombreCompleto}`,
          'success',
          'PKG_CLIENTE.SP_DELETE_CLIENTE'
        );
        fetchClientes();
      } else {
        showNotification(`❌ Error: ${data.error}`, 'error');
      }
    } catch (error) {
      console.error('Error al eliminar cliente:', error);
      showNotification('❌ Error al conectar con el servidor', 'error');
    }
  };

  // Función para abrir modal de edición
  const handleEdit = (cliente) => {
    setEditingCliente(cliente);
    setFormData({
      cedula: cliente.cedula || '',
      nombre: cliente.nombre || '',
      apellido1: cliente.apellido1 || '',
      apellido2: cliente.apellido2 || '',
      telefono: cliente.telefono || '',
      correo: cliente.correo || ''
    });
    setShowModal(true);
  };

  // Función para abrir modal de creación
  const handleNew = () => {
    setEditingCliente(null);
    setFormData({
      cedula: '',
      nombre: '',
      apellido1: '',
      apellido2: '',
      telefono: '',
      correo: ''
    });
    setShowModal(true);
  };

  // Función para cerrar modal
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCliente(null);
    setFormData({
      cedula: '',
      nombre: '',
      apellido1: '',
      apellido2: '',
      telefono: '',
      correo: ''
    });
  };

  // Filtrar clientes por búsqueda
  const filteredClientes = clientes.filter(cliente => {
    const searchLower = searchTerm.toLowerCase();
    const nombreCompleto = `${cliente.nombre} ${cliente.apellido1} ${cliente.apellido2 || ''}`.toLowerCase();
    return nombreCompleto.includes(searchLower) ||
           (cliente.correo && cliente.correo.toLowerCase().includes(searchLower)) ||
           (cliente.cedula && cliente.cedula.toLowerCase().includes(searchLower));
  });

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-emerald-50 via-cyan-50 to-blue-50">
      {/* Elementos decorativos de fondo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-emerald-300/20 to-cyan-300/20 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-gradient-to-br from-blue-300/20 to-purple-300/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
      </div>

      {/* Notificación */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 max-w-md animate-slide-in-right`}>
          <div className={`${
            notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'
          } text-white px-6 py-4 rounded-lg shadow-2xl`}>
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <p className="font-semibold">{notification.message}</p>
                {notification.dbInfo && (
                  <div className="mt-2 flex items-center gap-1 text-xs opacity-90">
                    <IconDatabase size={14} />
                    <span>Usando: {notification.dbInfo}</span>
                  </div>
                )}
              </div>
              <button
                onClick={() => setNotification(null)}
                className="text-white hover:text-gray-200 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contenido principal */}
      <div className="relative z-10 container mx-auto px-4 py-8">
        
        {/* Header */}
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30 p-6 mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-xl flex items-center justify-center shadow-md">
                <IconUsers size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent">
                  Gestión de Clientes
                </h1>
                <p className="text-sm text-gray-600 flex items-center gap-1 flex-wrap">
                  <IconPaw size={14} className="text-emerald-500" />
                  Veterinaria Patitas
                  {user.username && (
                    <span className="ml-2 text-emerald-600 font-medium">
                      • {user.username}
                    </span>
                  )}
                  <span className="ml-2 text-green-600 font-medium flex items-center gap-1">
                    <IconDatabase size={14} />
                    Oracle DB - PKG_CLIENTE
                  </span>
                </p>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button
                onClick={handleNew}
                icon={IconUserPlus}
                className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600"
              >
                Nuevo Cliente
              </Button>
              
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors font-medium shadow-md"
                title="Cerrar Sesión"
              >
                <IconLogout size={18} />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </div>
          </div>

          {/* Barra de búsqueda */}
          <div className="mt-4 relative">
            <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Buscar por nombre, cédula o email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white/50 border border-emerald-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all duration-300"
            />
          </div>
        </div>

        {/* Cards de navegación rápida */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {/* Card Productos */}
          <div 
            onClick={() => navigate('/productos')}
            className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 p-6 cursor-pointer hover:shadow-xl hover:scale-105 transition-all duration-300 group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                <IconPackage size={24} className="text-white" />
              </div>
              <IconArrowRight size={20} className="text-gray-400 group-hover:text-purple-500 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Productos</h3>
            <p className="text-sm text-gray-600">Gestión de inventario y precios</p>
          </div>

          {/* Card Vacunas */}
          <div 
            onClick={() => navigate('/vacunas')}
            className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 p-6 cursor-pointer hover:shadow-xl hover:scale-105 transition-all duration-300 group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                <IconVaccine size={24} className="text-white" />
              </div>
              <IconArrowRight size={20} className="text-gray-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Vacunas</h3>
            <p className="text-sm text-gray-600">Catálogo de vacunas disponibles</p>
          </div>

          {/* Card Citas */}
          <div 
            onClick={() => navigate('/citas')}
            className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 p-6 cursor-pointer hover:shadow-xl hover:scale-105 transition-all duration-300 group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-teal-400 to-green-500 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                <IconCalendar size={24} className="text-white" />
              </div>
              <IconArrowRight size={20} className="text-gray-400 group-hover:text-teal-500 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Citas</h3>
            <p className="text-sm text-gray-600">Agenda de citas veterinarias</p>
          </div>

          {/* Card Ventas */}
          <div 
            onClick={() => navigate('/ventas')}
            className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 p-6 cursor-pointer hover:shadow-xl hover:scale-105 transition-all duration-300 group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-amber-500 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                <IconReceipt size={24} className="text-white" />
              </div>
              <IconArrowRight size={20} className="text-gray-400 group-hover:text-orange-500 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Ventas</h3>
            <p className="text-sm text-gray-600">Registro de ventas y facturación</p>
          </div>

          {/* Card Aplicación Vacunas */}
          <div 
            onClick={() => navigate('/aplicaciones')}
            className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 p-6 cursor-pointer hover:shadow-xl hover:scale-105 transition-all duration-300 group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-teal-500 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                <IconVaccine size={24} className="text-white" />
              </div>
              <IconArrowRight size={20} className="text-gray-400 group-hover:text-green-500 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Aplicación Vacunas</h3>
            <p className="text-sm text-gray-600">Registro de vacunación aplicada</p>
          </div>

          {/* Card Empleados */}
          <div 
            onClick={() => navigate('/empleados')}
            className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 p-6 cursor-pointer hover:shadow-xl hover:scale-105 transition-all duration-300 group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-sky-500 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                <IconUsers size={24} className="text-white" />
              </div>
              <IconArrowRight size={20} className="text-gray-400 group-hover:text-cyan-500 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Empleados</h3>
            <p className="text-sm text-gray-600">Personal de la veterinaria</p>
          </div>

          {/* Card Mascotas */}
          <div 
            onClick={() => navigate('/mascotas')}
            className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 p-6 cursor-pointer hover:shadow-xl hover:scale-105 transition-all duration-300 group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-lime-400 to-emerald-500 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                <IconPaw size={24} className="text-white" />
              </div>
              <IconArrowRight size={20} className="text-gray-400 group-hover:text-lime-500 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Mascotas</h3>
            <p className="text-sm text-gray-600">Registro de pacientes</p>
          </div>

          {/* Card Estadísticas - Estilo integrado */}
          <div 
            onClick={() => navigate('/estadisticas')}
            className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 p-6 cursor-pointer hover:shadow-xl hover:scale-105 transition-all duration-300 group relative overflow-hidden"
          >
            {/* Badge destacado */}
            <div className="absolute top-2 right-2 bg-gradient-to-r from-yellow-400 to-orange-400 text-xs font-bold text-white px-2 py-1 rounded-full shadow-md animate-pulse">
              NUEVO
            </div>
            
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                <IconChartBar size={24} className="text-white" />
              </div>
              <IconArrowRight size={20} className="text-gray-400 group-hover:text-purple-500 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Estadísticas SQL</h3>
            <p className="text-sm text-gray-600">Funciones Oracle avanzadas</p>
          </div>
        </div>

        {/* Tabla de clientes */}
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-emerald-500 border-t-transparent"></div>
              <p className="mt-4 text-gray-600">Cargando clientes desde Oracle...</p>
              <p className="mt-2 text-xs text-gray-500 flex items-center justify-center gap-1">
                <IconDatabase size={12} />
                PKG_CLIENTE.SP_SELECT_CLIENTES
              </p>
            </div>
          ) : error ? (
            <div className="p-12 text-center">
              <p className="text-red-500 text-lg">❌ {error}</p>
              <Button onClick={fetchClientes} className="mt-4">
                Reintentar
              </Button>
            </div>
          ) : filteredClientes.length === 0 ? (
            <div className="p-12 text-center">
              <IconUsers size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600">No se encontraron clientes</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-emerald-500 to-cyan-500 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold">ID</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Cédula</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Nombre Completo</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Teléfono</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Correo</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredClientes.map((cliente, index) => {
                    const nombreCompleto = `${cliente.nombre} ${cliente.apellido1} ${cliente.apellido2 || ''}`.trim();
                    return (
                      <tr 
                        key={cliente.id} 
                        className={`hover:bg-emerald-50/50 transition-colors duration-200 ${
                          index % 2 === 0 ? 'bg-white/50' : 'bg-gray-50/50'
                        }`}
                      >
                        <td className="px-6 py-4 text-sm text-gray-700 font-medium">{cliente.id}</td>
                        <td className="px-6 py-4 text-sm text-gray-700">{cliente.cedula || '-'}</td>
                        <td className="px-6 py-4 text-sm text-gray-900 font-semibold">{nombreCompleto}</td>
                        <td className="px-6 py-4 text-sm text-gray-700">{cliente.telefono || '-'}</td>
                        <td className="px-6 py-4 text-sm text-gray-700">{cliente.correo || '-'}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleEdit(cliente)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                              title="Editar"
                            >
                              <IconEdit size={18} />
                            </button>
                            <button
                              onClick={() => handleDelete(cliente.id, nombreCompleto)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                              title="Eliminar"
                            >
                              <IconTrash size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Total de clientes */}
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            Total de clientes: <span className="font-bold text-emerald-600">{filteredClientes.length}</span>
            {clientes.length > 0 && (
              <span className="ml-2 text-xs text-gray-500">
                (Tabla CLIENTE de Oracle)
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Modal para crear/editar cliente */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
            {/* Header del modal */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  {editingCliente ? 'Editar Cliente' : 'Nuevo Cliente'}
                </h2>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                  <IconDatabase size={12} />
                  {editingCliente ? 'SP_UPDATE_CLIENTE' : 'SP_INSERT_CLIENTE'}
                </p>
              </div>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Formulario */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cédula <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.cedula}
                  onChange={(e) => setFormData({...formData, cedula: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all"
                  placeholder="1-1234-5678"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.nombre}
                  onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all"
                  placeholder="Nombre"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Primer Apellido <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.apellido1}
                    onChange={(e) => setFormData({...formData, apellido1: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all"
                    placeholder="Primer apellido"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Segundo Apellido
                  </label>
                  <input
                    type="text"
                    value={formData.apellido2}
                    onChange={(e) => setFormData({...formData, apellido2: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all"
                    placeholder="Segundo apellido"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Teléfono
                </label>
                <input
                  type="text"
                  value={formData.telefono}
                  onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all"
                  placeholder="8888-1234"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  value={formData.correo}
                  onChange={(e) => setFormData({...formData, correo: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all"
                  placeholder="correo@ejemplo.com"
                />
              </div>

              {/* Botones del formulario */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white rounded-lg hover:from-emerald-600 hover:to-cyan-600 transition-all font-medium shadow-md"
                >
                  {editingCliente ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Asistente Virtual */}
      <VirtualAssistant assistantName="Patitas" />

      <style>{`
        @keyframes slide-in-right {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

