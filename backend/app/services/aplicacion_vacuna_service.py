"""
Servicio para manejar operaciones de Aplicación de Vacunas usando PKG_APLICACION_VACUNA de Oracle
"""
import cx_Oracle
from app.database.connection import get_connection

def obtener_todas_aplicaciones():
    """
    Obtiene todas las aplicaciones de vacunas usando PKG_APLICACION_VACUNA.SP_SELECT_APLICACIONES
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        result_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_APLICACION_VACUNA.SP_SELECT_APLICACIONES', [result_cursor])
        
        # Obtener los resultados
        aplicaciones = []
        for row in result_cursor.getvalue():
            aplicaciones.append({
                'id': row[0],
                'fecha': row[1].strftime('%Y-%m-%d') if row[1] else None,
                'lote': row[2],
                'proximo_refuerzo': row[3].strftime('%Y-%m-%d') if row[3] else None,
                'id_mascota': row[4],
                'id_vacuna': row[5],
                'id_empleado': row[6]
            })
        
        cursor.close()
        connection.close()
        
        return {'success': True, 'data': aplicaciones}
    
    except cx_Oracle.Error as error:
        print(f"Error al obtener aplicaciones de vacunas: {error}")
        if connection:
            connection.close()
        return {'success': False, 'error': str(error)}

def insertar_aplicacion(fecha, lote, proximo_refuerzo, id_mascota, id_vacuna, id_empleado):
    """
    Inserta una nueva aplicación de vacuna usando PKG_APLICACION_VACUNA.SP_INSERT_APLICACION
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_APLICACION_VACUNA.SP_INSERT_APLICACION', [
            fecha, lote, proximo_refuerzo, id_mascota, id_vacuna, id_empleado, mensaje
        ])
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return {'success': True, 'message': mensaje.getvalue()}
    
    except cx_Oracle.Error as error:
        print(f"Error al insertar aplicación de vacuna: {error}")
        if connection:
            connection.rollback()
            connection.close()
        return {'success': False, 'error': str(error)}

def actualizar_aplicacion(id_aplicacion, fecha, lote, proximo_refuerzo, id_mascota, id_vacuna, id_empleado):
    """
    Actualiza una aplicación de vacuna existente usando PKG_APLICACION_VACUNA.SP_UPDATE_APLICACION
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_APLICACION_VACUNA.SP_UPDATE_APLICACION', [
            id_aplicacion, fecha, lote, proximo_refuerzo, id_mascota, id_vacuna, id_empleado, mensaje
        ])
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return {'success': True, 'message': mensaje.getvalue()}
    
    except cx_Oracle.Error as error:
        print(f"Error al actualizar aplicación de vacuna: {error}")
        if connection:
            connection.rollback()
            connection.close()
        return {'success': False, 'error': str(error)}

def eliminar_aplicacion(id_aplicacion):
    """
    Elimina una aplicación de vacuna usando PKG_APLICACION_VACUNA.SP_DELETE_APLICACION
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_APLICACION_VACUNA.SP_DELETE_APLICACION', [id_aplicacion, mensaje])
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return {'success': True, 'message': mensaje.getvalue()}
    
    except cx_Oracle.Error as error:
        print(f"Error al eliminar aplicación de vacuna: {error}")
        if connection:
            connection.rollback()
            connection.close()
        return {'success': False, 'error': str(error)}

def buscar_aplicacion_por_campo(texto):
    """
    Busca aplicaciones de vacunas por texto usando PKG_APLICACION_VACUNA.SP_BUSCAR_APLICACIONES
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        result_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_APLICACION_VACUNA.SP_BUSCAR_APLICACIONES', [texto, result_cursor])
        
        # Obtener los resultados
        aplicaciones = []
        for row in result_cursor.getvalue():
            aplicaciones.append({
                'id': row[0],
                'fecha': row[1].strftime('%Y-%m-%d') if row[1] else None,
                'lote': row[2],
                'proximo_refuerzo': row[3].strftime('%Y-%m-%d') if row[3] else None,
                'id_mascota': row[4],
                'id_vacuna': row[5],
                'id_empleado': row[6]
            })
        
        cursor.close()
        connection.close()
        
        return {'success': True, 'data': aplicaciones}
    
    except cx_Oracle.Error as error:
        print(f"Error al buscar aplicaciones de vacunas: {error}")
        if connection:
            connection.close()
        return {'success': False, 'error': str(error)}
