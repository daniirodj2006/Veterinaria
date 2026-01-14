"""
Configuración de la aplicación.
Centraliza todas las configuraciones de conexión y constantes.
"""

import os

class Config:
    """Configuración base de la aplicación"""
    
    # Configuración de Flask
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    DEBUG = True
    
    # Configuración de la base de datos Oracle
    ORACLE_USER = 'SYS'
    ORACLE_PASSWORD = 'Dylan5002!'
    ORACLE_HOST = 'localhost'
    ORACLE_PORT = '1521'
    ORACLE_SERVICE_NAME = 'VETERINARIA'  # PDB
    ORACLE_MODE = 'SYSDBA'  # Modo de conexión para usuario SYS
    
    # Configuración de CORS
    CORS_ORIGINS = ['http://localhost:3000', 'http://localhost:3001']
    
    @staticmethod
    def get_oracle_dsn():
        """Retorna el DSN de Oracle configurado"""
        import cx_Oracle
        return cx_Oracle.makedsn(
            Config.ORACLE_HOST,
            Config.ORACLE_PORT,
            service_name=Config.ORACLE_SERVICE_NAME
        )


class DevelopmentConfig(Config):
    """Configuración para desarrollo"""
    DEBUG = True


class ProductionConfig(Config):
    """Configuración para producción"""
    DEBUG = False
    # En producción, SECRET_KEY debe venir de variables de entorno
    

# Configuración por defecto
config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'default': DevelopmentConfig
}
