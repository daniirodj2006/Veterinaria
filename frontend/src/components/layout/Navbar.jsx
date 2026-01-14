export default function Navbar() {
  return (
    <nav className="bg-indigo-600 text-white px-8 py-4 flex justify-between items-center shadow-md">
      <h1 className="text-2xl font-bold tracking-wide">Veterinaria Patitas</h1>
      <ul className="flex space-x-6">
        <li><a href="/" className="hover:text-indigo-200 transition">Inicio</a></li>
        <li><a href="/users" className="hover:text-indigo-200 transition">Clientes</a></li>
        <li><a href="/productos" className="hover:text-indigo-200 transition">Productos</a></li>
        <li><a href="/vacunas" className="hover:text-indigo-200 transition">Vacunas</a></li>
        <li><a href="/citas" className="hover:text-indigo-200 transition">Citas</a></li>
        <li><a href="/estadisticas" className="hover:text-indigo-200 transition">📊 Estadísticas</a></li>
        <li><a href="/login" className="hover:text-indigo-200 transition">Login</a></li>
      </ul>
    </nav>
  );
}
