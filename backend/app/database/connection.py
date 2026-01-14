import cx_Oracle

# Configuración de la base de datos Oracle
DB_CONFIG = {
    'user': 'SYS',
    'password': 'Dylan5002!',
    'dsn': cx_Oracle.makedsn('localhost', '1521', service_name='VETERINARIA'),
    'encoding': 'UTF-8',
    'mode': cx_Oracle.SYSDBA  # Modo SYSDBA para usuario SYS
}

def get_connection():
    """
    Crea y retorna una conexión a la base de datos Oracle.
    Conecta como usuario SYS con privilegios SYSDBA.
    
    Returns:
        connection: Objeto de conexión cx_Oracle
    """
    try:
        connection = cx_Oracle.connect(
            user=DB_CONFIG['user'],
            password=DB_CONFIG['password'],
            dsn=DB_CONFIG['dsn'],
            encoding=DB_CONFIG['encoding'],
            mode=DB_CONFIG['mode']  # Modo SYSDBA para usuario SYS
        )
        return connection
    except cx_Oracle.DatabaseError as e:
        error, = e.args
        print(f"Error al conectar con Oracle: {error.message}")
        raise

def close_connection(connection):
    """
    Cierra la conexión a la base de datos Oracle.
    
    Args:
        connection: Objeto de conexión cx_Oracle a cerrar
    """
    if connection:
        try:
            connection.close()
        except cx_Oracle.DatabaseError as e:
            error, = e.args
            print(f"Error al cerrar conexión: {error.message}")

def test_connection():
    """
    Prueba la conexión a la base de datos Oracle.
    
    Returns:
        bool: True si la conexión es exitosa, False en caso contrario
    """
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT 'Connection successful' FROM DUAL")
        result = cursor.fetchone()
        cursor.close()
        close_connection(conn)
        print(f"✅ Conexión exitosa a Oracle: {result[0]}")
        return True
    except Exception as e:
        print(f"❌ Error al probar conexión: {str(e)}")
        return False

# Función auxiliar para ejecutar consultas SELECT
def execute_query(query, params=None):
    """
    Ejecuta una consulta SELECT y retorna los resultados.
    
    Args:
        query (str): Consulta SQL a ejecutar
        params (tuple, optional): Parámetros para la consulta
        
    Returns:
        list: Lista de tuplas con los resultados
    """
    connection = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        if params:
            cursor.execute(query, params)
        else:
            cursor.execute(query)
            
        results = cursor.fetchall()
        cursor.close()
        return results
    except cx_Oracle.DatabaseError as e:
        error, = e.args
        print(f"Error ejecutando consulta: {error.message}")
        raise
    finally:
        if connection:
            close_connection(connection)

# Función auxiliar para ejecutar INSERT, UPDATE, DELETE
def execute_non_query(query, params=None):
    """
    Ejecuta una consulta INSERT, UPDATE o DELETE.
    
    Args:
        query (str): Consulta SQL a ejecutar
        params (tuple, optional): Parámetros para la consulta
        
    Returns:
        int: Número de filas afectadas
    """
    connection = None
    try:
        connection = get_connection()
        cursor = connection.cursor()
        
        if params:
            cursor.execute(query, params)
        else:
            cursor.execute(query)
            
        connection.commit()
        rows_affected = cursor.rowcount
        cursor.close()
        return rows_affected
    except cx_Oracle.DatabaseError as e:
        if connection:
            connection.rollback()
        error, = e.args
        print(f"Error ejecutando consulta: {error.message}")
        raise
    finally:
        if connection:
            close_connection(connection)
