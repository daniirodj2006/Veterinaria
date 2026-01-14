import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconVaccine, IconPlus, IconEdit, IconTrash, IconSearch, IconDatabase, IconHome } from '@tabler/icons-react';
import Button from "../components/common/Button";

export default function AplicacionVacunaPage() {
  const navigate = useNavigate();
  const [aplicaciones, setAplicaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingAplicacion, setEditingAplicacion] = useState(null);
  const [notification, setNotification] = useState(null);
  const [formData, setFormData] = useState({
    fecha: '',
    lote: '',
    proximo_refuerzo: '',
    id_mascota: '',
    id_vacuna: '',
    id_empleado: ''
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const showNotification = (message, type = 'success', dbInfo = null) => {
    setNotification({ message, type, dbInfo });
    setTimeout(() => setNotification(null), 5000);
  };

  useEffect(() => {
    fetchAplicaciones();
  }, []);

  const fetchAplicaciones = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('http://localhost:5000/api/aplicaciones_vacuna');
      const data = await response.json();
      
      if (data.success) {
        setAplicaciones(data.data);
        console.log('📊 Usando: PKG_APLICACION_VACUNA.SP_SELECT_APLICACIONES');
      } else {
        setError(data.error || 'Error al cargar aplicaciones');
      }
    } catch (err) {
      console.error('Error al cargar aplicaciones:', err);
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.fecha || !formData.lote || !formData.id_mascota || !formData.id_vacuna || !formData.id_empleado) {
      showNotification('Fecha, lote, ID mascota, ID vacuna y ID empleado son requeridos', 'error');
      return;
    }
    
    try {
      if (editingAplicacion) {
        const response = await fetch(`http://localhost:5000/api/aplicaciones_vacuna/${editingAplicacion.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
          showNotification(
            `✅ Aplicación actualizada: ${formData.fecha}`,
            'success',
            'PKG_APLICACION_VACUNA.SP_UPDATE_APLICACION'
          );
          fetchAplicaciones();
          handleCloseModal();
        } else {
          showNotification(`❌ Error: ${data.error}`, 'error');
        }
      } else {
        const response = await fetch('http://localhost:5000/api/aplicaciones_vacuna', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
          showNotification(
            `✅ Aplicación registrada: ${formData.fecha}`,
            'success',
            'PKG_APLICACION_VACUNA.SP_INSERT_APLICACION'
          );
          fetchAplicaciones();
          handleCloseModal();
        } else {
          showNotification(`❌ Error: ${data.error}`, 'error');
        }
      }
    } catch (error) {
      console.error('Error al guardar aplicación:', error);
      showNotification('❌ Error al conectar con el servidor', 'error');
    }
  };

  const handleDelete = async (id, fecha, lote) => {
    if (!window.confirm(`¿Estás seguro de eliminar la aplicación del ${fecha} (Lote: ${lote})?`)) {
      return;
    }
    
    try {
      const response = await fetch(`http://localhost:5000/api/aplicaciones_vacuna/${id}`, {
        method: 'DELETE'
      });
      
      const data = await response.json();
      
      if (data.success) {
        showNotification(
          `✅ Aplicación eliminada: ${fecha}`,
          'success',
          'PKG_APLICACION_VACUNA.SP_DELETE_APLICACION'
        );
        fetchAplicaciones();
      } else {
        showNotification(`❌ Error: ${data.error}`, 'error');
      }
    } catch (error) {
      console.error('Error al eliminar aplicación:', error);
      showNotification('❌ Error al conectar con el servidor', 'error');
    }
  };

  const handleEdit = (aplicacion) => {
    setEditingAplicacion(aplicacion);
    setFormData({
      fecha: aplicacion.fecha || '',
      lote: aplicacion.lote || '',
      proximo_refuerzo: aplicacion.proximo_refuerzo || '',
      id_mascota: aplicacion.id_mascota || '',
      id_vacuna: aplicacion.id_vacuna || '',
      id_empleado: aplicacion.id_empleado || ''
    });
    setShowModal(true);
  };

  const handleNew = () => {
    setEditingAplicacion(null);
    setFormData({
      fecha: '',
      lote: '',
      proximo_refuerzo: '',
      id_mascota: '',
      id_vacuna: '',
      id_empleado: ''
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingAplicacion(null);
    setFormData({
      fecha: '',
      lote: '',
      proximo_refuerzo: '',
      id_mascota: '',
      id_vacuna: '',
      id_empleado: ''
    });
  };

  const filteredAplicaciones = aplicaciones.filter(aplicacion => {
    const searchLower = searchTerm.toLowerCase();
    return aplicacion.fecha.includes(searchTerm) ||
           aplicacion.lote.toLowerCase().includes(searchLower);
  });

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-green-50 via-teal-50 to-cyan-50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-green-300/20 to-teal-300/20 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-gradient-to-br from-cyan-300/20 to-green-300/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
      </div>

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

      <div className="relative z-10 container mx-auto px-4 py-8">
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30 p-6 mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-teal-500 rounded-xl flex items-center justify-center shadow-md">
                <IconVaccine size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                  Aplicación de Vacunas
                </h1>
                <p className="text-sm text-gray-600 flex items-center gap-1 flex-wrap">
                  <IconVaccine size={14} className="text-green-500" />
                  Veterinaria Patitas
                  {user.username && (
                    <span className="ml-2 text-green-600 font-medium">
                      • {user.username}
                    </span>
                  )}
                  <span className="ml-2 text-teal-600 font-medium flex items-center gap-1">
                    <IconDatabase size={14} />
                    Oracle DB - PKG_APLICACION_VACUNA
                  </span>
                </p>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => navigate('/')}
                className="flex items-center gap-2 px-4 py-2.5 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors font-medium shadow-md"
                title="Volver al Inicio"
              >
                <IconHome size={18} />
                <span className="hidden sm:inline">Inicio</span>
              </button>
              
              <Button
                onClick={handleNew}
                icon={IconPlus}
                className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600"
              >
                Nueva Aplicación
              </Button>
            </div>
          </div>

          <div className="mt-4 relative">
            <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Buscar por fecha o lote..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white/50 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all duration-300"
            />
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-green-500 border-t-transparent"></div>
              <p className="mt-4 text-gray-600">Cargando aplicaciones desde Oracle...</p>
              <p className="mt-2 text-xs text-gray-500 flex items-center justify-center gap-1">
                <IconDatabase size={12} />
                PKG_APLICACION_VACUNA.SP_SELECT_APLICACIONES
              </p>
            </div>
          ) : error ? (
            <div className="p-12 text-center">
              <p className="text-red-500 text-lg">❌ {error}</p>
              <Button onClick={fetchAplicaciones} className="mt-4">
                Reintentar
              </Button>
            </div>
          ) : filteredAplicaciones.length === 0 ? (
            <div className="p-12 text-center">
              <IconVaccine size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600">No se encontraron aplicaciones</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-green-500 to-teal-500 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold">ID</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Fecha</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Lote</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Próximo Refuerzo</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">ID Mascota</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">ID Vacuna</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">ID Empleado</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredAplicaciones.map((aplicacion, index) => (
                    <tr 
                      key={aplicacion.id} 
                      className={`hover:bg-green-50/50 transition-colors duration-200 ${
                        index % 2 === 0 ? 'bg-white/50' : 'bg-gray-50/50'
                      }`}
                    >
                      <td className="px-6 py-4 text-sm text-gray-700 font-medium">{aplicacion.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 font-semibold">{aplicacion.fecha}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">{aplicacion.lote}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {aplicacion.proximo_refuerzo || '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 text-center">{aplicacion.id_mascota}</td>
                      <td className="px-6 py-4 text-sm text-gray-700 text-center">{aplicacion.id_vacuna}</td>
                      <td className="px-6 py-4 text-sm text-gray-700 text-center">{aplicacion.id_empleado}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(aplicacion)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                            title="Editar"
                          >
                            <IconEdit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(aplicacion.id, aplicacion.fecha, aplicacion.lote)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                            title="Eliminar"
                          >
                            <IconTrash size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            Total de aplicaciones: <span className="font-bold text-green-600">{filteredAplicaciones.length}</span>
            {aplicaciones.length > 0 && (
              <span className="ml-2 text-xs text-gray-500">
                (Tabla APLICACION_VACUNA de Oracle)
              </span>
            )}
          </p>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  {editingAplicacion ? 'Editar Aplicación' : 'Nueva Aplicación'}
                </h2>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                  <IconDatabase size={12} />
                  {editingAplicacion ? 'SP_UPDATE_APLICACION' : 'SP_INSERT_APLICACION'}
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

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formData.fecha}
                  onChange={(e) => setFormData({...formData, fecha: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lote <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.lote}
                  onChange={(e) => setFormData({...formData, lote: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all"
                  placeholder="Ej: LOT-2024-001"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Próximo Refuerzo
                </label>
                <input
                  type="date"
                  value={formData.proximo_refuerzo}
                  onChange={(e) => setFormData({...formData, proximo_refuerzo: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ID Mascota <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.id_mascota}
                    onChange={(e) => setFormData({...formData, id_mascota: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all"
                    placeholder="ID"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ID Vacuna <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.id_vacuna}
                    onChange={(e) => setFormData({...formData, id_vacuna: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all"
                    placeholder="ID"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ID Empleado <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.id_empleado}
                    onChange={(e) => setFormData({...formData, id_empleado: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all"
                    placeholder="ID"
                  />
                </div>
              </div>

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
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg hover:from-green-600 hover:to-teal-600 transition-all font-medium shadow-md"
                >
                  {editingAplicacion ? 'Actualizar' : 'Registrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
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
