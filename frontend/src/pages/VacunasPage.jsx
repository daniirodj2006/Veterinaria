import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconVaccine, IconPlus, IconEdit, IconTrash, IconSearch, IconDatabase, IconHeartbeat, IconHome } from '@tabler/icons-react';
import Button from "../components/common/Button";

export default function VacunasPage() {
  const navigate = useNavigate();
  const [vacunas, setVacunas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingVacuna, setEditingVacuna] = useState(null);
  const [notification, setNotification] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: ''
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const showNotification = (message, type = 'success', dbInfo = null) => {
    setNotification({ message, type, dbInfo });
    setTimeout(() => setNotification(null), 5000);
  };

  useEffect(() => {
    fetchVacunas();
  }, []);

  const fetchVacunas = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('http://localhost:5000/api/vacunas');
      const data = await response.json();
      
      if (data.success) {
        setVacunas(data.data);
        console.log('📊 Usando: PKG_VACUNA.SP_SELECT_VACUNAS');
      } else {
        setError(data.error || 'Error al cargar vacunas');
      }
    } catch (err) {
      console.error('Error al cargar vacunas:', err);
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.nombre) {
      showNotification('El nombre es requerido', 'error');
      return;
    }
    
    try {
      if (editingVacuna) {
        const response = await fetch(`http://localhost:5000/api/vacunas/${editingVacuna.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
          showNotification(
            `✅ Vacuna actualizada: ${formData.nombre}`,
            'success',
            'PKG_VACUNA.SP_UPDATE_VACUNA'
          );
          fetchVacunas();
          handleCloseModal();
        } else {
          showNotification(`❌ Error: ${data.error}`, 'error');
        }
      } else {
        const response = await fetch('http://localhost:5000/api/vacunas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
          showNotification(
            `✅ Vacuna creada: ${formData.nombre}`,
            'success',
            'PKG_VACUNA.SP_INSERT_VACUNA'
          );
          fetchVacunas();
          handleCloseModal();
        } else {
          showNotification(`❌ Error: ${data.error}`, 'error');
        }
      }
    } catch (error) {
      console.error('Error al guardar vacuna:', error);
      showNotification('❌ Error al conectar con el servidor', 'error');
    }
  };

  const handleDelete = async (id, nombre) => {
    if (!window.confirm(`¿Estás seguro de eliminar la vacuna "${nombre}"?`)) {
      return;
    }
    
    try {
      const response = await fetch(`http://localhost:5000/api/vacunas/${id}`, {
        method: 'DELETE'
      });
      
      const data = await response.json();
      
      if (data.success) {
        showNotification(
          `✅ Vacuna eliminada: ${nombre}`,
          'success',
          'PKG_VACUNA.SP_DELETE_VACUNA'
        );
        fetchVacunas();
      } else {
        showNotification(`❌ Error: ${data.error}`, 'error');
      }
    } catch (error) {
      console.error('Error al eliminar vacuna:', error);
      showNotification('❌ Error al conectar con el servidor', 'error');
    }
  };

  const handleEdit = (vacuna) => {
    setEditingVacuna(vacuna);
    setFormData({
      nombre: vacuna.nombre || '',
      descripcion: vacuna.descripcion || ''
    });
    setShowModal(true);
  };

  const handleNew = () => {
    setEditingVacuna(null);
    setFormData({
      nombre: '',
      descripcion: ''
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingVacuna(null);
    setFormData({
      nombre: '',
      descripcion: ''
    });
  };

  const filteredVacunas = vacunas.filter(vacuna => {
    const searchLower = searchTerm.toLowerCase();
    return vacuna.nombre.toLowerCase().includes(searchLower) ||
           (vacuna.descripcion && vacuna.descripcion.toLowerCase().includes(searchLower));
  });

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-blue-300/20 to-indigo-300/20 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-gradient-to-br from-purple-300/20 to-pink-300/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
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
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl flex items-center justify-center shadow-md">
                <IconVaccine size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Catálogo de Vacunas
                </h1>
                <p className="text-sm text-gray-600 flex items-center gap-1 flex-wrap">
                  <IconHeartbeat size={14} className="text-blue-500" />
                  Veterinaria Patitas
                  {user.username && (
                    <span className="ml-2 text-blue-600 font-medium">
                      • {user.username}
                    </span>
                  )}
                  <span className="ml-2 text-green-600 font-medium flex items-center gap-1">
                    <IconDatabase size={14} />
                    Oracle DB - PKG_VACUNA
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
                className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600"
              >
                Nueva Vacuna
              </Button>
            </div>
          </div>

          <div className="mt-4 relative">
            <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Buscar por nombre o descripción..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white/50 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-300"
            />
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
              <p className="mt-4 text-gray-600">Cargando vacunas desde Oracle...</p>
              <p className="mt-2 text-xs text-gray-500 flex items-center justify-center gap-1">
                <IconDatabase size={12} />
                PKG_VACUNA.SP_SELECT_VACUNAS
              </p>
            </div>
          ) : error ? (
            <div className="p-12 text-center">
              <p className="text-red-500 text-lg">❌ {error}</p>
              <Button onClick={fetchVacunas} className="mt-4">
                Reintentar
              </Button>
            </div>
          ) : filteredVacunas.length === 0 ? (
            <div className="p-12 text-center">
              <IconVaccine size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600">No se encontraron vacunas</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold">ID</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Nombre</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Descripción</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredVacunas.map((vacuna, index) => (
                    <tr 
                      key={vacuna.id} 
                      className={`hover:bg-blue-50/50 transition-colors duration-200 ${
                        index % 2 === 0 ? 'bg-white/50' : 'bg-gray-50/50'
                      }`}
                    >
                      <td className="px-6 py-4 text-sm text-gray-700 font-medium">{vacuna.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 font-semibold">{vacuna.nombre}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{vacuna.descripcion || '-'}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(vacuna)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                            title="Editar"
                          >
                            <IconEdit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(vacuna.id, vacuna.nombre)}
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
            Total de vacunas: <span className="font-bold text-blue-600">{filteredVacunas.length}</span>
            {vacunas.length > 0 && (
              <span className="ml-2 text-xs text-gray-500">
                (Tabla VACUNA de Oracle)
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
                  {editingVacuna ? 'Editar Vacuna' : 'Nueva Vacuna'}
                </h2>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                  <IconDatabase size={12} />
                  {editingVacuna ? 'SP_UPDATE_VACUNA' : 'SP_INSERT_VACUNA'}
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
                  Nombre <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.nombre}
                  onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
                  placeholder="Nombre de la vacuna"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descripción
                </label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
                  placeholder="Descripción de la vacuna"
                  rows="4"
                />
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
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg hover:from-blue-600 hover:to-indigo-600 transition-all font-medium shadow-md"
                >
                  {editingVacuna ? 'Actualizar' : 'Crear'}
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
