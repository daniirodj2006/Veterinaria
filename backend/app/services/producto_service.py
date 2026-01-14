"""
Servicio para gestión de Productos usando PKG_PRODUCTO de Oracle
Incluye operaciones CRUD y búsqueda dinámica
"""
import cx_Oracle
from app.database.connection import get_connection, close_connection


def obtener_todos_productos():
    """Obtiene todos los productos usando PKG_PRODUCTO.SP_SELECT_PRODUCTOS"""
    connection = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Variable para recibir el cursor de resultados
        result_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_PRODUCTO.SP_SELECT_PRODUCTOS', [result_cursor])
        
        # Obtener los resultados del cursor
        productos = []
        for row in result_cursor.getvalue():
            productos.append({
                'id': row[0],
                'nombre': row[1],
                'descripcion': row[2],
                'precio': float(row[3]) if row[3] else 0,
                'stock': row[4] if row[4] else 0
            })
        
        return {'success': True, 'data': productos}
        
    except cx_Oracle.Error as error:
        print(f"Error al obtener productos: {error}")
        return {'success': False, 'error': str(error)}
    finally:
        if connection:
            close_connection(connection)


def insertar_producto(nombre, descripcion, precio, stock):
    """Inserta un nuevo producto usando PKG_PRODUCTO.SP_INSERT_PRODUCTO"""
    connection = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_PRODUCTO.SP_INSERT_PRODUCTO', 
                       [nombre, descripcion, precio, stock])
        
        connection.commit()
        return {'success': True, 'message': 'Producto creado exitosamente'}
        
    except cx_Oracle.Error as error:
        print(f"Error al insertar producto: {error}")
        if connection:
            connection.rollback()
        return {'success': False, 'error': str(error)}
    finally:
        if connection:
            close_connection(connection)


def actualizar_producto(id_producto, nombre, descripcion, precio, stock):
    """Actualiza un producto usando PKG_PRODUCTO.SP_UPDATE_PRODUCTO"""
    connection = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_PRODUCTO.SP_UPDATE_PRODUCTO',
                       [id_producto, nombre, descripcion, precio, stock])
        
        connection.commit()
        return {'success': True, 'message': 'Producto actualizado exitosamente'}
        
    except cx_Oracle.Error as error:
        print(f"Error al actualizar producto: {error}")
        if connection:
            connection.rollback()
        return {'success': False, 'error': str(error)}
    finally:
        if connection:
            close_connection(connection)


def eliminar_producto(id_producto):
    """Elimina un producto usando PKG_PRODUCTO.SP_DELETE_PRODUCTO"""
    connection = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_PRODUCTO.SP_DELETE_PRODUCTO', [id_producto])
        
        connection.commit()
        return {'success': True, 'message': 'Producto eliminado exitosamente'}
        
    except cx_Oracle.Error as error:
        print(f"Error al eliminar producto: {error}")
        if connection:
            connection.rollback()
        return {'success': False, 'error': str(error)}
    finally:
        if connection:
            close_connection(connection)


def buscar_producto_por_campo(campo, valor):
    """Busca productos por campo usando PKG_PRODUCTO.SP_BUSCAR_PRODUCTO_DINAMICO"""
    connection = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Variable para recibir el cursor de resultados
        result_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_PRODUCTO.SP_BUSCAR_PRODUCTO_DINAMICO',
                       [campo, valor, result_cursor])
        
        # Obtener los resultados del cursor
        productos = []
        for row in result_cursor.getvalue():
            productos.append({
                'id': row[0],
                'nombre': row[1],
                'descripcion': row[2],
                'precio': float(row[3]) if row[3] else 0,
                'stock': row[4] if row[4] else 0
            })
        
        return {'success': True, 'data': productos}
        
    except cx_Oracle.Error as error:
        print(f"Error al buscar producto: {error}")
        return {'success': False, 'error': str(error)}
    finally:
        if connection:
            close_connection(connection)


def obtener_stock_producto(id_producto):
    """
    Obtiene el stock de un producto específico.
    ⚙️ USANDO: PKG_PRODUCTO.FN_STOCK_PRODUCTO (FUNCIÓN ORACLE)
    
    Args:
        id_producto (int): ID del producto
        
    Returns:
        dict: Resultado con el stock del producto
    """
    connection = None
    cursor = None
    
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Llamar a la función de Oracle
        stock = cursor.callfunc(
            'PKG_PRODUCTO.FN_STOCK_PRODUCTO',
            cx_Oracle.NUMBER,
            [id_producto]
        )
        
        return {
            'success': True,
            'stock': int(stock),
            'mensaje': f'Stock disponible: {int(stock)} unidades'
        }
        
    except cx_Oracle.Error as error:
        print(f"Error obteniendo stock: {error}")
        return {
            'success': False,
            'stock': 0,
            'error': str(error)
        }
    finally:
        if cursor:
            cursor.close()
        if connection:
            close_connection(connection)


def contar_productos_total():
    """
    Cuenta el total de productos en el sistema.
    ⚙️ USANDO: PKG_PRODUCTO.FN_CONTAR_PRODUCTOS (FUNCIÓN ORACLE)
    
    Returns:
        dict: Resultado con el conteo total
    """
    connection = None
    cursor = None
    
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Llamar a la función de Oracle
        total = cursor.callfunc(
            'PKG_PRODUCTO.FN_CONTAR_PRODUCTOS',
            cx_Oracle.NUMBER,
            []
        )
        
        return {
            'success': True,
            'total': int(total),
            'mensaje': f'Total de productos: {int(total)}'
        }
        
    except cx_Oracle.Error as error:
        print(f"Error contando productos: {error}")
        return {
            'success': False,
            'total': 0,
            'error': str(error)
        }
    finally:
        if cursor:
            cursor.close()
        if connection:
            close_connection(connection)


def validar_precio_producto(precio):
    """
    Valida el formato de un precio usando expresiones regulares.
    ⚙️ USANDO: PKG_PRODUCTO.FN_VALIDAR_PRECIO (FUNCIÓN CON REGEX)
    
    Args:
        precio (str): Precio a validar
        
    Returns:
        dict: Resultado de la validación
    """
    connection = None
    cursor = None
    
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Llamar a la función de validación
        es_valido = cursor.callfunc(
            'PKG_PRODUCTO.FN_VALIDAR_PRECIO',
            cx_Oracle.NUMBER,
            [str(precio)]
        )
        
        return {
            'success': True,
            'valido': es_valido == 1,
            'mensaje': 'Precio válido' if es_valido == 1 else 'Formato de precio inválido'
        }
        
    except cx_Oracle.Error as error:
        print(f"Error validando precio: {error}")
        return {
            'success': False,
            'valido': False,
            'error': str(error)
        }
    finally:
        if cursor:
            cursor.close()
        if connection:
            close_connection(connection)
