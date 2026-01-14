"""
Servicio para manejar operaciones de Empleados usando PKG_EMPLEADOS de Oracle
"""
import cx_Oracle
from app.database.connection import get_connection

def obtener_todos_empleados():
    """
    Obtiene todos los empleados usando PKG_EMPLEADOS.SP_SELECT_EMPLEADOS
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        result_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_EMPLEADOS.SP_SELECT_EMPLEADOS', [result_cursor])
        
        # Obtener los resultados
        empleados = []
        for row in result_cursor.getvalue():
            empleados.append({
                'id': row[0],
                'cedula': row[1],
                'nombre': row[2],
                'apellido1': row[3],
                'apellido2': row[4],
                'telefono': row[5],
                'rol': row[6]
            })
        
        cursor.close()
        connection.close()
        
        return {'success': True, 'data': empleados}
    
    except cx_Oracle.Error as error:
        print(f"Error al obtener empleados: {error}")
        if connection:
            connection.close()
        return {'success': False, 'error': str(error)}

def insertar_empleado(cedula, nombre, apellido1, apellido2, telefono, rol):
    """
    Inserta un nuevo empleado usando PKG_EMPLEADOS.SP_INSERT_EMPLEADO
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_EMPLEADOS.SP_INSERT_EMPLEADO', [
            cedula, nombre, apellido1, apellido2, telefono, rol, mensaje
        ])
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return {'success': True, 'message': mensaje.getvalue()}
    
    except cx_Oracle.Error as error:
        print(f"Error al insertar empleado: {error}")
        if connection:
            connection.rollback()
            connection.close()
        return {'success': False, 'error': str(error)}

def actualizar_empleado(id_empleado, cedula, nombre, apellido1, apellido2, telefono, rol):
    """
    Actualiza un empleado existente usando PKG_EMPLEADOS.SP_UPDATE_EMPLEADO
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_EMPLEADOS.SP_UPDATE_EMPLEADO', [
            id_empleado, cedula, nombre, apellido1, apellido2, telefono, rol, mensaje
        ])
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return {'success': True, 'message': mensaje.getvalue()}
    
    except cx_Oracle.Error as error:
        print(f"Error al actualizar empleado: {error}")
        if connection:
            connection.rollback()
            connection.close()
        return {'success': False, 'error': str(error)}

def eliminar_empleado(id_empleado):
    """
    Elimina un empleado usando PKG_EMPLEADOS.SP_DELETE_EMPLEADO
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_EMPLEADOS.SP_DELETE_EMPLEADO', [id_empleado, mensaje])
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return {'success': True, 'message': mensaje.getvalue()}
    
    except cx_Oracle.Error as error:
        print(f"Error al eliminar empleado: {error}")
        if connection:
            connection.rollback()
            connection.close()
        return {'success': False, 'error': str(error)}

def buscar_empleado_por_campo(criterio, valor):
    """
    Busca empleados por criterio usando PKG_EMPLEADOS.SP_BUSCAR_EMPLEADOS
    """
    connection = get_connection()
    if not connection:
        return {'success': False, 'error': 'Error de conexión a la base de datos'}
    
    try:
        cursor = connection.cursor()
        result_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_EMPLEADOS.SP_BUSCAR_EMPLEADOS', [criterio, valor, result_cursor])
        
        # Obtener los resultados
        empleados = []
        for row in result_cursor.getvalue():
            empleados.append({
                'id': row[0],
                'cedula': row[1],
                'nombre': row[2],
                'apellido1': row[3],
                'apellido2': row[4],
                'telefono': row[5],
                'rol': row[6]
            })
        
        cursor.close()
        connection.close()
        
        return {'success': True, 'data': empleados}
    
    except cx_Oracle.Error as error:
        print(f"Error al buscar empleados: {error}")
        if connection:
            connection.close()
        return {'success': False, 'error': str(error)}
