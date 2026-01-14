from flask import Blueprint, jsonify, request
from app.database.connection import execute_query, execute_non_query, test_connection
from app.services.auth_service import validar_usuario
from app.services.cliente_service import (
    obtener_todos_clientes,
    insertar_cliente,
    actualizar_cliente,
    eliminar_cliente,
    buscar_cliente_por_campo,
    contar_mascotas_cliente,
    validar_cedula_cliente,
    validar_email_cliente,
    validar_telefono_cliente
)
from app.services.producto_service import (
    obtener_todos_productos,
    insertar_producto,
    actualizar_producto,
    eliminar_producto,
    buscar_producto_por_campo,
    obtener_stock_producto,
    contar_productos_total,
    validar_precio_producto
)
from app.services.vacuna_service import (
    obtener_todas_vacunas,
    insertar_vacuna,
    actualizar_vacuna,
    eliminar_vacuna,
    buscar_vacuna_por_campo
)
from app.services.cita_service import (
    obtener_todas_citas,
    insertar_cita,
    actualizar_cita,
    eliminar_cita,
    buscar_cita_por_campo
)
from app.services.venta_service import (
    obtener_todas_ventas,
    insertar_venta,
    actualizar_venta,
    eliminar_venta,
    buscar_venta_por_campo
)
from app.services.detalle_venta_service import (
    obtener_todos_detalles,
    insertar_detalle,
    actualizar_detalle,
    eliminar_detalle,
    buscar_detalle_por_campo
)
from app.services.aplicacion_vacuna_service import (
    obtener_todas_aplicaciones,
    insertar_aplicacion,
    actualizar_aplicacion,
    eliminar_aplicacion,
    buscar_aplicacion_por_campo
)
from app.services.empleado_service import (
    obtener_todos_empleados,
    insertar_empleado,
    actualizar_empleado,
    eliminar_empleado,
    buscar_empleado_por_campo
)
from app.services.mascota_service import (
    obtener_todas_mascotas,
    insertar_mascota,
    actualizar_mascota,
    eliminar_mascota,
    buscar_mascota_por_campo
)

main_bp = Blueprint("main", __name__)

@main_bp.route("/saludo", methods=["GET"])
def saludo():
    return jsonify({"mensaje": "Hola desde Flask profesional!"})

# ==================== RUTA DE LOGIN CON VALIDACIÓN REAL ====================

@main_bp.route("/login", methods=["POST"])
def login():
    """
    Login con validación real usando el procedimiento almacenado SP_VALIDAR_USUARIO.
    Verifica las credenciales contra la base de datos Oracle.
    """
    try:
        data = request.get_json()
        username = data.get('username', '')
        password = data.get('password', '')
        
        # Validar que se envíen los campos
        if not username or not password:
            return jsonify({
                'success': False,
                'error': 'Usuario y contraseña son requeridos'
            }), 400
        
        # Validar usuario usando el procedimiento almacenado
        resultado = validar_usuario(username, password)
        
        if resultado['valido']:
            return jsonify({
                'success': True,
                'message': '¡Bienvenido a Veterinaria Patitas! 🐾',
                'user': {
                    'id': resultado['id_usuario'],
                    'username': username,
                    'role': 'admin'  # Por ahora todos son admin
                }
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': resultado['mensaje']
            }), 401
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Error del servidor: {str(e)}'
        }), 500

# ==================== RUTAS CRUD CLIENTES (USANDO ORACLE PACKAGES) ====================

