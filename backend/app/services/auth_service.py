"""
Servicio de autenticación de usuarios.
Maneja la validación de credenciales usando el procedimiento almacenado de Oracle.
"""

import cx_Oracle
from app.database.connection import get_connection, close_connection


def validar_usuario(nombre_usuario, contrasena):
    """
    Valida las credenciales de un usuario usando el procedimiento almacenado SP_VALIDAR_USUARIO.
    
    Args:
        nombre_usuario (str): Nombre de usuario a validar
        contrasena (str): Contraseña del usuario
        
    Returns:
        dict: Diccionario con el resultado de la validación
            {
                'valido': bool,
                'id_usuario': int or None,
                'mensaje': str
            }
    """
    connection = None
    cursor = None
    
    try:
        # Obtener conexión a la base de datos
        connection = get_connection()
        cursor = connection.cursor()
        
        # Variables de salida del procedimiento almacenado
        p_valido = cursor.var(cx_Oracle.NUMBER)
        p_id_usuario = cursor.var(cx_Oracle.NUMBER)
        p_mensaje = cursor.var(cx_Oracle.STRING)
        
        # Ejecutar el procedimiento almacenado
        cursor.callproc('SP_VALIDAR_USUARIO', [
            nombre_usuario,
            contrasena,
            p_valido,
            p_id_usuario,
            p_mensaje
        ])
        
        # Obtener los valores de salida
        valido = p_valido.getvalue()
        id_usuario = p_id_usuario.getvalue()
        mensaje = p_mensaje.getvalue()
        
        # Retornar el resultado
        return {
            'valido': valido == 1,
            'id_usuario': int(id_usuario) if id_usuario is not None else None,
            'mensaje': mensaje
        }
        
    except cx_Oracle.DatabaseError as e:
        error, = e.args
        print(f"Error de base de datos en validar_usuario: {error.message}")
        return {
            'valido': False,
            'id_usuario': None,
            'mensaje': f'Error de base de datos: {error.message}'
        }
    except Exception as e:
        print(f"Error inesperado en validar_usuario: {str(e)}")
        return {
            'valido': False,
            'id_usuario': None,
            'mensaje': f'Error inesperado: {str(e)}'
        }
    finally:
        # Cerrar cursor y conexión
        if cursor:
            cursor.close()
        if connection:
            close_connection(connection)


def obtener_info_usuario(id_usuario):
    """
    Obtiene información adicional del usuario.
    
    Args:
        id_usuario (int): ID del usuario
        
    Returns:
        dict: Información del usuario o None si no se encuentra
    """
    connection = None
    cursor = None
    
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        query = """
            SELECT id_usuario, nombre_usuario
            FROM USUARIO
            WHERE id_usuario = :id
        """
        
        cursor.execute(query, {'id': id_usuario})
        result = cursor.fetchone()
        
        if result:
            return {
                'id_usuario': result[0],
                'nombre_usuario': result[1]
            }
        else:
            return None
            
    except cx_Oracle.DatabaseError as e:
        error, = e.args
        print(f"Error obteniendo info de usuario: {error.message}")
        return None
    finally:
        if cursor:
            cursor.close()
        if connection:
            close_connection(connection)
