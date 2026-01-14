import { Routes, Route, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import UsersPage from "./pages/UsersPage";
import ProductosPage from "./pages/ProductosPage";
import VacunasPage from "./pages/VacunasPage";
import CitasPage from "./pages/CitasPage";
import VentasPage from "./pages/VentasPage";
import AplicacionVacunaPage from "./pages/AplicacionVacunaPage";
import EmpleadosPage from "./pages/EmpleadosPage";
import MascotasPage from "./pages/MascotasPage";
import EstadisticasPage from "./pages/EstadisticasPage";

function App() {
  // Verificar si el usuario está autenticado desde localStorage
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';

  return (
    <Routes>
      <Route 
        path="/" 
        element={isAuthenticated ? <HomePage /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/login" 
        element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" />} 
      />
      <Route 
        path="/users" 
        element={isAuthenticated ? <UsersPage /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/productos" 
        element={isAuthenticated ? <ProductosPage /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/vacunas" 
        element={isAuthenticated ? <VacunasPage /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/citas" 
        element={isAuthenticated ? <CitasPage /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/ventas" 
        element={isAuthenticated ? <VentasPage /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/aplicaciones" 
        element={isAuthenticated ? <AplicacionVacunaPage /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/empleados" 
        element={isAuthenticated ? <EmpleadosPage /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/mascotas" 
        element={isAuthenticated ? <MascotasPage /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/estadisticas" 
        element={isAuthenticated ? <EstadisticasPage /> : <Navigate to="/login" />} 
      />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
