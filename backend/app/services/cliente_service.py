"""
Servicio de gestión de clientes.
Utiliza los procedimientos almacenados del package PKG_CLIENTE de Oracle.
"""

import cx_Oracle
from app.database.connection import get_connection, close_connection


def obtener_todos_clientes():
    """
    Obtiene todos los clientes usando el procedimiento almacenado SP_SELECT_CLIENTES.
    
    Returns:
        list: Lista de diccionarios con la información de los clientes
    """
    connection = None
    cursor = None
    
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Variable para el cursor de salida
        resultado_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado del package
        cursor.callproc('PKG_CLIENTE.SP_SELECT_CLIENTES', [resultado_cursor])
        
        # Obtener el cursor de resultados
        result_cursor = resultado_cursor.getvalue()
        
        # Convertir resultados a lista de diccionarios
        clientes = []
        for row in result_cursor:
            cliente = {
                'id': row[0],           # id_cliente
                'cedula': row[1],       # cedula
                'nombre': row[2],       # nombre
                'apellido1': row[3],    # apellido1
                'apellido2': row[4],    # apellido2
                'telefono': row[5],     # telefono
                'correo': row[6]        # correo
            }
            clientes.append(cliente)
        
        result_cursor.close()
        return clientes
        
    except cx_Oracle.DatabaseError as e:
        error, = e.args
        print(f"Error obteniendo clientes: {error.message}")
        raise Exception(f"Error de base de datos: {error.message}")
    finally:
        if cursor:
            cursor.close()
        if connection:
            close_connection(connection)


def insertar_cliente(cedula, nombre, apellido1, apellido2=None, telefono=None, correo=None):
    """
    Inserta un nuevo cliente usando el procedimiento almacenado SP_INSERT_CLIENTE.
    
    Args:
        cedula (str): Cédula del cliente
        nombre (str): Nombre del cliente
        apellido1 (str): Primer apellido
        apellido2 (str, optional): Segundo apellido
        telefono (str, optional): Teléfono
        correo (str, optional): Correo electrónico
        
    Returns:
        dict: Resultado de la operación con éxito y mensaje
    """
    connection = None
    cursor = None
    
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Variable de salida para el mensaje
        p_mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_CLIENTE.SP_INSERT_CLIENTE', [
            cedula,
            nombre,
            apellido1,
            apellido2,
            telefono,
            correo,
            p_mensaje
        ])
        
        connection.commit()
        mensaje = p_mensaje.getvalue()
        
        return {
            'exito': True,
            'mensaje': mensaje
        }
        
    except cx_Oracle.DatabaseError as e:
        if connection:
            connection.rollback()
        error, = e.args
        print(f"Error insertando cliente: {error.message}")
        return {
            'exito': False,
            'mensaje': f"Error: {error.message}"
        }
    finally:
        if cursor:
            cursor.close()
        if connection:
            close_connection(connection)


def actualizar_cliente(id_cliente, cedula, nombre, apellido1, apellido2=None, telefono=None, correo=None):
    """
    Actualiza un cliente existente usando el procedimiento almacenado SP_UPDATE_CLIENTE.
    
    Args:
        id_cliente (int): ID del cliente a actualizar
        cedula (str): Cédula del cliente
        nombre (str): Nombre del cliente
        apellido1 (str): Primer apellido
        apellido2 (str, optional): Segundo apellido
        telefono (str, optional): Teléfono
        correo (str, optional): Correo electrónico
        
    Returns:
        dict: Resultado de la operación con éxito y mensaje
    """
    connection = None
    cursor = None
    
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Variable de salida para el mensaje
        p_mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_CLIENTE.SP_UPDATE_CLIENTE', [
            id_cliente,
            cedula,
            nombre,
            apellido1,
            apellido2,
            telefono,
            correo,
            p_mensaje
        ])
        
        connection.commit()
        mensaje = p_mensaje.getvalue()
        
        return {
            'exito': True,
            'mensaje': mensaje
        }
        
    except cx_Oracle.DatabaseError as e:
        if connection:
            connection.rollback()
        error, = e.args
        print(f"Error actualizando cliente: {error.message}")
        return {
            'exito': False,
            'mensaje': f"Error: {error.message}"
        }
    finally:
        if cursor:
            cursor.close()
        if connection:
            close_connection(connection)


def eliminar_cliente(id_cliente):
    """
    Elimina un cliente usando el procedimiento almacenado SP_DELETE_CLIENTE.
    
    Args:
        id_cliente (int): ID del cliente a eliminar
        
    Returns:
        dict: Resultado de la operación con éxito y mensaje
    """
    connection = None
    cursor = None
    
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Variable de salida para el mensaje
        p_mensaje = cursor.var(cx_Oracle.STRING)
        
        # Llamar al procedimiento almacenado
        cursor.callproc('PKG_CLIENTE.SP_DELETE_CLIENTE', [
            id_cliente,
            p_mensaje
        ])
        
        connection.commit()
        mensaje = p_mensaje.getvalue()
        
        return {
            'exito': True,
            'mensaje': mensaje
        }
        
    except cx_Oracle.DatabaseError as e:
        if connection:
            connection.rollback()
        error, = e.args
        print(f"Error eliminando cliente: {error.message}")
        return {
            'exito': False,
            'mensaje': f"Error: {error.message}"
        }
    finally:
        if cursor:
            cursor.close()
        if connection:
            close_connection(connection)


