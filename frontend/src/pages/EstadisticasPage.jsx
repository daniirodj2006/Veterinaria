import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  IconChartBar, 
  IconSearch, 
  IconDatabase, 
  IconRefresh, 
  IconArrowLeft,
  IconPackage,
  IconPaw,
  IconShieldCheck,
  IconUsers,
  IconId,
  IconMail,
  IconPhone,
  IconCurrencyDollar,
  IconCode
} from '@tabler/icons-react';

/**
 * Página de Estadísticas y Funciones Avanzadas
 * 
 * 🎯 DEMOSTRANDO USO DE ELEMENTOS SQL:
 * - ⚙️ FUNCIONES ORACLE (FN_*)
 * - 🔍 SQL DINÁMICO (SP_BUSCAR_*)
 * - 📊 EXPRESIONES REGULARES (FN_VALIDAR_*)
 * - 📈 FUNCIONES DE CONTEO
 */

function EstadisticasPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalProductos: 0,
    stockProducto: 0,
    mascotasCliente: 0
  });

  const [busquedaCliente, setBusquedaCliente] = useState({
    campo: 'nombre',
    valor: '',
    resultados: []
  });

  const [validaciones, setValidaciones] = useState({
    cedula: { valor: '', resultado: null },
    email: { valor: '', resultado: null },
    telefono: { valor: '', resultado: null },
    precio: { valor: '', resultado: null }
  });

  const [productoBuscar, setProductoBuscar] = useState('');
  const [clienteBuscar, setClienteBuscar] = useState('');

  // Cargar estadísticas al montar
  useEffect(() => {
    cargarEstadisticas();
  }, []);

  const cargarEstadisticas = async () => {
    try {
      // Total de productos usando FN_CONTAR_PRODUCTOS
      const respProductos = await fetch('http://localhost:5000/api/productos/estadisticas/total');
      const dataProductos = await respProductos.json();
      
      if (dataProductos.success) {
        setStats(prev => ({ ...prev, totalProductos: dataProductos.total }));
      }
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
    }
  };

  const buscarStock = async () => {
    if (!productoBuscar) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/productos/${productoBuscar}/stock`);
      const data = await response.json();
      
      if (data.success) {
        setStats(prev => ({ ...prev, stockProducto: data.stock }));
        alert(`✅ ${data.mensaje}\n\n🔧 Usando: ${data.sql_function}`);
      } else {
        alert('❌ ' + (data.error || 'Error al obtener stock'));
      }
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  };

  const contarMascotas = async () => {
    if (!clienteBuscar) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/clientes/${clienteBuscar}/mascotas/contar`);
      const data = await response.json();
      
      if (data.success) {
        setStats(prev => ({ ...prev, mascotasCliente: data.cantidad_mascotas }));
        alert(`✅ ${data.mensaje}\n\n🔧 Usando: ${data.sql_function}`);
      } else {
        alert('❌ ' + (data.error || 'Error al contar mascotas'));
      }
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  };

  const buscarClientesDinamico = async () => {
    if (!busquedaCliente.valor) {
      alert('⚠️ Ingrese un valor para buscar');
      return;
    }
    
    try {
      const response = await fetch(
        `http://localhost:5000/api/clientes/buscar?campo=${busquedaCliente.campo}&valor=${busquedaCliente.valor}`
      );
      const data = await response.json();
      
      if (data.success) {
        setBusquedaCliente(prev => ({ ...prev, resultados: data.data }));
        alert(`✅ Encontrados ${data.total} cliente(s)\n\n🔧 Usando: ${data.sql_package}\n📝 Tipo: ${data.tipo}`);
      } else {
        alert('❌ ' + (data.error || 'Error en búsqueda'));
      }
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  };

  const validarCedula = async () => {
    if (!validaciones.cedula.valor) return;
    
    try {
      const response = await fetch('http://localhost:5000/api/clientes/validar/cedula', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cedula: validaciones.cedula.valor })
      });
      const data = await response.json();
      
      setValidaciones(prev => ({
        ...prev,
        cedula: { ...prev.cedula, resultado: data }
      }));
      
      const icono = data.valida ? '✅' : '❌';
      alert(`${icono} ${data.mensaje}\n\n🔧 Usando: ${data.sql_function}\n📝 Tipo: ${data.tipo}`);
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  };

  const validarEmail = async () => {
    if (!validaciones.email.valor) return;
    
    try {
      const response = await fetch('http://localhost:5000/api/clientes/validar/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: validaciones.email.valor })
      });
      const data = await response.json();
      
      setValidaciones(prev => ({
        ...prev,
        email: { ...prev.email, resultado: data }
      }));
      
      const icono = data.valido ? '✅' : '❌';
      alert(`${icono} ${data.mensaje}\n\n🔧 Usando: ${data.sql_function}\n📝 Tipo: ${data.tipo}`);
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  };

  const validarTelefono = async () => {
    if (!validaciones.telefono.valor) return;
    
    try {
      const response = await fetch('http://localhost:5000/api/clientes/validar/telefono', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telefono: validaciones.telefono.valor })
      });
      const data = await response.json();
      
      setValidaciones(prev => ({
        ...prev,
        telefono: { ...prev.telefono, resultado: data }
      }));
      
      const icono = data.valido ? '✅' : '❌';
      alert(`${icono} ${data.mensaje}\n\n🔧 Usando: ${data.sql_function}\n📝 Tipo: ${data.tipo}`);
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  };

  const validarPrecio = async () => {
    if (!validaciones.precio.valor) return;
    
    try {
      const response = await fetch('http://localhost:5000/api/productos/validar/precio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ precio: validaciones.precio.valor })
      });
      const data = await response.json();
      
      setValidaciones(prev => ({
        ...prev,
        precio: { ...prev.precio, resultado: data }
      }));
      
      const icono = data.valido ? '✅' : '❌';
      alert(`${icono} ${data.mensaje}\n\n🔧 Usando: ${data.sql_function}\n📝 Tipo: ${data.tipo}`);
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Elementos decorativos de fondo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-blue-300/20 to-purple-300/20 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-gradient-to-br from-purple-300/20 to-pink-300/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
      </div>

      {/* Contenido principal */}
      <div className="relative z-10 container mx-auto px-4 py-8">
        
        {/* Header */}
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/30 p-6 mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/')}
                className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-500 rounded-lg flex items-center justify-center shadow-md hover:scale-110 transition-transform"
              >
                <IconArrowLeft size={20} className="text-white" />
              </button>
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-md">
                <IconChartBar size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Estadísticas y Funciones SQL
                </h1>
                <p className="text-sm text-gray-600 flex items-center gap-1 flex-wrap">
                  <IconDatabase size={14} className="text-purple-500" />
                  Funciones Oracle • SQL Dinámico • Validaciones
                </p>
              </div>
            </div>
            
            <button
              onClick={cargarEstadisticas}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-lg transition-all font-medium shadow-md"
            >
              <IconRefresh size={18} />
              <span>Actualizar</span>
            </button>
          </div>
        </div>
        
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6 rounded-r-lg">
          <h3 className="font-bold text-blue-800 mb-2">🎯 Demostración de Elementos SQL</h3>
          <p className="text-sm text-blue-700">
            Esta página demuestra el uso de: <strong>Funciones Oracle</strong>, 
            <strong> SQL Dinámico</strong>, <strong>Expresiones Regulares</strong> y 
            <strong> Funciones de Conteo</strong> implementadas en tu base de datos.
          </p>
        </div>

        {/* Grid de Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 p-6 hover:shadow-2xl transition-all hover:scale-105">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center shadow-md">
                <IconPackage size={24} className="text-white" />
              </div>
              <span className="text-xs font-semibold text-green-600 bg-green-100 px-2 py-1 rounded-full">
                FUNCIÓN SQL
              </span>
            </div>
            <h3 className="text-sm font-medium text-gray-600 mb-1">Total de Productos</h3>
            <p className="text-3xl font-bold text-gray-800 mb-2">
              {stats.totalProductos}
            </p>
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <IconDatabase size={12} className="text-emerald-500" />
              PKG_PRODUCTO.FN_CONTAR_PRODUCTOS
            </p>
          </div>

          <div className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 p-6 hover:shadow-2xl transition-all hover:scale-105">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg flex items-center justify-center shadow-md">
                <IconPackage size={24} className="text-white" />
              </div>
              <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                FUNCIÓN SQL
              </span>
            </div>
            <h3 className="text-sm font-medium text-gray-600 mb-1">Stock Producto</h3>
            <p className="text-3xl font-bold text-gray-800 mb-2">
              {stats.stockProducto}
            </p>
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <IconDatabase size={12} className="text-indigo-500" />
              PKG_PRODUCTO.FN_STOCK_PRODUCTO
            </p>
          </div>

          <div className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 p-6 hover:shadow-2xl transition-all hover:scale-105">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-lg flex items-center justify-center shadow-md">
                <IconPaw size={24} className="text-white" />
              </div>
              <span className="text-xs font-semibold text-purple-600 bg-purple-100 px-2 py-1 rounded-full">
                FUNCIÓN SQL
              </span>
            </div>
            <h3 className="text-sm font-medium text-gray-600 mb-1">Mascotas Cliente</h3>
            <p className="text-3xl font-bold text-gray-800 mb-2">
              {stats.mascotasCliente}
            </p>
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <IconDatabase size={12} className="text-pink-500" />
              PKG_CLIENTE.FN_CONTAR_MASCOTAS_CLIENTE
            </p>
          </div>
        </div>

        {/* Funciones de Consulta */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg flex items-center justify-center shadow-md">
                <IconSearch size={20} className="text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Consultar Stock de Producto</h3>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <IconDatabase size={10} />
                  PKG_PRODUCTO.FN_STOCK_PRODUCTO
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                value={productoBuscar}
                onChange={(e) => setProductoBuscar(e.target.value)}
                placeholder="ID del producto"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={buscarStock}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg hover:from-blue-600 hover:to-indigo-600 transition-all font-medium shadow-md flex items-center gap-1"
              >
                <IconSearch size={16} />
                <span>Buscar</span>
              </button>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-500 rounded-lg flex items-center justify-center shadow-md">
                <IconPaw size={20} className="text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Contar Mascotas de Cliente</h3>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <IconDatabase size={10} />
                  PKG_CLIENTE.FN_CONTAR_MASCOTAS_CLIENTE
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                value={clienteBuscar}
                onChange={(e) => setClienteBuscar(e.target.value)}
                placeholder="ID del cliente"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
              <button
                onClick={contarMascotas}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all font-medium shadow-md flex items-center gap-1"
              >
                <IconSearch size={16} />
                <span>Contar</span>
              </button>
            </div>
          </div>
        </div>

        {/* SQL Dinámico */}
        <div className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-red-500 rounded-lg flex items-center justify-center shadow-md">
              <IconSearch size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Búsqueda Dinámica de Clientes</h3>
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <IconDatabase size={10} />
                SQL DINÁMICO - PKG_CLIENTE.SP_BUSCAR_CLIENTE_DINAMICO
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            <select
              value={busquedaCliente.campo}
              onChange={(e) => setBusquedaCliente(prev => ({ ...prev, campo: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            >
              <option value="nombre">Nombre</option>
              <option value="apellido1">Apellido</option>
              <option value="cedula">Cédula</option>
              <option value="correo">Correo</option>
              <option value="telefono">Teléfono</option>
            </select>
            <input
              type="text"
              value={busquedaCliente.valor}
              onChange={(e) => setBusquedaCliente(prev => ({ ...prev, valor: e.target.value }))}
              placeholder="Valor a buscar..."
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
            <button
              onClick={buscarClientesDinamico}
              className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-600 hover:to-red-600 transition-all font-medium shadow-md flex items-center gap-2"
            >
              <IconSearch size={16} />
              <span>Buscar</span>
            </button>
          </div>
          
          
          {busquedaCliente.resultados.length > 0 && (
            <div className="mt-4 bg-gradient-to-br from-orange-50 to-red-50 rounded-lg p-4">
              <h4 className="font-semibold mb-3 flex items-center gap-2 text-orange-700">
                <IconUsers size={18} />
                Resultados: {busquedaCliente.resultados.length} cliente(s)
              </h4>
              <div className="max-h-60 overflow-y-auto space-y-2">
                {busquedaCliente.resultados.map(cliente => (
                  <div key={cliente.id} className="p-3 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow">
                    <p className="font-medium text-gray-800">{cliente.nombre} {cliente.apellido1}</p>
                    <p className="text-sm text-gray-600">Cédula: {cliente.cedula} | {cliente.correo}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Validaciones con Expresiones Regulares */}
        <div className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-white/30 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center shadow-md">
              <IconShieldCheck size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Validaciones con Expresiones Regulares</h3>
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <IconDatabase size={10} />
                Funciones con REGEX en Oracle
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Validar Cédula */}
            <div className="p-4 border border-gray-200 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50">
              <label className="block text-sm font-semibold mb-2 text-gray-700 flex items-center gap-2">
                <IconId size={16} className="text-blue-500" />
                Cédula (N-NNNN-NNNN)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={validaciones.cedula.valor}
                  onChange={(e) => setValidaciones(prev => ({
                    ...prev,
                    cedula: { valor: e.target.value, resultado: null }
                  }))}
                  placeholder="1-2345-6789"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  onClick={validarCedula}
                  className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all font-medium shadow-md"
                >
                  ✓
                </button>
              </div>
              {validaciones.cedula.resultado && (
                <p className={`text-sm mt-2 font-medium flex items-center gap-1 ${validaciones.cedula.resultado.valida ? 'text-green-600' : 'text-red-600'}`}>
                  {validaciones.cedula.resultado.valida ? '✅' : '❌'} {validaciones.cedula.resultado.mensaje}
                </p>
              )}
            </div>

            {/* Validar Email */}
            <div className="p-4 border border-gray-200 rounded-lg bg-gradient-to-br from-purple-50 to-pink-50">
              <label className="block text-sm font-semibold mb-2 text-gray-700 flex items-center gap-2">
                <IconMail size={16} className="text-purple-500" />
                Email
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={validaciones.email.valor}
                  onChange={(e) => setValidaciones(prev => ({
                    ...prev,
                    email: { valor: e.target.value, resultado: null }
                  }))}
                  placeholder="correo@ejemplo.com"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <button
                  onClick={validarEmail}
                  className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all font-medium shadow-md"
                >
                  ✓
                </button>
              </div>
              {validaciones.email.resultado && (
                <p className={`text-sm mt-2 font-medium flex items-center gap-1 ${validaciones.email.resultado.valido ? 'text-green-600' : 'text-red-600'}`}>
                  {validaciones.email.resultado.valido ? '✅' : '❌'} {validaciones.email.resultado.mensaje}
                </p>
              )}
            </div>

            {/* Validar Teléfono */}
            <div className="p-4 border border-gray-200 rounded-lg bg-gradient-to-br from-cyan-50 to-blue-50">
              <label className="block text-sm font-semibold mb-2 text-gray-700 flex items-center gap-2">
                <IconPhone size={16} className="text-cyan-500" />
                Teléfono (NNNN-NNNN)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={validaciones.telefono.valor}
                  onChange={(e) => setValidaciones(prev => ({
                    ...prev,
                    telefono: { valor: e.target.value, resultado: null }
                  }))}
                  placeholder="8888-9999"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                />
                <button
                  onClick={validarTelefono}
                  className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all font-medium shadow-md"
                >
                  ✓
                </button>
              </div>
              {validaciones.telefono.resultado && (
                <p className={`text-sm mt-2 font-medium flex items-center gap-1 ${validaciones.telefono.resultado.valido ? 'text-green-600' : 'text-red-600'}`}>
                  {validaciones.telefono.resultado.valido ? '✅' : '❌'} {validaciones.telefono.resultado.mensaje}
                </p>
              )}
            </div>

            {/* Validar Precio */}
            <div className="p-4 border border-gray-200 rounded-lg bg-gradient-to-br from-amber-50 to-orange-50">
              <label className="block text-sm font-semibold mb-2 text-gray-700 flex items-center gap-2">
                <IconCurrencyDollar size={16} className="text-amber-500" />
                Precio (formato numérico)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={validaciones.precio.valor}
                  onChange={(e) => setValidaciones(prev => ({
                    ...prev,
                    precio: { valor: e.target.value, resultado: null }
                  }))}
                  placeholder="1234.56"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
                <button
                  onClick={validarPrecio}
                  className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all font-medium shadow-md"
                >
                  ✓
                </button>
              </div>
              {validaciones.precio.resultado && (
                <p className={`text-sm mt-2 font-medium flex items-center gap-1 ${validaciones.precio.resultado.valido ? 'text-green-600' : 'text-red-600'}`}>
                  {validaciones.precio.resultado.valido ? '✅' : '❌'} {validaciones.precio.resultado.mensaje}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Información adicional */}
        <div className="mt-8 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-200/50">
          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2 text-lg">
            <IconDatabase size={20} className="text-indigo-600" />
            📚 Elementos SQL Implementados
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="bg-white/70 rounded-lg p-4 shadow-sm">
              <p className="font-semibold text-indigo-700 mb-2 flex items-center gap-2">
                <IconCode size={16} />
                🔧 Funciones Oracle:
              </p>
              <ul className="list-disc list-inside text-gray-600 space-y-1 pl-2">
                <li>FN_CONTAR_MASCOTAS_CLIENTE</li>
                <li>FN_STOCK_PRODUCTO</li>
                <li>FN_CONTAR_PRODUCTOS</li>
              </ul>
            </div>
            <div className="bg-white/70 rounded-lg p-4 shadow-sm">
              <p className="font-semibold text-purple-700 mb-2 flex items-center gap-2">
                <IconShieldCheck size={16} />
                📝 Expresiones Regulares:
              </p>
              <ul className="list-disc list-inside text-gray-600 space-y-1 pl-2">
                <li>FN_VALIDAR_CEDULA</li>
                <li>FN_VALIDAR_EMAIL</li>
                <li>FN_VALIDAR_TELEFONO</li>
                <li>FN_VALIDAR_PRECIO</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EstadisticasPage;
