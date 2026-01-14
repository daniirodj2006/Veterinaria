"""
Servicio para gestión de Citas usando PKG_CITA de Oracle
Incluye operaciones CRUD y búsqueda dinámica
"""
import cx_Oracle
from app.database.connection import get_connection, close_connection


def obtener_todas_citas():
    """Obtiene todas las citas usando PKG_CITA.SP_SELECT_CITAS"""
    connection = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Variable para recibir el cursor de resultados
        result_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_CITA.SP_SELECT_CITAS', [result_cursor])
        
        # Obtener los resultados del cursor
        citas = []
        for row in result_cursor.getvalue():
            citas.append({
                'id': row[0],
                'fecha': row[1].strftime('%Y-%m-%d') if row[1] else None,
                'hora': row[2],
                'estado': row[3],
                'id_mascota': row[4],
                'id_empleado': row[5]
            })
        
        return {'success': True, 'data': citas}
        
    except cx_Oracle.Error as error:
        print(f"Error al obtener citas: {error}")
        return {'success': False, 'error': str(error)}
    finally:
        if connection:
            close_connection(connection)


def insertar_cita(fecha, hora, estado, id_mascota, id_empleado):
    """Inserta una nueva cita usando PKG_CITA.SP_INSERT_CITA"""
    connection = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Variable para mensaje de salida
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_CITA.SP_INSERT_CITA',
                       [fecha, hora, estado, id_mascota, id_empleado, mensaje])
        
        connection.commit()
        return {'success': True, 'message': mensaje.getvalue() or 'Cita creada exitosamente'}
        
    except cx_Oracle.Error as error:
        print(f"Error al insertar cita: {error}")
        if connection:
            connection.rollback()
        return {'success': False, 'error': str(error)}
    finally:
        if connection:
            close_connection(connection)


def actualizar_cita(id_cita, fecha, hora, estado, id_mascota, id_empleado):
    """Actualiza una cita usando PKG_CITA.SP_UPDATE_CITA"""
    connection = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Variable para mensaje de salida
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_CITA.SP_UPDATE_CITA',
                       [id_cita, fecha, hora, estado, id_mascota, id_empleado, mensaje])
        
        connection.commit()
        return {'success': True, 'message': mensaje.getvalue() or 'Cita actualizada exitosamente'}
        
    except cx_Oracle.Error as error:
        print(f"Error al actualizar cita: {error}")
        if connection:
            connection.rollback()
        return {'success': False, 'error': str(error)}
    finally:
        if connection:
            close_connection(connection)


def eliminar_cita(id_cita):
    """Elimina una cita usando PKG_CITA.SP_DELETE_CITA"""
    connection = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Variable para mensaje de salida
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_CITA.SP_DELETE_CITA', [id_cita, mensaje])
        
        connection.commit()
        return {'success': True, 'message': mensaje.getvalue() or 'Cita eliminada exitosamente'}
        
    except cx_Oracle.Error as error:
        print(f"Error al eliminar cita: {error}")
        if connection:
            connection.rollback()
        return {'success': False, 'error': str(error)}
    finally:
        if connection:
            close_connection(connection)


def buscar_cita_por_campo(campo, valor):
    """Busca citas por campo usando PKG_CITA.SP_BUSCAR_CITA_DINAMICO"""
    connection = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Variable para recibir el cursor de resultados
        result_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_CITA.SP_BUSCAR_CITA_DINAMICO',
                       [campo, valor, result_cursor])
        
        # Obtener los resultados del cursor
        citas = []
        for row in result_cursor.getvalue():
            citas.append({
                'id': row[0],
                'fecha': row[1].strftime('%Y-%m-%d') if row[1] else None,
                'hora': row[2],
                'estado': row[3],
                'id_mascota': row[4],
                'id_empleado': row[5]
            })
        
        return {'success': True, 'data': citas}
        
    except cx_Oracle.Error as error:
        print(f"Error al buscar cita: {error}")
        return {'success': False, 'error': str(error)}
    finally:
        if connection:
            close_connection(connection)
