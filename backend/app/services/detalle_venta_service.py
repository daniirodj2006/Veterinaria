"""
Servicio para manejar operaciones de Detalle Venta usando PKG_DETALLE_VENTA de Oracle
"""
import cx_Oracle
from app.database.connection import get_connection

def obtener_todos_detalles():
    """
    Obtiene todos los detalles de venta usando PKG_DETALLE_VENTA.SP_SELECT_DETALLES
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        result_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_DETALLE_VENTA.SP_SELECT_DETALLES', [result_cursor])
        
        # Obtener los resultados
        detalles = []
        for row in result_cursor.getvalue():
            detalles.append({
                'id': row[0],
                'cantidad': int(row[1]) if row[1] else 0,
                'precio_unitario': float(row[2]) if row[2] else 0.0,
                'subtotal': float(row[3]) if row[3] else 0.0,
                'id_venta': row[4],
                'id_producto': row[5]
            })
        
        cursor.close()
        connection.close()
        
        return {'success': True, 'data': detalles}
    
    except cx_Oracle.Error as error:
        print(f"Error al obtener detalles de venta: {error}")
        if connection:
            connection.close()
        return {'success': False, 'error': str(error)}

def insertar_detalle(cantidad, precio_unitario, subtotal, id_venta, id_producto):
    """
    Inserta un nuevo detalle de venta usando PKG_DETALLE_VENTA.SP_INSERT_DETALLE
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_DETALLE_VENTA.SP_INSERT_DETALLE', [
            cantidad, precio_unitario, subtotal, id_venta, id_producto, mensaje
        ])
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return {'success': True, 'message': mensaje.getvalue()}
    
    except cx_Oracle.Error as error:
        print(f"Error al insertar detalle de venta: {error}")
        if connection:
            connection.rollback()
            connection.close()
        return {'success': False, 'error': str(error)}

def actualizar_detalle(id_detalle, cantidad, precio_unitario, subtotal, id_venta, id_producto):
    """
    Actualiza un detalle de venta existente usando PKG_DETALLE_VENTA.SP_UPDATE_DETALLE
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_DETALLE_VENTA.SP_UPDATE_DETALLE', [
            id_detalle, cantidad, precio_unitario, subtotal, id_venta, id_producto, mensaje
        ])
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return {'success': True, 'message': mensaje.getvalue()}
    
    except cx_Oracle.Error as error:
        print(f"Error al actualizar detalle de venta: {error}")
        if connection:
            connection.rollback()
            connection.close()
        return {'success': False, 'error': str(error)}

def eliminar_detalle(id_detalle):
    """
    Elimina un detalle de venta usando PKG_DETALLE_VENTA.SP_DELETE_DETALLE
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_DETALLE_VENTA.SP_DELETE_DETALLE', [id_detalle, mensaje])
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return {'success': True, 'message': mensaje.getvalue()}
    
    except cx_Oracle.Error as error:
        print(f"Error al eliminar detalle de venta: {error}")
        if connection:
            connection.rollback()
            connection.close()
        return {'success': False, 'error': str(error)}

def buscar_detalle_por_campo(texto):
    """
    Busca detalles de venta por texto usando PKG_DETALLE_VENTA.SP_BUSCAR_DETALLES
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        result_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_DETALLE_VENTA.SP_BUSCAR_DETALLES', [texto, result_cursor])
        
        # Obtener los resultados
        detalles = []
        for row in result_cursor.getvalue():
            detalles.append({
                'id': row[0],
                'cantidad': int(row[1]) if row[1] else 0,
                'precio_unitario': float(row[2]) if row[2] else 0.0,
                'subtotal': float(row[3]) if row[3] else 0.0,
                'id_venta': row[4],
                'id_producto': row[5]
            })
        
        cursor.close()
        connection.close()
        
        return {'success': True, 'data': detalles}
    
    except cx_Oracle.Error as error:
        print(f"Error al buscar detalles de venta: {error}")
        if connection:
            connection.close()
        return {'success': False, 'error': str(error)}
