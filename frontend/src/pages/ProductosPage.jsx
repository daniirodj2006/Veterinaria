import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconPackage, IconPlus, IconEdit, IconTrash, IconSearch, IconCurrencyDollar, IconDatabase, IconBoxSeam, IconHome } from '@tabler/icons-react';
import Button from "../components/common/Button";

export default function ProductosPage() {
  const navigate = useNavigate();
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingProducto, setEditingProducto] = useState(null);
  const [notification, setNotification] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    stock: ''
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const showNotification = (message, type = 'success', dbInfo = null) => {
    setNotification({ message, type, dbInfo });
    setTimeout(() => setNotification(null), 5000);
  };

  useEffect(() => {
    fetchProductos();
  }, []);

  const fetchProductos = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('http://localhost:5000/api/productos');
      const data = await response.json();
      
      if (data.success) {
        setProductos(data.data);
        console.log('📊 Usando: PKG_PRODUCTO.SP_SELECT_PRODUCTOS');
      } else {
        setError(data.error || 'Error al cargar productos');
      }
    } catch (err) {
      console.error('Error al cargar productos:', err);
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.nombre || !formData.precio || formData.precio <= 0) {
      showNotification('Nombre y precio válido son requeridos', 'error');
      return;
    }
    
    try {
      if (editingProducto) {
        const response = await fetch(`http://localhost:5000/api/productos/${editingProducto.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombre: formData.nombre,
            descripcion: formData.descripcion,
            precio: parseFloat(formData.precio),
            stock: parseInt(formData.stock) || 0
          })
        });
        
        const data = await response.json();
        
        if (data.success) {
          showNotification(
            `✅ Producto actualizado: ${formData.nombre}`,
            'success',
            'PKG_PRODUCTO.SP_UPDATE_PRODUCTO'
          );
          fetchProductos();
          handleCloseModal();
        } else {
          showNotification(`❌ Error: ${data.error}`, 'error');
        }
      } else {
        const response = await fetch('http://localhost:5000/api/productos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombre: formData.nombre,
            descripcion: formData.descripcion,
            precio: parseFloat(formData.precio),
            stock: parseInt(formData.stock) || 0
          })
        });
        
        const data = await response.json();
        
        if (data.success) {
          showNotification(
            `✅ Producto creado: ${formData.nombre}`,
            'success',
            'PKG_PRODUCTO.SP_INSERT_PRODUCTO'
          );
          fetchProductos();
          handleCloseModal();
        } else {
          showNotification(`❌ Error: ${data.error}`, 'error');
        }
      }
    } catch (error) {
      console.error('Error al guardar producto:', error);
      showNotification('❌ Error al conectar con el servidor', 'error');
    }
  };

  const handleDelete = async (id, nombre) => {
    if (!window.confirm(`¿Estás seguro de eliminar el producto "${nombre}"?`)) {
      return;
    }
    
    try {
      const response = await fetch(`http://localhost:5000/api/productos/${id}`, {
        method: 'DELETE'
      });
      
      const data = await response.json();
      
      if (data.success) {
        showNotification(
          `✅ Producto eliminado: ${nombre}`,
          'success',
          'PKG_PRODUCTO.SP_DELETE_PRODUCTO'
        );
        fetchProductos();
      } else {
        showNotification(`❌ Error: ${data.error}`, 'error');
      }
    } catch (error) {
      console.error('Error al eliminar producto:', error);
      showNotification('❌ Error al conectar con el servidor', 'error');
    }
  };

  const handleEdit = (producto) => {
    setEditingProducto(producto);
    setFormData({
      nombre: producto.nombre || '',
      descripcion: producto.descripcion || '',
      precio: producto.precio || '',
      stock: producto.stock || ''
    });
    setShowModal(true);
  };

  const handleNew = () => {
    setEditingProducto(null);
    setFormData({
      nombre: '',
      descripcion: '',
      precio: '',
      stock: ''
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProducto(null);
    setFormData({
      nombre: '',
      descripcion: '',
      precio: '',
      stock: ''
    });
  };

  const filteredProductos = productos.filter(producto => {
    const searchLower = searchTerm.toLowerCase();
    return producto.nombre.toLowerCase().includes(searchLower) ||
           (producto.descripcion && producto.descripcion.toLowerCase().includes(searchLower));
  });

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-purple-300/20 to-pink-300/20 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-gradient-to-br from-orange-300/20 to-red-300/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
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
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center shadow-md">
                <IconPackage size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Inventario de Productos
                </h1>
                <p className="text-sm text-gray-600 flex items-center gap-1 flex-wrap">
                  <IconBoxSeam size={14} className="text-purple-500" />
                  Veterinaria Patitas
                  {user.username && (
                    <span className="ml-2 text-purple-600 font-medium">
                      • {user.username}
                    </span>
                  )}
                  <span className="ml-2 text-green-600 font-medium flex items-center gap-1">
                    <IconDatabase size={14} />
                    Oracle DB - PKG_PRODUCTO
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
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                Nuevo Producto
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
              className="w-full pl-10 pr-4 py-2.5 bg-white/50 border border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-300"
            />
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent"></div>
              <p className="mt-4 text-gray-600">Cargando productos desde Oracle...</p>
              <p className="mt-2 text-xs text-gray-500 flex items-center justify-center gap-1">
                <IconDatabase size={12} />
                PKG_PRODUCTO.SP_SELECT_PRODUCTOS
              </p>
            </div>
          ) : error ? (
            <div className="p-12 text-center">
              <p className="text-red-500 text-lg">❌ {error}</p>
              <Button onClick={fetchProductos} className="mt-4">
                Reintentar
              </Button>
            </div>
          ) : filteredProductos.length === 0 ? (
            <div className="p-12 text-center">
              <IconPackage size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600">No se encontraron productos</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold">ID</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Nombre</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Descripción</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold">Precio</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Stock</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredProductos.map((producto, index) => (
                    <tr 
                      key={producto.id} 
                      className={`hover:bg-purple-50/50 transition-colors duration-200 ${
                        index % 2 === 0 ? 'bg-white/50' : 'bg-gray-50/50'
                      }`}
                    >
                      <td className="px-6 py-4 text-sm text-gray-700 font-medium">{producto.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 font-semibold">{producto.nombre}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{producto.descripcion || '-'}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 font-bold text-right">
                        <span className="inline-flex items-center gap-1">
                          <IconCurrencyDollar size={16} className="text-green-600" />
                          {producto.precio.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          producto.stock === 0 ? 'bg-red-100 text-red-700' :
                          producto.stock < 10 ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {producto.stock} unidades
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(producto)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                            title="Editar"
                          >
                            <IconEdit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(producto.id, producto.nombre)}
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
            Total de productos: <span className="font-bold text-purple-600">{filteredProductos.length}</span>
            {productos.length > 0 && (
              <span className="ml-2 text-xs text-gray-500">
                (Tabla PRODUCTO de Oracle)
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
                  {editingProducto ? 'Editar Producto' : 'Nuevo Producto'}
                </h2>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                  <IconDatabase size={12} />
                  {editingProducto ? 'SP_UPDATE_PRODUCTO' : 'SP_INSERT_PRODUCTO'}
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all"
                  placeholder="Nombre del producto"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descripción
                </label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all"
                  placeholder="Descripción del producto"
                  rows="3"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Precio <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    min="0.01"
                    value={formData.precio}
                    onChange={(e) => setFormData({...formData, precio: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all"
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({...formData, stock: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all"
                    placeholder="0"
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
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all font-medium shadow-md"
                >
                  {editingProducto ? 'Actualizar' : 'Crear'}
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
