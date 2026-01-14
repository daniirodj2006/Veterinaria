"""
Servicio para manejar operaciones de Mascotas usando PKG_MASCOTAS de Oracle
"""
import cx_Oracle
from app.database.connection import get_connection

def obtener_todas_mascotas():
    """
    Obtiene todas las mascotas usando PKG_MASCOTAS.SP_SELECT_MASCOTAS
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        result_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_MASCOTAS.SP_SELECT_MASCOTAS', [result_cursor])
        
        # Obtener los resultados
        mascotas = []
        for row in result_cursor.getvalue():
            mascotas.append({
                'id': row[0],
                'nombre': row[1],
                'especie': row[2],
                'raza': row[3],
                'peso': float(row[4]) if row[4] else 0.0,
                'id_cliente': row[5]
            })
        
        cursor.close()
        connection.close()
        
        return {'success': True, 'data': mascotas}
    
    except cx_Oracle.Error as error:
        print(f"Error al obtener mascotas: {error}")
        if connection:
            connection.close()
        return {'success': False, 'error': str(error)}

def insertar_mascota(nombre, especie, raza, peso, id_cliente):
    """
    Inserta una nueva mascota usando PKG_MASCOTAS.SP_INSERT_MASCOTA
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_MASCOTAS.SP_INSERT_MASCOTA', [
            nombre, especie, raza, peso, id_cliente, mensaje
        ])
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return {'success': True, 'message': mensaje.getvalue()}
    
    except cx_Oracle.Error as error:
        print(f"Error al insertar mascota: {error}")
        if connection:
            connection.rollback()
            connection.close()
        return {'success': False, 'error': str(error)}

def actualizar_mascota(id_mascota, nombre, especie, raza, peso, id_cliente):
    """
    Actualiza una mascota existente usando PKG_MASCOTAS.SP_UPDATE_MASCOTA
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_MASCOTAS.SP_UPDATE_MASCOTA', [
            id_mascota, nombre, especie, raza, peso, id_cliente, mensaje
        ])
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return {'success': True, 'message': mensaje.getvalue()}
    
    except cx_Oracle.Error as error:
        print(f"Error al actualizar mascota: {error}")
        if connection:
            connection.rollback()
            connection.close()
        return {'success': False, 'error': str(error)}

def eliminar_mascota(id_mascota):
    """
    Elimina una mascota usando PKG_MASCOTAS.SP_DELETE_MASCOTA
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_MASCOTAS.SP_DELETE_MASCOTA', [id_mascota, mensaje])
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return {'success': True, 'message': mensaje.getvalue()}
    
    except cx_Oracle.Error as error:
        print(f"Error al eliminar mascota: {error}")
        if connection:
            connection.rollback()
            connection.close()
        return {'success': False, 'error': str(error)}

def buscar_mascota_por_campo(criterio, valor):
    """
    Busca mascotas por criterio usando PKG_MASCOTAS.SP_BUSCAR_MASCOTAS
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        result_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_MASCOTAS.SP_BUSCAR_MASCOTAS', [criterio, valor, result_cursor])
        
        # Obtener los resultados
        mascotas = []
        for row in result_cursor.getvalue():
            mascotas.append({
                'id': row[0],
                'nombre': row[1],
                'especie': row[2],
                'raza': row[3],
                'peso': float(row[4]) if row[4] else 0.0,
                'id_cliente': row[5]
            })
        
        cursor.close()
        connection.close()
        
        return {'success': True, 'data': mascotas}
    
    except cx_Oracle.Error as error:
        print(f"Error al buscar mascotas: {error}")
        if connection:
            connection.close()
        return {'success': False, 'error': str(error)}
