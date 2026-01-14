import React, { useState, useEffect } from 'react';
import { IconPaw, IconPlus, IconSearch, IconEdit, IconTrash, IconHome } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import httpClient from '../api/httpClient';

const MascotasPage = () => {
  const navigate = useNavigate();
  const [mascotas, setMascotas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: '', type: '', procedure: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [currentMascota, setCurrentMascota] = useState({
    id_mascota: null,
    nombre: '',
    especie: '',
    raza: '',
    peso: '',
    id_cliente: ''
  });

  useEffect(() => {
    fetchMascotas();
    fetchClientes();
  }, []);

  const fetchMascotas = async () => {
    try {
      const response = await httpClient.get('/mascotas');
      if (response.data.success) {
        setMascotas(response.data.data);
      }
    } catch (error) {
      showNotification('Error al cargar mascotas', 'error', 'PKG_MASCOTAS.SP_SELECT_MASCOTAS');
    }
  };

  const fetchClientes = async () => {
    try {
      const response = await httpClient.get('/clientes');
      if (response.data.success) {
        setClientes(response.data.data);
      }
    } catch (error) {
      console.error('Error al cargar clientes:', error);
    }
  };

  const showNotification = (message, type, procedure) => {
    setNotification({ show: true, message, type, procedure });
    setTimeout(() => setNotification({ show: false, message: '', type: '', procedure: '' }), 4000);
  };

  const handleOpenModal = (mascota = null) => {
    if (mascota) {
      setCurrentMascota(mascota);
      setIsEditing(true);
    } else {
      setCurrentMascota({
        id_mascota: null,
        nombre: '',
        especie: '',
        raza: '',
        peso: '',
        id_cliente: ''
      });
      setIsEditing(false);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentMascota({
      id_mascota: null,
      nombre: '',
      especie: '',
      raza: '',
      peso: '',
      id_cliente: ''
    });
    setIsEditing(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentMascota(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (isEditing) {
        const response = await httpClient.put(`/mascotas/${currentMascota.id_mascota}`, {
          nombre: currentMascota.nombre,
          especie: currentMascota.especie,
          raza: currentMascota.raza,
          peso: parseFloat(currentMascota.peso),
          id_cliente: parseInt(currentMascota.id_cliente)
        });
        
        if (response.data.success) {
          showNotification(response.data.mensaje, 'success', 'PKG_MASCOTAS.SP_UPDATE_MASCOTA');
          fetchMascotas();
          handleCloseModal();
        }
      } else {
        const response = await httpClient.post('/mascotas', {
          nombre: currentMascota.nombre,
          especie: currentMascota.especie,
          raza: currentMascota.raza,
          peso: parseFloat(currentMascota.peso),
          id_cliente: parseInt(currentMascota.id_cliente)
        });
        
        if (response.data.success) {
          showNotification(response.data.mensaje, 'success', 'PKG_MASCOTAS.SP_INSERT_MASCOTA');
          fetchMascotas();
          handleCloseModal();
        }
      }
    } catch (error) {
      const procedureName = isEditing ? 'PKG_MASCOTAS.SP_UPDATE_MASCOTA' : 'PKG_MASCOTAS.SP_INSERT_MASCOTA';
      showNotification(
        error.response?.data?.error || 'Error al guardar mascota',
        'error',
        procedureName
      );
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de eliminar esta mascota?')) {
      try {
        const response = await httpClient.delete(`/mascotas/${id}`);
        
        if (response.data.success) {
          showNotification(response.data.mensaje, 'success', 'PKG_MASCOTAS.SP_DELETE_MASCOTA');
          fetchMascotas();
        }
      } catch (error) {
        showNotification(
          error.response?.data?.error || 'Error al eliminar mascota',
          'error',
          'PKG_MASCOTAS.SP_DELETE_MASCOTA'
        );
      }
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!searchTerm.trim()) {
      fetchMascotas();
      return;
    }

    try {
      const response = await httpClient.get('/mascotas/buscar', {
        params: {
          criterio: 'NOMBRE',
          valor: searchTerm
        }
      });
      
      if (response.data.success) {
        setMascotas(response.data.data);
        showNotification(`${response.data.data.length} mascotas encontradas`, 'success', 'PKG_MASCOTAS.SP_BUSCAR_MASCOTAS');
      }
    } catch (error) {
      showNotification('Error en la búsqueda', 'error', 'PKG_MASCOTAS.SP_BUSCAR_MASCOTAS');
    }
  };

  const getClienteNombre = (id_cliente) => {
    const cliente = clientes.find(c => c.id_cliente === id_cliente);
    return cliente ? `${cliente.nombre} ${cliente.apellido1}` : `ID: ${id_cliente}`;
  };

  const filteredMascotas = mascotas;

  return (
    <div className="min-h-screen bg-gradient-to-br from-lime-50 via-emerald-50 to-green-100 p-6">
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
              <div className="p-3 bg-gradient-to-br from-lime-500 to-emerald-600 rounded-lg">
                <IconPaw className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Gestión de Mascotas</h1>
                <p className="text-gray-500">Administra los pacientes de la veterinaria</p>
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
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2 bg-gradient-to-r from-lime-500 to-emerald-600 text-white rounded-lg hover:from-lime-600 hover:to-emerald-700 transition-all"
              >
                Buscar
              </button>
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => { setSearchTerm(''); fetchMascotas(); }}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Limpiar
                </button>
              )}
            </form>
            
            <button
              onClick={() => handleOpenModal()}
              className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-lime-500 to-emerald-600 text-white rounded-lg hover:from-lime-600 hover:to-emerald-700 transition-all shadow-md"
            >
              <IconPlus className="w-5 h-5" />
              Nueva Mascota
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-lime-500 to-emerald-600 text-white">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold">ID</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Nombre</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Especie</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Raza</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Peso (kg)</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Dueño</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredMascotas.map((mascota, index) => (
                  <tr
                    key={mascota.id_mascota}
                    className={`${
                      index % 2 === 0 ? 'bg-white' : 'bg-lime-50'
                    } hover:bg-lime-100 transition-colors`}
                  >
                    <td className="px-6 py-4 text-sm text-gray-900">{mascota.id_mascota}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">{mascota.nombre}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{mascota.especie}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{mascota.raza}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{mascota.peso}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{getClienteNombre(mascota.id_cliente)}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleOpenModal(mascota)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <IconEdit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(mascota.id_mascota)}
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

          {filteredMascotas.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <IconPaw className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">No hay mascotas registradas</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-lime-500 to-emerald-600 p-6 text-white rounded-t-xl">
              <h2 className="text-2xl font-bold">
                {isEditing ? 'Editar Mascota' : 'Nueva Mascota'}
              </h2>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="nombre"
                    value={currentMascota.nombre}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent"
                    placeholder="Ej: Firulais"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Especie <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="especie"
                    value={currentMascota.especie}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent"
                  >
                    <option value="">Seleccione...</option>
                    <option value="Perro">Perro</option>
                    <option value="Gato">Gato</option>
                    <option value="Ave">Ave</option>
                    <option value="Reptil">Reptil</option>
                    <option value="Roedor">Roedor</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Raza <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="raza"
                    value={currentMascota.raza}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent"
                    placeholder="Ej: Labrador"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Peso (kg) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="peso"
                    value={currentMascota.peso}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent"
                    placeholder="Ej: 15.5"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dueño <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="id_cliente"
                    value={currentMascota.id_cliente}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent"
                  >
                    <option value="">Seleccione un cliente...</option>
                    {clientes.map(cliente => (
                      <option key={cliente.id_cliente} value={cliente.id_cliente}>
                        {`${cliente.nombre} ${cliente.apellido1} ${cliente.apellido2} - ${cliente.cedula}`}
                      </option>
                    ))}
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
                  className="px-6 py-2 bg-gradient-to-r from-lime-500 to-emerald-600 text-white rounded-lg hover:from-lime-600 hover:to-emerald-700 transition-all shadow-md"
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

export default MascotasPage;
