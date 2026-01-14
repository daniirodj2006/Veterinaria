"""
Servicio para manejar operaciones de Ventas usando PKG_VENTAS de Oracle
"""
import cx_Oracle
from app.database.connection import get_connection

def obtener_todas_ventas():
    """
    Obtiene todas las ventas usando PKG_VENTAS.SP_SELECT_VENTAS
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        result_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_VENTAS.SP_SELECT_VENTAS', [result_cursor])
        
        # Obtener los resultados
        ventas = []
        for row in result_cursor.getvalue():
            ventas.append({
                'id': row[0],
                'fecha': row[1].strftime('%Y-%m-%d') if row[1] else None,
                'hora': row[2],
                'total': float(row[3]) if row[3] else 0.0,
                'id_cliente': row[4],
                'id_empleado': row[5]
            })
        
        cursor.close()
        connection.close()
        
        return {'success': True, 'data': ventas}
    
    except cx_Oracle.Error as error:
        print(f"Error al obtener ventas: {error}")
        if connection:
            connection.close()
        return {'success': False, 'error': str(error)}

def insertar_venta(fecha, hora, total, id_cliente, id_empleado):
    """
    Inserta una nueva venta usando PKG_VENTAS.SP_INSERT_VENTA
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_VENTAS.SP_INSERT_VENTA', [
            fecha, hora, total, id_cliente, id_empleado, mensaje
        ])
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return {'success': True, 'message': mensaje.getvalue()}
    
    except cx_Oracle.Error as error:
        print(f"Error al insertar venta: {error}")
        if connection:
            connection.rollback()
            connection.close()
        return {'success': False, 'error': str(error)}

def actualizar_venta(id_venta, fecha, hora, total, id_cliente, id_empleado):
    """
    Actualiza una venta existente usando PKG_VENTAS.SP_UPDATE_VENTA
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_VENTAS.SP_UPDATE_VENTA', [
            id_venta, fecha, hora, total, id_cliente, id_empleado, mensaje
        ])
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return {'success': True, 'message': mensaje.getvalue()}
    
    except cx_Oracle.Error as error:
        print(f"Error al actualizar venta: {error}")
        if connection:
            connection.rollback()
            connection.close()
        return {'success': False, 'error': str(error)}

def eliminar_venta(id_venta):
    """
    Elimina una venta usando PKG_VENTAS.SP_DELETE_VENTA
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_VENTAS.SP_DELETE_VENTA', [id_venta, mensaje])
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return {'success': True, 'message': mensaje.getvalue()}
    
    except cx_Oracle.Error as error:
        print(f"Error al eliminar venta: {error}")
        if connection:
            connection.rollback()
            connection.close()
        return {'success': False, 'error': str(error)}

def buscar_venta_por_campo(texto):
    """
    Busca ventas por texto usando PKG_VENTAS.SP_BUSCAR_VENTAS
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        result_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_VENTAS.SP_BUSCAR_VENTAS', [texto, result_cursor])
        
        # Obtener los resultados
        ventas = []
        for row in result_cursor.getvalue():
            ventas.append({
                'id': row[0],
                'fecha': row[1].strftime('%Y-%m-%d') if row[1] else None,
                'hora': row[2],
                'total': float(row[3]) if row[3] else 0.0,
                'id_cliente': row[4],
                'id_empleado': row[5]
            })
        
        cursor.close()
        connection.close()
        
        return {'success': True, 'data': ventas}
    
    except cx_Oracle.Error as error:
        print(f"Error al buscar ventas: {error}")
        if connection:
            connection.close()
        return {'success': False, 'error': str(error)}
