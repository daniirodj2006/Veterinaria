import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconReceipt, IconPlus, IconEdit, IconTrash, IconSearch, IconDatabase, IconCurrencyDollar, IconHome } from '@tabler/icons-react';
import Button from "../components/common/Button";

export default function VentasPage() {
  const navigate = useNavigate();
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingVenta, setEditingVenta] = useState(null);
  const [notification, setNotification] = useState(null);
  const [formData, setFormData] = useState({
    fecha: '',
    hora: '',
    total: '',
    id_cliente: '',
    id_empleado: ''
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const showNotification = (message, type = 'success', dbInfo = null) => {
    setNotification({ message, type, dbInfo });
    setTimeout(() => setNotification(null), 5000);
  };

  useEffect(() => {
    fetchVentas();
  }, []);

  const fetchVentas = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('http://localhost:5000/api/ventas');
      const data = await response.json();
      
      if (data.success) {
        setVentas(data.data);
        console.log('📊 Usando: PKG_VENTAS.SP_SELECT_VENTAS');
      } else {
        setError(data.error || 'Error al cargar ventas');
      }
    } catch (err) {
      console.error('Error al cargar ventas:', err);
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.fecha || !formData.hora || !formData.total || !formData.id_cliente || !formData.id_empleado) {
      showNotification('Todos los campos son requeridos', 'error');
      return;
    }
    
    try {
      if (editingVenta) {
        const response = await fetch(`http://localhost:5000/api/ventas/${editingVenta.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
          showNotification(
            `✅ Venta actualizada: ₡${parseFloat(formData.total).toFixed(2)}`,
            'success',
            'PKG_VENTAS.SP_UPDATE_VENTA'
          );
          fetchVentas();
          handleCloseModal();
        } else {
          showNotification(`❌ Error: ${data.error}`, 'error');
        }
      } else {
        const response = await fetch('http://localhost:5000/api/ventas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
          showNotification(
            `✅ Venta creada: ₡${parseFloat(formData.total).toFixed(2)}`,
            'success',
            'PKG_VENTAS.SP_INSERT_VENTA'
          );
          fetchVentas();
          handleCloseModal();
        } else {
          showNotification(`❌ Error: ${data.error}`, 'error');
        }
      }
    } catch (error) {
      console.error('Error al guardar venta:', error);
      showNotification('❌ Error al conectar con el servidor', 'error');
    }
  };

  const handleDelete = async (id, fecha, total) => {
    if (!window.confirm(`¿Estás seguro de eliminar la venta del ${fecha} por ₡${total}?`)) {
      return;
    }
    
    try {
      const response = await fetch(`http://localhost:5000/api/ventas/${id}`, {
        method: 'DELETE'
      });
      
      const data = await response.json();
      
      if (data.success) {
        showNotification(
          `✅ Venta eliminada: ${fecha}`,
          'success',
          'PKG_VENTAS.SP_DELETE_VENTA'
        );
        fetchVentas();
      } else {
        showNotification(`❌ Error: ${data.error}`, 'error');
      }
    } catch (error) {
      console.error('Error al eliminar venta:', error);
      showNotification('❌ Error al conectar con el servidor', 'error');
    }
  };

  const handleEdit = (venta) => {
    setEditingVenta(venta);
    setFormData({
      fecha: venta.fecha || '',
      hora: venta.hora || '',
      total: venta.total || '',
      id_cliente: venta.id_cliente || '',
      id_empleado: venta.id_empleado || ''
    });
    setShowModal(true);
  };

  const handleNew = () => {
    setEditingVenta(null);
    setFormData({
      fecha: '',
      hora: '',
      total: '',
      id_cliente: '',
      id_empleado: ''
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingVenta(null);
    setFormData({
      fecha: '',
      hora: '',
      total: '',
      id_cliente: '',
      id_empleado: ''
    });
  };

  const filteredVentas = ventas.filter(venta => {
    const searchLower = searchTerm.toLowerCase();
    return venta.fecha.includes(searchTerm) ||
           venta.hora.includes(searchTerm) ||
           venta.total.toString().includes(searchTerm);
  });

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-orange-300/20 to-amber-300/20 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-gradient-to-br from-yellow-300/20 to-orange-300/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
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
              <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-amber-500 rounded-xl flex items-center justify-center shadow-md">
                <IconReceipt size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                  Gestión de Ventas
                </h1>
                <p className="text-sm text-gray-600 flex items-center gap-1 flex-wrap">
                  <IconCurrencyDollar size={14} className="text-orange-500" />
                  Veterinaria Patitas
                  {user.username && (
                    <span className="ml-2 text-orange-600 font-medium">
                      • {user.username}
                    </span>
                  )}
                  <span className="ml-2 text-amber-600 font-medium flex items-center gap-1">
                    <IconDatabase size={14} />
                    Oracle DB - PKG_VENTAS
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
                className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
              >
                Nueva Venta
              </Button>
            </div>
          </div>

          <div className="mt-4 relative">
            <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Buscar por fecha, hora o total..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white/50 border border-orange-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-300"
            />
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"></div>
              <p className="mt-4 text-gray-600">Cargando ventas desde Oracle...</p>
              <p className="mt-2 text-xs text-gray-500 flex items-center justify-center gap-1">
                <IconDatabase size={12} />
                PKG_VENTAS.SP_SELECT_VENTAS
              </p>
            </div>
          ) : error ? (
            <div className="p-12 text-center">
              <p className="text-red-500 text-lg">❌ {error}</p>
              <Button onClick={fetchVentas} className="mt-4">
                Reintentar
              </Button>
            </div>
          ) : filteredVentas.length === 0 ? (
            <div className="p-12 text-center">
              <IconReceipt size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600">No se encontraron ventas</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-orange-500 to-amber-500 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold">ID</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Fecha</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Hora</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold">Total</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">ID Cliente</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">ID Empleado</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredVentas.map((venta, index) => (
                    <tr 
                      key={venta.id} 
                      className={`hover:bg-orange-50/50 transition-colors duration-200 ${
                        index % 2 === 0 ? 'bg-white/50' : 'bg-gray-50/50'
                      }`}
                    >
                      <td className="px-6 py-4 text-sm text-gray-700 font-medium">{venta.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 font-semibold">{venta.fecha}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">{venta.hora}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 text-right font-bold text-orange-600">
                        ₡{parseFloat(venta.total).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 text-center">{venta.id_cliente}</td>
                      <td className="px-6 py-4 text-sm text-gray-700 text-center">{venta.id_empleado}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(venta)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                            title="Editar"
                          >
                            <IconEdit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(venta.id, venta.fecha, parseFloat(venta.total).toFixed(2))}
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
            Total de ventas: <span className="font-bold text-orange-600">{filteredVentas.length}</span>
            {ventas.length > 0 && (
              <span className="ml-2 text-xs text-gray-500">
                (Tabla VENTA de Oracle)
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
                  {editingVenta ? 'Editar Venta' : 'Nueva Venta'}
                </h2>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                  <IconDatabase size={12} />
                  {editingVenta ? 'SP_UPDATE_VENTA' : 'SP_INSERT_VENTA'}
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
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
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
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  step="0.01"
                  min="0.01"
                  value={formData.total}
                  onChange={(e) => setFormData({...formData, total: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
                  placeholder="0.00"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ID Cliente <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.id_cliente}
                    onChange={(e) => setFormData({...formData, id_cliente: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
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
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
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
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-lg hover:from-orange-600 hover:to-amber-600 transition-all font-medium shadow-md"
                >
                  {editingVenta ? 'Actualizar' : 'Crear'}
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