def buscar_cliente_por_campo(campo, valor):
    """
    Busca clientes por un campo específico usando SP_BUSCAR_CLIENTE_DINAMICO.
    ⚙️ USANDO: PKG_CLIENTE.SP_BUSCAR_CLIENTE_DINAMICO (SQL DINÁMICO)
    
    Args:
        campo (str): Campo por el cual buscar (cedula, nombre, apellido1, etc.)
        valor (str): Valor a buscar
        
    Returns:
        list: Lista de clientes que coinciden con la búsqueda
    """
    connection = None
    cursor = None
    
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Variable para el cursor de salida
        resultado_cursor = cursor.var(cx_Oracle.CURSOR)
        
        # Llamar al procedimiento almacenado con SQL DINÁMICO
        cursor.callproc('PKG_CLIENTE.SP_BUSCAR_CLIENTE_DINAMICO', [
            campo,
            valor,
            resultado_cursor
        ])
        
        # Obtener el cursor de resultados
        result_cursor = resultado_cursor.getvalue()
        
        # Convertir resultados a lista de diccionarios
        clientes = []
        for row in result_cursor:
            cliente = {
                'id': row[0],
                'cedula': row[1],
                'nombre': row[2],
                'apellido1': row[3],
                'apellido2': row[4],
                'telefono': row[5],
                'correo': row[6]
            }
            clientes.append(cliente)
        
        result_cursor.close()
        return clientes
        
    except cx_Oracle.DatabaseError as e:
        error, = e.args
        print(f"Error buscando clientes: {error.message}")
        raise Exception(f"Error de base de datos: {error.message}")
    finally:
        if cursor:
            cursor.close()
        if connection:
            close_connection(connection)


def contar_mascotas_cliente(id_cliente):
    """
    Cuenta el número de mascotas que tiene un cliente.
    ⚙️ USANDO: PKG_CLIENTE.FN_CONTAR_MASCOTAS_CLIENTE (FUNCIÓN ORACLE)
    
    Args:
        id_cliente (int): ID del cliente
        
    Returns:
        dict: Resultado con el conteo de mascotas
    """
    connection = None
    cursor = None
    
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Llamar a la función de Oracle
        cantidad = cursor.callfunc(
            'PKG_CLIENTE.FN_CONTAR_MASCOTAS_CLIENTE',
            cx_Oracle.NUMBER,
            [id_cliente]
        )
        
        return {
            'exito': True,
            'cantidad': int(cantidad),
            'mensaje': f'El cliente tiene {int(cantidad)} mascota(s) registrada(s)'
        }
        
    except cx_Oracle.DatabaseError as e:
        error, = e.args
        print(f"Error contando mascotas: {error.message}")
        return {
            'exito': False,
            'cantidad': 0,
            'mensaje': f"Error: {error.message}"
        }
    finally:
        if cursor:
            cursor.close()
        if connection:
            close_connection(connection)


def validar_cedula_cliente(cedula):
    """
    Valida el formato de una cédula usando expresiones regulares.
    ⚙️ USANDO: PKG_CLIENTE.FN_VALIDAR_CEDULA (FUNCIÓN CON REGEX)
    
    Args:
        cedula (str): Cédula a validar
        
    Returns:
        dict: Resultado de la validación
    """
    connection = None
    cursor = None
    
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        # Llamar a la función de validación
        es_valida = cursor.callfunc(
            'PKG_CLIENTE.FN_VALIDAR_CEDULA',
            cx_Oracle.NUMBER,
            [cedula]
        )
        
        return {
            'exito': True,
            'valida': es_valida == 1,
            'mensaje': 'Formato válido' if es_valida == 1 else 'Formato inválido (use N-NNNN-NNNN)'
        }
        
    except cx_Oracle.DatabaseError as e:
        error, = e.args
        print(f"Error validando cédula: {error.message}")
        return {
            'exito': False,
            'valida': False,
            'mensaje': f"Error: {error.message}"
        }
    finally:
        if cursor:
            cursor.close()
        if connection:
            close_connection(connection)


def validar_email_cliente(email):
    """
    Valida el formato de un email usando expresiones regulares.
    ⚙️ USANDO: PKG_CLIENTE.FN_VALIDAR_EMAIL (FUNCIÓN CON REGEX)
    
    Args:
        email (str): Email a validar
        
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
            'PKG_CLIENTE.FN_VALIDAR_EMAIL',
            cx_Oracle.NUMBER,
            [email]
        )
        
        return {
            'exito': True,
            'valido': es_valido == 1,
            'mensaje': 'Email válido' if es_valido == 1 else 'Formato de email inválido'
        }
        
    except cx_Oracle.DatabaseError as e:
        error, = e.args
        print(f"Error validando email: {error.message}")
        return {
            'exito': False,
            'valido': False,
            'mensaje': f"Error: {error.message}"
        }
    finally:
        if cursor:
            cursor.close()
        if connection:
            close_connection(connection)


def validar_telefono_cliente(telefono):
    """
    Valida el formato de un teléfono usando expresiones regulares.
    ⚙️ USANDO: PKG_CLIENTE.FN_VALIDAR_TELEFONO (FUNCIÓN CON REGEX)
    
    Args:
        telefono (str): Teléfono a validar
        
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
            'PKG_CLIENTE.FN_VALIDAR_TELEFONO',
            cx_Oracle.NUMBER,
            [telefono]
        )
        
        return {
            'exito': True,
            'valido': es_valido == 1,
            'mensaje': 'Teléfono válido' if es_valido == 1 else 'Formato inválido (use NNNN-NNNN)'
        }
        
    except cx_Oracle.DatabaseError as e:
        error, = e.args
        print(f"Error validando teléfono: {error.message}")
        return {
            'exito': False,
            'valido': False,
            'mensaje': f"Error: {error.message}"
        }
    finally:
        if cursor:
            cursor.close()
        if connection:
            close_connection(connection)
