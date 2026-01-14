import React, { useState, useEffect } from 'react';
import { IconUserCircle, IconPlus, IconSearch, IconEdit, IconTrash, IconHome } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import httpClient from '../api/httpClient';

const EmpleadosPage = () => {
  const navigate = useNavigate();
  const [empleados, setEmpleados] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: '', type: '', procedure: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [currentEmpleado, setCurrentEmpleado] = useState({
    id_empleado: null,
    cedula: '',
    nombre: '',
    apellido1: '',
    apellido2: '',
    telefono: '',
    rol: 'Veterinario'
  });

  useEffect(() => {
    fetchEmpleados();
  }, []);

  const fetchEmpleados = async () => {
    try {
      const response = await httpClient.get('/empleados');
      if (response.data.success) {
        setEmpleados(response.data.data);
      }
    } catch (error) {
      showNotification('Error al cargar empleados', 'error', 'PKG_EMPLEADOS.SP_SELECT_EMPLEADOS');
    }
  };

  const showNotification = (message, type, procedure) => {
    setNotification({ show: true, message, type, procedure });
    setTimeout(() => setNotification({ show: false, message: '', type: '', procedure: '' }), 4000);
  };

  const handleOpenModal = (empleado = null) => {
    if (empleado) {
      setCurrentEmpleado(empleado);
      setIsEditing(true);
    } else {
      setCurrentEmpleado({
        id_empleado: null,
        cedula: '',
        nombre: '',
        apellido1: '',
        apellido2: '',
        telefono: '',
        rol: 'Veterinario'
      });
      setIsEditing(false);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentEmpleado({
      id_empleado: null,
      cedula: '',
      nombre: '',
      apellido1: '',
      apellido2: '',
      telefono: '',
      rol: 'Veterinario'
    });
    setIsEditing(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentEmpleado(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (isEditing) {
        const response = await httpClient.put(`/empleados/${currentEmpleado.id_empleado}`, {
          cedula: currentEmpleado.cedula,
          nombre: currentEmpleado.nombre,
          apellido1: currentEmpleado.apellido1,
          apellido2: currentEmpleado.apellido2,
          telefono: currentEmpleado.telefono,
          rol: currentEmpleado.rol
        });
        
        if (response.data.success) {
          showNotification(response.data.mensaje, 'success', 'PKG_EMPLEADOS.SP_UPDATE_EMPLEADO');
          fetchEmpleados();
          handleCloseModal();
        }
      } else {
        const response = await httpClient.post('/empleados', {
          cedula: currentEmpleado.cedula,
          nombre: currentEmpleado.nombre,
          apellido1: currentEmpleado.apellido1,
          apellido2: currentEmpleado.apellido2,
          telefono: currentEmpleado.telefono,
          rol: currentEmpleado.rol
        });
        
        if (response.data.success) {
          showNotification(response.data.mensaje, 'success', 'PKG_EMPLEADOS.SP_INSERT_EMPLEADO');
          fetchEmpleados();
          handleCloseModal();
        }
      }
    } catch (error) {
      const procedureName = isEditing ? 'PKG_EMPLEADOS.SP_UPDATE_EMPLEADO' : 'PKG_EMPLEADOS.SP_INSERT_EMPLEADO';
      showNotification(
        error.response?.data?.error || 'Error al guardar empleado',
        'error',
        procedureName
      );
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de eliminar este empleado?')) {
      try {
        const response = await httpClient.delete(`/empleados/${id}`);
        
        if (response.data.success) {
          showNotification(response.data.mensaje, 'success', 'PKG_EMPLEADOS.SP_DELETE_EMPLEADO');
          fetchEmpleados();
        }
      } catch (error) {
        showNotification(
          error.response?.data?.error || 'Error al eliminar empleado',
          'error',
          'PKG_EMPLEADOS.SP_DELETE_EMPLEADO'
        );
      }
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!searchTerm.trim()) {
      fetchEmpleados();
      return;
    }

    try {
      const response = await httpClient.get('/empleados/buscar', {
        params: {
          criterio: 'NOMBRE',
          valor: searchTerm
        }
      });
      
      if (response.data.success) {
        setEmpleados(response.data.data);
        showNotification(`${response.data.data.length} empleados encontrados`, 'success', 'PKG_EMPLEADOS.SP_BUSCAR_EMPLEADOS');
      }
    } catch (error) {
      showNotification('Error en la búsqueda', 'error', 'PKG_EMPLEADOS.SP_BUSCAR_EMPLEADOS');
    }
  };

  const filteredEmpleados = empleados;

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-100 p-6">
      {/* Notification */}
      {notification.show && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg transition-all duration-300 ${
          notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white max-w-md`}>
          <div className="flex flex-col">
            <span className="font-semibold">{notification.message}</span>
            {notification.procedure && (
              <span className="text-xs mt-1 opacity-90">Oracle: {notification.procedure}</span>
            )}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-lg">
                <IconUserCircle className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Gestión de Empleados</h1>
                <p className="text-gray-500">Administra el personal de la veterinaria</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
            >
              <IconHome className="w-5 h-5" />
              Inicio
            </button>
          </div>
        </div>

        {/* Search and Actions */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Buscar por nombre..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-sky-600 text-white rounded-lg hover:from-cyan-600 hover:to-sky-700 transition-all"
              >
                Buscar
              </button>
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => { setSearchTerm(''); fetchEmpleados(); }}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Limpiar
                </button>
              )}
            </form>
            
            <button
              onClick={() => handleOpenModal()}
              className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-cyan-500 to-sky-600 text-white rounded-lg hover:from-cyan-600 hover:to-sky-700 transition-all shadow-md"
            >
              <IconPlus className="w-5 h-5" />
              Nuevo Empleado
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-cyan-500 to-sky-600 text-white">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold">ID</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Cédula</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Nombre Completo</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Teléfono</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Rol</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredEmpleados.map((empleado, index) => (
                  <tr
                    key={empleado.id_empleado}
                    className={`${
                      index % 2 === 0 ? 'bg-white' : 'bg-cyan-50'
                    } hover:bg-cyan-100 transition-colors`}
                  >
                    <td className="px-6 py-4 text-sm text-gray-900">{empleado.id_empleado}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{empleado.cedula}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {`${empleado.nombre} ${empleado.apellido1} ${empleado.apellido2}`}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{empleado.telefono}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        empleado.rol === 'Veterinario' 
                          ? 'bg-cyan-100 text-cyan-800'
                          : empleado.rol === 'Asistente'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {empleado.rol}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleOpenModal(empleado)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <IconEdit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(empleado.id_empleado)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Eliminar"
                        >
                          <IconTrash className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredEmpleados.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <IconUserCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">No hay empleados registrados</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-cyan-500 to-sky-600 p-6 text-white rounded-t-xl">
              <h2 className="text-2xl font-bold">
                {isEditing ? 'Editar Empleado' : 'Nuevo Empleado'}
              </h2>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cédula <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="cedula"
                    value={currentEmpleado.cedula}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                    placeholder="Ej: 112340567"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="nombre"
                    value={currentEmpleado.nombre}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                    placeholder="Ej: Juan"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Primer Apellido <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="apellido1"
                    value={currentEmpleado.apellido1}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                    placeholder="Ej: Pérez"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Segundo Apellido <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="apellido2"
                    value={currentEmpleado.apellido2}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                    placeholder="Ej: González"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Teléfono <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="telefono"
                    value={currentEmpleado.telefono}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                    placeholder="Ej: 88887777"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rol <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="rol"
                    value={currentEmpleado.rol}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  >
                    <option value="Veterinario">Veterinario</option>
                    <option value="Asistente">Asistente</option>
                    <option value="Recepcionista">Recepcionista</option>
                    <option value="Administrador">Administrador</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-sky-600 text-white rounded-lg hover:from-cyan-600 hover:to-sky-700 transition-all shadow-md"
                >
                  {isEditing ? 'Actualizar' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmpleadosPage;
