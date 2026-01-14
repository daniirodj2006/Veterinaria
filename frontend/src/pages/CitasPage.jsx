import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconCalendar, IconPlus, IconEdit, IconTrash, IconSearch, IconDatabase, IconClock, IconHome } from '@tabler/icons-react';
import Button from "../components/common/Button";

export default function CitasPage() {
  const navigate = useNavigate();
  const [citas, setCitas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingCita, setEditingCita] = useState(null);
  const [notification, setNotification] = useState(null);
  const [formData, setFormData] = useState({
    fecha: '',
    hora: '',
    estado: 'PROGRAMADA',
    id_mascota: '',
    id_empleado: ''
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const showNotification = (message, type = 'success', dbInfo = null) => {
    setNotification({ message, type, dbInfo });
    setTimeout(() => setNotification(null), 5000);
  };

  useEffect(() => {
    fetchCitas();
  }, []);

  const fetchCitas = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('http://localhost:5000/api/citas');
      const data = await response.json();
      
      if (data.success) {
        setCitas(data.data);
        console.log('📊 Usando: PKG_CITA.SP_SELECT_CITAS');
      } else {
        setError(data.error || 'Error al cargar citas');
      }
    } catch (err) {
      console.error('Error al cargar citas:', err);
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.fecha || !formData.hora || !formData.id_mascota || !formData.id_empleado) {
      showNotification('Todos los campos son requeridos', 'error');
      return;
    }
    
    try {
      if (editingCita) {
        const response = await fetch(`http://localhost:5000/api/citas/${editingCita.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
          showNotification(
            `✅ Cita actualizada: ${formData.fecha} ${formData.hora}`,
            'success',
            'PKG_CITA.SP_UPDATE_CITA'
          );
          fetchCitas();
          handleCloseModal();
        } else {
          showNotification(`❌ Error: ${data.error}`, 'error');
        }
      } else {
        const response = await fetch('http://localhost:5000/api/citas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
          showNotification(
            `✅ Cita creada: ${formData.fecha} ${formData.hora}`,
            'success',
            'PKG_CITA.SP_INSERT_CITA'
          );
          fetchCitas();
          handleCloseModal();
        } else {
          showNotification(`❌ Error: ${data.error}`, 'error');
        }
      }
    } catch (error) {
      console.error('Error al guardar cita:', error);
      showNotification('❌ Error al conectar con el servidor', 'error');
    }
  };

  const handleDelete = async (id, fecha, hora) => {
    if (!window.confirm(`¿Estás seguro de eliminar la cita del ${fecha} a las ${hora}?`)) {
      return;
    }
    
    try {
      const response = await fetch(`http://localhost:5000/api/citas/${id}`, {
        method: 'DELETE'
      });
      
      const data = await response.json();
      
      if (data.success) {
        showNotification(
          `✅ Cita eliminada: ${fecha} ${hora}`,
          'success',
          'PKG_CITA.SP_DELETE_CITA'
        );
        fetchCitas();
      } else {
        showNotification(`❌ Error: ${data.error}`, 'error');
      }
    } catch (error) {
      console.error('Error al eliminar cita:', error);
      showNotification('❌ Error al conectar con el servidor', 'error');
    }
  };

  const handleEdit = (cita) => {
    setEditingCita(cita);
    setFormData({
      fecha: cita.fecha || '',
      hora: cita.hora || '',
      estado: cita.estado || 'PROGRAMADA',
      id_mascota: cita.id_mascota || '',
      id_empleado: cita.id_empleado || ''
    });
    setShowModal(true);
  };

  const handleNew = () => {
    setEditingCita(null);
    setFormData({
      fecha: '',
      hora: '',
      estado: 'PROGRAMADA',
      id_mascota: '',
      id_empleado: ''
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCita(null);
    setFormData({
      fecha: '',
      hora: '',
      estado: 'PROGRAMADA',
      id_mascota: '',
      id_empleado: ''
    });
  };

  const filteredCitas = citas.filter(cita => {
    const searchLower = searchTerm.toLowerCase();
    return cita.estado.toLowerCase().includes(searchLower) ||
           cita.fecha.includes(searchTerm) ||
           cita.hora.includes(searchTerm);
  });

  const getEstadoBadge = (estado) => {
    const badges = {
      'PROGRAMADA': 'bg-blue-100 text-blue-700',
      'COMPLETADA': 'bg-green-100 text-green-700',
      'CANCELADA': 'bg-red-100 text-red-700',
      'PENDIENTE': 'bg-yellow-100 text-yellow-700'
    };
    return badges[estado] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-teal-50 via-green-50 to-emerald-50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-teal-300/20 to-green-300/20 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-gradient-to-br from-emerald-300/20 to-cyan-300/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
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
              <div className="w-12 h-12 bg-gradient-to-br from-teal-400 to-green-500 rounded-xl flex items-center justify-center shadow-md">
                <IconCalendar size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-teal-600 to-green-600 bg-clip-text text-transparent">
                  Agenda de Citas
                </h1>
                <p className="text-sm text-gray-600 flex items-center gap-1 flex-wrap">
                  <IconClock size={14} className="text-teal-500" />
                  Veterinaria Patitas
                  {user.username && (
                    <span className="ml-2 text-teal-600 font-medium">
                      • {user.username}
                    </span>
                  )}
                  <span className="ml-2 text-green-600 font-medium flex items-center gap-1">
                    <IconDatabase size={14} />
                    Oracle DB - PKG_CITA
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
                className="bg-gradient-to-r from-teal-500 to-green-500 hover:from-teal-600 hover:to-green-600"
              >
                Nueva Cita
              </Button>
            </div>
          </div>

          <div className="mt-4 relative">
            <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Buscar por fecha, hora o estado..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white/50 border border-teal-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition-all duration-300"
            />
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-teal-500 border-t-transparent"></div>
              <p className="mt-4 text-gray-600">Cargando citas desde Oracle...</p>
              <p className="mt-2 text-xs text-gray-500 flex items-center justify-center gap-1">
                <IconDatabase size={12} />
                PKG_CITA.SP_SELECT_CITAS
              </p>
            </div>
          ) : error ? (
            <div className="p-12 text-center">
              <p className="text-red-500 text-lg">❌ {error}</p>
              <Button onClick={fetchCitas} className="mt-4">
                Reintentar
              </Button>
            </div>
          ) : filteredCitas.length === 0 ? (
            <div className="p-12 text-center">
              <IconCalendar size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600">No se encontraron citas</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-teal-500 to-green-500 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold">ID</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Fecha</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Hora</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Estado</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">ID Mascota</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">ID Empleado</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredCitas.map((cita, index) => (
                    <tr 
                      key={cita.id} 
                      className={`hover:bg-teal-50/50 transition-colors duration-200 ${
                        index % 2 === 0 ? 'bg-white/50' : 'bg-gray-50/50'
                      }`}
                    >
                      <td className="px-6 py-4 text-sm text-gray-700 font-medium">{cita.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 font-semibold">{cita.fecha}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">{cita.hora}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getEstadoBadge(cita.estado)}`}>
                          {cita.estado}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 text-center">{cita.id_mascota}</td>
                      <td className="px-6 py-4 text-sm text-gray-700 text-center">{cita.id_empleado}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(cita)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                            title="Editar"
                          >
                            <IconEdit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(cita.id, cita.fecha, cita.hora)}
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
            Total de citas: <span className="font-bold text-teal-600">{filteredCitas.length}</span>
            {citas.length > 0 && (
              <span className="ml-2 text-xs text-gray-500">
                (Tabla CITA de Oracle)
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
                  {editingCita ? 'Editar Cita' : 'Nueva Cita'}
                </h2>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                  <IconDatabase size={12} />
                  {editingCita ? 'SP_UPDATE_CITA' : 'SP_INSERT_CITA'}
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fecha <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.fecha}
                    onChange={(e) => setFormData({...formData, fecha: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-400 focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Hora <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="time"
                    required
                    value={formData.hora}
                    onChange={(e) => setFormData({...formData, hora: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-400 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estado <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={formData.estado}
                  onChange={(e) => setFormData({...formData, estado: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-400 focus:border-transparent transition-all"
                >
                  <option value="PROGRAMADA">PROGRAMADA</option>
                  <option value="COMPLETADA">COMPLETADA</option>
                  <option value="CANCELADA">CANCELADA</option>
                  <option value="PENDIENTE">PENDIENTE</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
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
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-400 focus:border-transparent transition-all"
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
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-400 focus:border-transparent transition-all"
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
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-teal-500 to-green-500 text-white rounded-lg hover:from-teal-600 hover:to-green-600 transition-all font-medium shadow-md"
                >
                  {editingCita ? 'Actualizar' : 'Crear'}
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