@main_bp.route("/clientes", methods=["GET"])
def get_clientes():
    """
    Obtiene todos los clientes usando el procedimiento almacenado PKG_CLIENTE.SP_SELECT_CLIENTES.
    """
    try:
        clientes = obtener_todos_clientes()
        
        return jsonify({
            'success': True,
            'data': clientes,
            'total': len(clientes)
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@main_bp.route("/clientes", methods=["POST"])
def create_cliente():
    """
    Crea un nuevo cliente usando el procedimiento almacenado PKG_CLIENTE.SP_INSERT_CLIENTE.
    """
    try:
        data = request.get_json()
        
        # Validar campos requeridos
        cedula = data.get('cedula', '').strip()
        nombre = data.get('nombre', '').strip()
        apellido1 = data.get('apellido1', '').strip()
        
        if not cedula or not nombre or not apellido1:
            return jsonify({
                'success': False,
                'error': 'Cédula, nombre y primer apellido son requeridos'
            }), 400
        
        # Llamar al servicio
        resultado = insertar_cliente(
            cedula=cedula,
            nombre=nombre,
            apellido1=apellido1,
            apellido2=data.get('apellido2'),
            telefono=data.get('telefono'),
            correo=data.get('correo')
        )
        
        if resultado['exito']:
            return jsonify({
                'success': True,
                'message': resultado['mensaje']
            }), 201
        else:
            return jsonify({
                'success': False,
                'error': resultado['mensaje']
            }), 400
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@main_bp.route("/clientes/<int:id_cliente>", methods=["PUT"])
def update_cliente_route(id_cliente):
    """
    Actualiza un cliente usando el procedimiento almacenado PKG_CLIENTE.SP_UPDATE_CLIENTE.
    """
    try:
        data = request.get_json()
        
        # Validar campos requeridos
        cedula = data.get('cedula', '').strip()
        nombre = data.get('nombre', '').strip()
        apellido1 = data.get('apellido1', '').strip()
        
        if not cedula or not nombre or not apellido1:
            return jsonify({
                'success': False,
                'error': 'Cédula, nombre y primer apellido son requeridos'
            }), 400
        
        # Llamar al servicio
        resultado = actualizar_cliente(
            id_cliente=id_cliente,
            cedula=cedula,
            nombre=nombre,
            apellido1=apellido1,
            apellido2=data.get('apellido2'),
            telefono=data.get('telefono'),
            correo=data.get('correo')
        )
        
        if resultado['exito']:
            return jsonify({
                'success': True,
                'message': resultado['mensaje']
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': resultado['mensaje']
            }), 400
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@main_bp.route("/clientes/<int:id_cliente>", methods=["DELETE"])
def delete_cliente_route(id_cliente):
    """
    Elimina un cliente usando el procedimiento almacenado PKG_CLIENTE.SP_DELETE_CLIENTE.
    """
    try:
        resultado = eliminar_cliente(id_cliente)
        
        if resultado['exito']:
            return jsonify({
                'success': True,
                'message': resultado['mensaje']
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': resultado['mensaje']
            }), 400
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@main_bp.route("/clientes/buscar", methods=["GET"])
def buscar_clientes():
    """
    Busca clientes por un campo específico usando PKG_CLIENTE.SP_BUSCAR_CLIENTE_DINAMICO.
    ⚙️ SQL DINÁMICO: Búsqueda flexible por cualquier campo
    Parámetros query: campo (cedula, nombre, apellido1, correo, telefono) y valor
    """
    try:
        campo = request.args.get('campo', 'nombre')
        valor = request.args.get('valor', '')
        
        if not valor:
            return jsonify({
                'success': False,
                'error': 'El parámetro valor es requerido'
            }), 400
        
        clientes = buscar_cliente_por_campo(campo, valor)
        
        return jsonify({
            'success': True,
            'data': clientes,
            'total': len(clientes),
            'sql_package': 'PKG_CLIENTE.SP_BUSCAR_CLIENTE_DINAMICO',
            'tipo': 'SQL DINÁMICO'
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@main_bp.route("/clientes/<int:id_cliente>/mascotas/contar", methods=["GET"])
def contar_mascotas_de_cliente(id_cliente):
    """
    Cuenta las mascotas de un cliente específico.
    ⚙️ USANDO: PKG_CLIENTE.FN_CONTAR_MASCOTAS_CLIENTE (FUNCIÓN ORACLE)
    """
    try:
        resultado = contar_mascotas_cliente(id_cliente)
        
        if resultado['exito']:
            return jsonify({
                'success': True,
                'id_cliente': id_cliente,
                'cantidad_mascotas': resultado['cantidad'],
                'mensaje': resultado['mensaje'],
                'sql_function': 'PKG_CLIENTE.FN_CONTAR_MASCOTAS_CLIENTE'
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': resultado['mensaje']
            }), 400
            
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@main_bp.route("/clientes/validar/cedula", methods=["POST"])
def validar_cedula():
    """
    Valida el formato de una cédula costarricense.
    ⚙️ USANDO: PKG_CLIENTE.FN_VALIDAR_CEDULA (FUNCIÓN CON REGEX)
    """
    try:
        data = request.get_json()
        cedula = data.get('cedula', '')
        
        if not cedula:
            return jsonify({
                'success': False,
                'error': 'La cédula es requerida'
            }), 400
        
        resultado = validar_cedula_cliente(cedula)
        
        return jsonify({
            'success': resultado['exito'],
            'valida': resultado['valida'],
            'mensaje': resultado['mensaje'],
            'cedula': cedula,
            'sql_function': 'PKG_CLIENTE.FN_VALIDAR_CEDULA',
            'tipo': 'EXPRESIÓN REGULAR'
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@main_bp.route("/clientes/validar/email", methods=["POST"])
def validar_email():
    """
    Valida el formato de un email.
    ⚙️ USANDO: PKG_CLIENTE.FN_VALIDAR_EMAIL (FUNCIÓN CON REGEX)
    """
    try:
        data = request.get_json()
        email = data.get('email', '')
        
        if not email:
            return jsonify({
                'success': False,
                'error': 'El email es requerido'
            }), 400
        
        resultado = validar_email_cliente(email)
        
        return jsonify({
            'success': resultado['exito'],
            'valido': resultado['valido'],
            'mensaje': resultado['mensaje'],
            'email': email,
            'sql_function': 'PKG_CLIENTE.FN_VALIDAR_EMAIL',
            'tipo': 'EXPRESIÓN REGULAR'
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@main_bp.route("/clientes/validar/telefono", methods=["POST"])
def validar_telefono():
    """
    Valida el formato de un teléfono.
    ⚙️ USANDO: PKG_CLIENTE.FN_VALIDAR_TELEFONO (FUNCIÓN CON REGEX)
    """
    try:
        data = request.get_json()
        telefono = data.get('telefono', '')
        
        if not telefono:
            return jsonify({
                'success': False,
                'error': 'El teléfono es requerido'
            }), 400
        
        resultado = validar_telefono_cliente(telefono)
        
        return jsonify({
            'success': resultado['exito'],
            'valido': resultado['valido'],
            'mensaje': resultado['mensaje'],
            'telefono': telefono,
            'sql_function': 'PKG_CLIENTE.FN_VALIDAR_TELEFONO',
            'tipo': 'EXPRESIÓN REGULAR'
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ==================== RUTA DE PRUEBA DE CONEXIÓN ====================

@main_bp.route("/test-db", methods=["GET"])
def test_db():
    """
    Prueba la conexión a la base de datos Oracle.
    """
    try:
        if test_connection():
            return jsonify({
                'success': True,
                'message': '✅ Conexión exitosa a Oracle'
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': '❌ Error al conectar con Oracle'
            }), 500
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


# ==================== RUTAS CRUD PRODUCTOS (USANDO PKG_PRODUCTO) ====================

@main_bp.route("/productos", methods=["GET"])
def get_productos():
    """Obtiene todos los productos usando PKG_PRODUCTO.SP_SELECT_PRODUCTOS"""
    try:
        resultado = obtener_todos_productos()
        if resultado['success']:
            return jsonify(resultado), 200
        else:
            return jsonify(resultado), 500
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/productos", methods=["POST"])
def create_producto():
    """Crea un nuevo producto usando PKG_PRODUCTO.SP_INSERT_PRODUCTO"""
    try:
        data = request.get_json()
        nombre = data.get('nombre', '').strip()
        descripcion = data.get('descripcion', '').strip()
        precio = data.get('precio', 0)
        stock = data.get('stock', 0)
        
        if not nombre or precio <= 0:
            return jsonify({
                'success': False,
                'error': 'Nombre y precio son requeridos (precio > 0)'
            }), 400
        
        resultado = insertar_producto(nombre, descripcion, precio, stock)
        return jsonify(resultado), 201 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/productos/<int:id_producto>", methods=["PUT"])
def update_producto(id_producto):
    """Actualiza un producto usando PKG_PRODUCTO.SP_UPDATE_PRODUCTO"""
    try:
        data = request.get_json()
        nombre = data.get('nombre', '').strip()
        descripcion = data.get('descripcion', '').strip()
        precio = data.get('precio', 0)
        stock = data.get('stock', 0)
        
        if not nombre or precio <= 0:
            return jsonify({
                'success': False,
                'error': 'Nombre y precio son requeridos (precio > 0)'
            }), 400
        
        resultado = actualizar_producto(id_producto, nombre, descripcion, precio, stock)
        return jsonify(resultado), 200 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/productos/<int:id_producto>", methods=["DELETE"])
def delete_producto(id_producto):
    """Elimina un producto usando PKG_PRODUCTO.SP_DELETE_PRODUCTO"""
    try:
        resultado = eliminar_producto(id_producto)
        return jsonify(resultado), 200 if resultado['success'] else 400
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/productos/buscar", methods=["GET"])
def buscar_productos():
    """
    Busca productos por campo usando PKG_PRODUCTO.SP_BUSCAR_PRODUCTO_DINAMICO
    ⚙️ SQL DINÁMICO: Búsqueda flexible por nombre o descripción
    """
    try:
        campo = request.args.get('campo', 'nombre')
        valor = request.args.get('valor', '')
        
        if not valor:
            return jsonify({'success': False, 'error': 'El parámetro valor es requerido'}), 400
        
        resultado = buscar_producto_por_campo(campo, valor)
        
        if resultado['success']:
            resultado['sql_package'] = 'PKG_PRODUCTO.SP_BUSCAR_PRODUCTO_DINAMICO'
            resultado['tipo'] = 'SQL DINÁMICO'
        
        return jsonify(resultado), 200 if resultado['success'] else 500
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/productos/<int:id_producto>/stock", methods=["GET"])
def get_stock_producto(id_producto):
    """
    Obtiene el stock de un producto específico.
    ⚙️ USANDO: PKG_PRODUCTO.FN_STOCK_PRODUCTO (FUNCIÓN ORACLE)
    """
    try:
        resultado = obtener_stock_producto(id_producto)
        
        if resultado['success']:
            resultado['sql_function'] = 'PKG_PRODUCTO.FN_STOCK_PRODUCTO'
            resultado['id_producto'] = id_producto
        
        return jsonify(resultado), 200 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/productos/estadisticas/total", methods=["GET"])
def get_total_productos():
    """
    Obtiene el total de productos en el sistema.
    ⚙️ USANDO: PKG_PRODUCTO.FN_CONTAR_PRODUCTOS (FUNCIÓN ORACLE)
    """
    try:
        resultado = contar_productos_total()
        
        if resultado['success']:
            resultado['sql_function'] = 'PKG_PRODUCTO.FN_CONTAR_PRODUCTOS'
        
        return jsonify(resultado), 200 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/productos/validar/precio", methods=["POST"])
def validar_precio():
    """
    Valida el formato de un precio.
    ⚙️ USANDO: PKG_PRODUCTO.FN_VALIDAR_PRECIO (FUNCIÓN CON REGEX)
    """
    try:
        data = request.get_json()
        precio = data.get('precio', '')
        
        if not precio:
            return jsonify({
                'success': False,
                'error': 'El precio es requerido'
            }), 400
        
        resultado = validar_precio_producto(precio)
        
        if resultado['success']:
            resultado['precio'] = precio
            resultado['sql_function'] = 'PKG_PRODUCTO.FN_VALIDAR_PRECIO'
            resultado['tipo'] = 'EXPRESIÓN REGULAR'
        
        return jsonify(resultado), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


# ==================== RUTAS CRUD VACUNAS (USANDO PKG_VACUNA) ====================

@main_bp.route("/vacunas", methods=["GET"])
def get_vacunas():
    """Obtiene todas las vacunas usando PKG_VACUNA.SP_SELECT_VACUNAS"""
    try:
        resultado = obtener_todas_vacunas()
        if resultado['success']:
            return jsonify(resultado), 200
        else:
            return jsonify(resultado), 500
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/vacunas", methods=["POST"])
def create_vacuna():
    """Crea una nueva vacuna usando PKG_VACUNA.SP_INSERT_VACUNA"""
    try:
        data = request.get_json()
        nombre = data.get('nombre', '').strip()
        descripcion = data.get('descripcion', '').strip()
        
        if not nombre:
            return jsonify({
                'success': False,
                'error': 'El nombre es requerido'
            }), 400
        
        resultado = insertar_vacuna(nombre, descripcion)
        return jsonify(resultado), 201 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/vacunas/<int:id_vacuna>", methods=["PUT"])
def update_vacuna(id_vacuna):
    """Actualiza una vacuna usando PKG_VACUNA.SP_UPDATE_VACUNA"""
    try:
        data = request.get_json()
        nombre = data.get('nombre', '').strip()
        descripcion = data.get('descripcion', '').strip()
        
        if not nombre:
            return jsonify({
                'success': False,
                'error': 'El nombre es requerido'
            }), 400
        
        resultado = actualizar_vacuna(id_vacuna, nombre, descripcion)
        return jsonify(resultado), 200 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/vacunas/<int:id_vacuna>", methods=["DELETE"])
def delete_vacuna(id_vacuna):
    """Elimina una vacuna usando PKG_VACUNA.SP_DELETE_VACUNA"""
    try:
        resultado = eliminar_vacuna(id_vacuna)
        return jsonify(resultado), 200 if resultado['success'] else 400
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/vacunas/buscar", methods=["GET"])
def buscar_vacunas():
    """Busca vacunas por campo usando PKG_VACUNA.SP_BUSCAR_VACUNA_DINAMICO"""
    try:
        campo = request.args.get('campo', 'nombre')
        valor = request.args.get('valor', '')
        
        if not valor:
            return jsonify({'success': False, 'error': 'El parámetro valor es requerido'}), 400
        
        resultado = buscar_vacuna_por_campo(campo, valor)
        return jsonify(resultado), 200 if resultado['success'] else 500
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


# ==================== RUTAS CRUD CITAS (USANDO PKG_CITA) ====================

@main_bp.route("/citas", methods=["GET"])
def get_citas():
    """Obtiene todas las citas usando PKG_CITA.SP_SELECT_CITAS"""
    try:
        resultado = obtener_todas_citas()
        if resultado['success']:
            return jsonify(resultado), 200
        else:
            return jsonify(resultado), 500
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/citas", methods=["POST"])
def create_cita():
    """Crea una nueva cita usando PKG_CITA.SP_INSERT_CITA"""
    try:
        data = request.get_json()
        fecha = data.get('fecha')
        hora = data.get('hora')
        estado = data.get('estado', 'PROGRAMADA')
        id_mascota = data.get('id_mascota')
        id_empleado = data.get('id_empleado')
        
        if not fecha or not hora or not id_mascota or not id_empleado:
            return jsonify({
                'success': False,
                'error': 'Fecha, hora, mascota y empleado son requeridos'
            }), 400
        
        resultado = insertar_cita(fecha, hora, estado, id_mascota, id_empleado)
        return jsonify(resultado), 201 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/citas/<int:id_cita>", methods=["PUT"])
def update_cita(id_cita):
    """Actualiza una cita usando PKG_CITA.SP_UPDATE_CITA"""
    try:
        data = request.get_json()
        fecha = data.get('fecha')
        hora = data.get('hora')
        estado = data.get('estado', 'PROGRAMADA')
        id_mascota = data.get('id_mascota')
        id_empleado = data.get('id_empleado')
        
        if not fecha or not hora or not id_mascota or not id_empleado:
            return jsonify({
                'success': False,
                'error': 'Fecha, hora, mascota y empleado son requeridos'
            }), 400
        
        resultado = actualizar_cita(id_cita, fecha, hora, estado, id_mascota, id_empleado)
        return jsonify(resultado), 200 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/citas/<int:id_cita>", methods=["DELETE"])
def delete_cita(id_cita):
    """Elimina una cita usando PKG_CITA.SP_DELETE_CITA"""
    try:
        resultado = eliminar_cita(id_cita)
        return jsonify(resultado), 200 if resultado['success'] else 400
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/citas/buscar", methods=["GET"])
def buscar_citas():
    """Busca citas por campo usando PKG_CITA.SP_BUSCAR_CITA_DINAMICO"""
    try:
        campo = request.args.get('campo', 'estado')
        valor = request.args.get('valor', '')
        
        if not valor:
            return jsonify({'success': False, 'error': 'El parámetro valor es requerido'}), 400
        
        resultado = buscar_cita_por_campo(campo, valor)
        return jsonify(resultado), 200 if resultado['success'] else 500
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


# ============================================
# RUTAS PARA VENTAS (PKG_VENTAS)
# ============================================

@main_bp.route("/ventas", methods=["GET"])
def get_ventas():
    """Obtiene todas las ventas usando PKG_VENTAS.SP_SELECT_VENTAS"""
    try:
        resultado = obtener_todas_ventas()
        return jsonify(resultado), 200 if resultado['success'] else 500
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/ventas", methods=["POST"])
def create_venta():
    """Crea una nueva venta usando PKG_VENTAS.SP_INSERT_VENTA"""
    try:
        data = request.json
        fecha = data.get('fecha')
        hora = data.get('hora')
        total = data.get('total')
        id_cliente = data.get('id_cliente')
        id_empleado = data.get('id_empleado')
        
        if not all([fecha, hora, total, id_cliente, id_empleado]):
            return jsonify({
                'success': False,
                'error': 'Todos los campos son requeridos'
            }), 400
        
        resultado = insertar_venta(fecha, hora, total, id_cliente, id_empleado)
        return jsonify(resultado), 201 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/ventas/<int:id_venta>", methods=["PUT"])
def update_venta(id_venta):
    """Actualiza una venta usando PKG_VENTAS.SP_UPDATE_VENTA"""
    try:
        data = request.json
        fecha = data.get('fecha')
        hora = data.get('hora')
        total = data.get('total')
        id_cliente = data.get('id_cliente')
        id_empleado = data.get('id_empleado')
        
        if not all([fecha, hora, total, id_cliente, id_empleado]):
            return jsonify({
                'success': False,
                'error': 'Todos los campos son requeridos'
            }), 400
        
        resultado = actualizar_venta(id_venta, fecha, hora, total, id_cliente, id_empleado)
        return jsonify(resultado), 200 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/ventas/<int:id_venta>", methods=["DELETE"])
def delete_venta(id_venta):
    """Elimina una venta usando PKG_VENTAS.SP_DELETE_VENTA"""
    try:
        resultado = eliminar_venta(id_venta)
        return jsonify(resultado), 200 if resultado['success'] else 400
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/ventas/buscar", methods=["GET"])
def buscar_ventas():
    """Busca ventas por texto usando PKG_VENTAS.SP_BUSCAR_VENTAS"""
    try:
        texto = request.args.get('texto', '')
        
        if not texto:
            return jsonify({'success': False, 'error': 'El parámetro texto es requerido'}), 400
        
        resultado = buscar_venta_por_campo(texto)
        return jsonify(resultado), 200 if resultado['success'] else 500
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


# ============================================
# RUTAS PARA DETALLE VENTA (PKG_DETALLE_VENTA)
# ============================================

@main_bp.route("/detalles_venta", methods=["GET"])
def get_detalles():
    """Obtiene todos los detalles de venta usando PKG_DETALLE_VENTA.SP_SELECT_DETALLES"""
    try:
        resultado = obtener_todos_detalles()
        return jsonify(resultado), 200 if resultado['success'] else 500
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/detalles_venta", methods=["POST"])
def create_detalle():
    """Crea un nuevo detalle de venta usando PKG_DETALLE_VENTA.SP_INSERT_DETALLE"""
    try:
        data = request.json
        cantidad = data.get('cantidad')
        precio_unitario = data.get('precio_unitario')
        subtotal = data.get('subtotal')
        id_venta = data.get('id_venta')
        id_producto = data.get('id_producto')
        
        if not all([cantidad, precio_unitario, subtotal, id_venta, id_producto]):
            return jsonify({
                'success': False,
                'error': 'Todos los campos son requeridos'
            }), 400
        
        resultado = insertar_detalle(cantidad, precio_unitario, subtotal, id_venta, id_producto)
        return jsonify(resultado), 201 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/detalles_venta/<int:id_detalle>", methods=["PUT"])
def update_detalle(id_detalle):
    """Actualiza un detalle de venta usando PKG_DETALLE_VENTA.SP_UPDATE_DETALLE"""
    try:
        data = request.json
        cantidad = data.get('cantidad')
        precio_unitario = data.get('precio_unitario')
        subtotal = data.get('subtotal')
        id_venta = data.get('id_venta')
        id_producto = data.get('id_producto')
        
        if not all([cantidad, precio_unitario, subtotal, id_venta, id_producto]):
            return jsonify({
                'success': False,
                'error': 'Todos los campos son requeridos'
            }), 400
        
        resultado = actualizar_detalle(id_detalle, cantidad, precio_unitario, subtotal, id_venta, id_producto)
        return jsonify(resultado), 200 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/detalles_venta/<int:id_detalle>", methods=["DELETE"])
def delete_detalle(id_detalle):
    """Elimina un detalle de venta usando PKG_DETALLE_VENTA.SP_DELETE_DETALLE"""
    try:
        resultado = eliminar_detalle(id_detalle)
        return jsonify(resultado), 200 if resultado['success'] else 400
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/detalles_venta/buscar", methods=["GET"])
def buscar_detalles():
    """Busca detalles de venta por texto usando PKG_DETALLE_VENTA.SP_BUSCAR_DETALLES"""
    try:
        texto = request.args.get('texto', '')
        
        if not texto:
            return jsonify({'success': False, 'error': 'El parámetro texto es requerido'}), 400
        
        resultado = buscar_detalle_por_campo(texto)
        return jsonify(resultado), 200 if resultado['success'] else 500
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


# ============================================
# RUTAS PARA APLICACIÓN VACUNA (PKG_APLICACION_VACUNA)
# ============================================

@main_bp.route("/aplicaciones_vacuna", methods=["GET"])
def get_aplicaciones():
    """Obtiene todas las aplicaciones de vacunas usando PKG_APLICACION_VACUNA.SP_SELECT_APLICACIONES"""
    try:
        resultado = obtener_todas_aplicaciones()
        return jsonify(resultado), 200 if resultado['success'] else 500
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/aplicaciones_vacuna", methods=["POST"])
def create_aplicacion():
    """Crea una nueva aplicación de vacuna usando PKG_APLICACION_VACUNA.SP_INSERT_APLICACION"""
    try:
        data = request.json
        fecha = data.get('fecha')
        lote = data.get('lote')
        proximo_refuerzo = data.get('proximo_refuerzo')
        id_mascota = data.get('id_mascota')
        id_vacuna = data.get('id_vacuna')
        id_empleado = data.get('id_empleado')
        
        if not all([fecha, lote, id_mascota, id_vacuna, id_empleado]):
            return jsonify({
                'success': False,
                'error': 'Fecha, lote, id_mascota, id_vacuna y id_empleado son requeridos'
            }), 400
        
        resultado = insertar_aplicacion(fecha, lote, proximo_refuerzo, id_mascota, id_vacuna, id_empleado)
        return jsonify(resultado), 201 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/aplicaciones_vacuna/<int:id_aplicacion>", methods=["PUT"])
def update_aplicacion(id_aplicacion):
    """Actualiza una aplicación de vacuna usando PKG_APLICACION_VACUNA.SP_UPDATE_APLICACION"""
    try:
        data = request.json
        fecha = data.get('fecha')
        lote = data.get('lote')
        proximo_refuerzo = data.get('proximo_refuerzo')
        id_mascota = data.get('id_mascota')
        id_vacuna = data.get('id_vacuna')
        id_empleado = data.get('id_empleado')
        
        if not all([fecha, lote, id_mascota, id_vacuna, id_empleado]):
            return jsonify({
                'success': False,
                'error': 'Fecha, lote, id_mascota, id_vacuna y id_empleado son requeridos'
            }), 400
        
        resultado = actualizar_aplicacion(id_aplicacion, fecha, lote, proximo_refuerzo, id_mascota, id_vacuna, id_empleado)
        return jsonify(resultado), 200 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/aplicaciones_vacuna/<int:id_aplicacion>", methods=["DELETE"])
def delete_aplicacion(id_aplicacion):
    """Elimina una aplicación de vacuna usando PKG_APLICACION_VACUNA.SP_DELETE_APLICACION"""
    try:
        resultado = eliminar_aplicacion(id_aplicacion)
        return jsonify(resultado), 200 if resultado['success'] else 400
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/aplicaciones_vacuna/buscar", methods=["GET"])
def buscar_aplicaciones():
    """Busca aplicaciones de vacunas por texto usando PKG_APLICACION_VACUNA.SP_BUSCAR_APLICACIONES"""
    try:
        texto = request.args.get('texto', '')
        
        if not texto:
            return jsonify({'success': False, 'error': 'El parámetro texto es requerido'}), 400
        
        resultado = buscar_aplicacion_por_campo(texto)
        return jsonify(resultado), 200 if resultado['success'] else 500
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


# =============================================================================
# RUTAS PARA EMPLEADOS
# =============================================================================

@main_bp.route("/empleados", methods=["GET"])
def get_empleados():
    """Obtiene todos los empleados usando PKG_EMPLEADOS.SP_SELECT_EMPLEADOS"""
    try:
        resultado = obtener_todos_empleados()
        return jsonify(resultado), 200 if resultado['success'] else 500
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/empleados", methods=["POST"])
def create_empleado():
    """Inserta un nuevo empleado usando PKG_EMPLEADOS.SP_INSERT_EMPLEADO"""
    try:
        data = request.get_json()
        
        # Validar campos requeridos
        if not all(k in data for k in ['cedula', 'nombre', 'apellido1', 'apellido2', 'telefono', 'rol']):
            return jsonify({'success': False, 'error': 'Faltan campos requeridos'}), 400
        
        resultado = insertar_empleado(
            data['cedula'],
            data['nombre'],
            data['apellido1'],
            data['apellido2'],
            data['telefono'],
            data['rol']
        )
        return jsonify(resultado), 200 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/empleados/<int:id_empleado>", methods=["PUT"])
def update_empleado(id_empleado):
    """Actualiza un empleado usando PKG_EMPLEADOS.SP_UPDATE_EMPLEADO"""
    try:
        data = request.get_json()
        
        # Validar campos requeridos
        if not all(k in data for k in ['cedula', 'nombre', 'apellido1', 'apellido2', 'telefono', 'rol']):
            return jsonify({'success': False, 'error': 'Faltan campos requeridos'}), 400
        
        resultado = actualizar_empleado(
            id_empleado,
            data['cedula'],
            data['nombre'],
            data['apellido1'],
            data['apellido2'],
            data['telefono'],
            data['rol']
        )
        return jsonify(resultado), 200 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/empleados/<int:id_empleado>", methods=["DELETE"])
def delete_empleado(id_empleado):
    """Elimina un empleado usando PKG_EMPLEADOS.SP_DELETE_EMPLEADO"""
    try:
        resultado = eliminar_empleado(id_empleado)
        return jsonify(resultado), 200 if resultado['success'] else 400
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/empleados/buscar", methods=["GET"])
def buscar_empleados():
    """Busca empleados por criterio y valor usando PKG_EMPLEADOS.SP_BUSCAR_EMPLEADOS"""
    try:
        criterio = request.args.get('criterio', '')
        valor = request.args.get('valor', '')
        
        if not criterio or not valor:
            return jsonify({'success': False, 'error': 'Los parámetros criterio y valor son requeridos'}), 400
        
        resultado = buscar_empleado_por_campo(criterio, valor)
        return jsonify(resultado), 200 if resultado['success'] else 500
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


# =============================================================================
# RUTAS PARA MASCOTAS
# =============================================================================

@main_bp.route("/mascotas", methods=["GET"])
def get_mascotas():
    """Obtiene todas las mascotas usando PKG_MASCOTAS.SP_SELECT_MASCOTAS"""
    try:
        resultado = obtener_todas_mascotas()
        return jsonify(resultado), 200 if resultado['success'] else 500
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/mascotas", methods=["POST"])
def create_mascota():
    """Inserta una nueva mascota usando PKG_MASCOTAS.SP_INSERT_MASCOTA"""
    try:
        data = request.get_json()
        
        # Validar campos requeridos
        if not all(k in data for k in ['nombre', 'especie', 'raza', 'peso', 'id_cliente']):
            return jsonify({'success': False, 'error': 'Faltan campos requeridos'}), 400
        
        resultado = insertar_mascota(
            data['nombre'],
            data['especie'],
            data['raza'],
            float(data['peso']),
            int(data['id_cliente'])
        )
        return jsonify(resultado), 200 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/mascotas/<int:id_mascota>", methods=["PUT"])
def update_mascota(id_mascota):
    """Actualiza una mascota usando PKG_MASCOTAS.SP_UPDATE_MASCOTA"""
    try:
        data = request.get_json()
        
        # Validar campos requeridos
        if not all(k in data for k in ['nombre', 'especie', 'raza', 'peso', 'id_cliente']):
            return jsonify({'success': False, 'error': 'Faltan campos requeridos'}), 400
        
        resultado = actualizar_mascota(
            id_mascota,
            data['nombre'],
            data['especie'],
            data['raza'],
            float(data['peso']),
            int(data['id_cliente'])
        )
        return jsonify(resultado), 200 if resultado['success'] else 400
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/mascotas/<int:id_mascota>", methods=["DELETE"])
def delete_mascota(id_mascota):
    """Elimina una mascota usando PKG_MASCOTAS.SP_DELETE_MASCOTA"""
    try:
        resultado = eliminar_mascota(id_mascota)
        return jsonify(resultado), 200 if resultado['success'] else 400
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@main_bp.route("/mascotas/buscar", methods=["GET"])
def buscar_mascotas():
    """Busca mascotas por criterio y valor usando PKG_MASCOTAS.SP_BUSCAR_MASCOTAS"""
    try:
        criterio = request.args.get('criterio', '')
        valor = request.args.get('valor', '')
        
        if not criterio or not valor:
            return jsonify({'success': False, 'error': 'Los parámetros criterio y valor son requeridos'}), 400
        
        resultado = buscar_mascota_por_campo(criterio, valor)
        return jsonify(resultado), 200 if resultado['success'] else 500
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
