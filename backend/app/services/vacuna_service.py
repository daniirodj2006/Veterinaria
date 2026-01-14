"""
Servicio para gestión de Vacunas usando PKG_VACUNA de Oracle
Incluye operaciones CRUD y búsqueda dinámica
"""
import cx_Oracle
from app.database.connection import get_connection, close_connection


def obtener_todas_vacunas():
    """Obtiene todas las vacunas usando PKG_VACUNA.SP_SELECT_VACUNAS"""
    connection = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Variable para recibir el cursor de resultados
        result_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_VACUNA.SP_SELECT_VACUNAS', [result_cursor])
        
        # Obtener los resultados del cursor
        vacunas = []
        for row in result_cursor.getvalue():
            vacunas.append({
                'id': row[0],
                'nombre': row[1],
                'descripcion': row[2]
            })
        
        return {'success': True, 'data': vacunas}
        
    except cx_Oracle.Error as error:
        print(f"Error al obtener vacunas: {error}")
        return {'success': False, 'error': str(error)}
    finally:
        if connection:
            close_connection(connection)


def insertar_vacuna(nombre, descripcion):
    """Inserta una nueva vacuna usando PKG_VACUNA.SP_INSERT_VACUNA"""
    connection = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_VACUNA.SP_INSERT_VACUNA', [nombre, descripcion])
        
        connection.commit()
        return {'success': True, 'message': 'Vacuna creada exitosamente'}
        
    except cx_Oracle.Error as error:
        print(f"Error al insertar vacuna: {error}")
        if connection:
            connection.rollback()
        return {'success': False, 'error': str(error)}
    finally:
        if connection:
            close_connection(connection)


def actualizar_vacuna(id_vacuna, nombre, descripcion):
    """Actualiza una vacuna usando PKG_VACUNA.SP_UPDATE_VACUNA"""
    connection = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_VACUNA.SP_UPDATE_VACUNA',
                       [id_vacuna, nombre, descripcion])
        
        connection.commit()
        return {'success': True, 'message': 'Vacuna actualizada exitosamente'}
        
    except cx_Oracle.Error as error:
        print(f"Error al actualizar vacuna: {error}")
        if connection:
            connection.rollback()
        return {'success': False, 'error': str(error)}
    finally:
        if connection:
            close_connection(connection)


def eliminar_vacuna(id_vacuna):
    """Elimina una vacuna usando PKG_VACUNA.SP_DELETE_VACUNA"""
    connection = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_VACUNA.SP_DELETE_VACUNA', [id_vacuna])
        
        connection.commit()
        return {'success': True, 'message': 'Vacuna eliminada exitosamente'}
        
    except cx_Oracle.Error as error:
        print(f"Error al eliminar vacuna: {error}")
        if connection:
            connection.rollback()
        return {'success': False, 'error': str(error)}
    finally:
        if connection:
            close_connection(connection)


def buscar_vacuna_por_campo(campo, valor):
    """Busca vacunas por campo usando PKG_VACUNA.SP_BUSCAR_VACUNA_DINAMICO"""
    connection = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Variable para recibir el cursor de resultados
        result_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_VACUNA.SP_BUSCAR_VACUNA_DINAMICO',
                       [campo, valor, result_cursor])
        
        # Obtener los resultados del cursor
        vacunas = []
        for row in result_cursor.getvalue():
            vacunas.append({
                'id': row[0],
                'nombre': row[1],
                'descripcion': row[2]
            })
        
        return {'success': True, 'data': vacunas}
        
    except cx_Oracle.Error as error:
        print(f"Error al buscar vacuna: {error}")
        return {'success': False, 'error': str(error)}
    finally:
        if connection:
            close_connection(connection)
