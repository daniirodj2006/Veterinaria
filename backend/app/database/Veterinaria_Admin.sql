DROP VIEW vw_vacunacion;
DROP VIEW vw_ventas;
DROP VIEW vw_citas;
DROP VIEW vw_inventario;

-- Eliminar TRIGGERS
DROP TRIGGER TRG_CLIENTE_NORMALIZAR_NOMBRES;
DROP TRIGGER TRG_MASCOTA_VALIDAR_PESO;
DROP TRIGGER TRG_MASCOTA_NORMALIZAR_DATOS;
DROP TRIGGER TRG_EMPLEADO_NORMALIZAR_NOMBRES;
DROP TRIGGER trg_cita_estado_def;
DROP TRIGGER trg_venta_total_aiud;
DROP TRIGGER trg_detalle_subtotal_bu;

-- Eliminar PACKAGE BODIES
DROP PACKAGE BODY PKG_DETALLE_VENTA;
DROP PACKAGE BODY PKG_APLICACION_VACUNA;
DROP PACKAGE BODY PKG_VENTAS;
DROP PACKAGE BODY PKG_CITA;
DROP PACKAGE BODY PKG_PRODUCTO;
DROP PACKAGE BODY PKG_VACUNA;
DROP PACKAGE BODY PKG_MASCOTAS;
DROP PACKAGE BODY PKG_EMPLEADOS;
DROP PACKAGE BODY PKG_CLIENTE;

-- Eliminar PACKAGES
DROP PACKAGE PKG_DETALLE_VENTA;
DROP PACKAGE PKG_APLICACION_VACUNA;
DROP PACKAGE PKG_VENTAS;
DROP PACKAGE PKG_CITA;
DROP PACKAGE PKG_PRODUCTO;
DROP PACKAGE PKG_VACUNA;
DROP PACKAGE PKG_MASCOTAS;
DROP PACKAGE PKG_EMPLEADOS;
DROP PACKAGE PKG_CLIENTE;

-- Eliminar PROCEDURES
DROP PROCEDURE SP_VALIDAR_USUARIO;

-- Eliminar SECUENCIAS
DROP SEQUENCE SEQ_AUDITORIA;
DROP SEQUENCE SEQ_LOG_CAMBIOS;

-- Eliminar TABLAS (con CASCADE CONSTRAINTS para foreign keys)
DROP TABLE DETALLE_VENTA CASCADE CONSTRAINTS;
DROP TABLE APLICACION_VACUNA CASCADE CONSTRAINTS;
DROP TABLE VENTA CASCADE CONSTRAINTS;
DROP TABLE CITA CASCADE CONSTRAINTS;
DROP TABLE PRODUCTO CASCADE CONSTRAINTS;
DROP TABLE VACUNA CASCADE CONSTRAINTS;
DROP TABLE MASCOTA CASCADE CONSTRAINTS;
DROP TABLE EMPLEADO CASCADE CONSTRAINTS;
DROP TABLE CLIENTE CASCADE CONSTRAINTS;
DROP TABLE USUARIO CASCADE CONSTRAINTS;

-------------------------------------------------------------------------------------------------
-- =============================
-- CREACIÓN DE SECUENCIAS
-- =============================

-- Secuencia para auditoría
CREATE SEQUENCE SEQ_AUDITORIA
    START WITH 1
    INCREMENT BY 1
    NOCACHE
    NOCYCLE;

-- Secuencia para log de cambios
CREATE SEQUENCE SEQ_LOG_CAMBIOS
    START WITH 1
    INCREMENT BY 1
    NOCACHE
    NOCYCLE;

-------------------------------------------------------------------------------------------------
-- CREACIÓN DE TABLAS
-------------------------------------------------------------------------------------------------

CREATE TABLE USUARIO (
    id_usuario      NUMBER GENERATED ALWAYS AS IDENTITY,
    nombre_usuario  VARCHAR2(50) NOT NULL,
    contrasena      VARCHAR2(100) NOT NULL,
    CONSTRAINT USUARIO_PK PRIMARY KEY (id_usuario)
);

--Tabla CLIENTE
CREATE TABLE CLIENTE (
    id_cliente      NUMBER GENERATED ALWAYS AS IDENTITY,
    cedula          VARCHAR2(20) NOT NULL UNIQUE,
    nombre          VARCHAR2(50) NOT NULL,
    apellido1       VARCHAR2(50) NOT NULL,
    apellido2       VARCHAR2(50),
    telefono        VARCHAR2(20),
    correo          VARCHAR2(100),
    CONSTRAINT CLIENTE_PK PRIMARY KEY (id_cliente)
);

--Tabla EMPLEADO
CREATE TABLE EMPLEADO (
    id_empleado     NUMBER GENERATED ALWAYS AS IDENTITY,
    cedula          VARCHAR2(20) NOT NULL UNIQUE,
    nombre          VARCHAR2(50) NOT NULL,
    apellido1       VARCHAR2(50) NOT NULL,
    apellido2       VARCHAR2(50),
    telefono        VARCHAR2(20),
    rol             VARCHAR2(50),
    CONSTRAINT EMPLEADO_PK PRIMARY KEY (id_empleado)
);

-- Tabla MASCOTA
CREATE TABLE MASCOTA (
    id_mascota      NUMBER GENERATED ALWAYS AS IDENTITY,
    nombre          VARCHAR2(50) NOT NULL,
    especie         VARCHAR2(30),
    raza            VARCHAR2(50),
    peso            NUMBER(5,2),
    id_cliente      NUMBER CONSTRAINT MASCOTA_NN_CLIENTE NOT NULL
                    CONSTRAINT MASCOTA_CLIENTE_FK REFERENCES CLIENTE(id_cliente),
    CONSTRAINT MASCOTA_PK PRIMARY KEY (id_mascota)
);

-- Tabla VACUNA
CREATE TABLE VACUNA (
    id_vacuna       NUMBER GENERATED ALWAYS AS IDENTITY,
    nombre          VARCHAR2(100) NOT NULL,
    descripcion     VARCHAR2(200),
    CONSTRAINT VACUNA_PK PRIMARY KEY (id_vacuna)
);

--Tabla PRODUCTO
CREATE TABLE PRODUCTO (
    id_producto     NUMBER GENERATED ALWAYS AS IDENTITY,
    nombre          VARCHAR2(100) NOT NULL,
    descripcion     VARCHAR2(200),
    precio          NUMBER(10,2) NOT NULL,
    stock           NUMBER DEFAULT 0,
    CONSTRAINT PRODUCTO_PK PRIMARY KEY (id_producto)
);

-- Tabla CITA
CREATE TABLE CITA (
    id_cita         NUMBER GENERATED ALWAYS AS IDENTITY,
    fecha           DATE NOT NULL,
    hora            VARCHAR2(10) NOT NULL,
    estado          VARCHAR2(20),
    id_mascota      NUMBER CONSTRAINT CITA_NN_MASCOTA NOT NULL
                    CONSTRAINT CITA_MASCOTA_FK REFERENCES MASCOTA(id_mascota),
    id_empleado     NUMBER CONSTRAINT CITA_NN_EMPLEADO NOT NULL
                    CONSTRAINT CITA_EMPLEADO_FK REFERENCES EMPLEADO(id_empleado),
    CONSTRAINT CITA_PK PRIMARY KEY (id_cita)
);

-- Tabla VENTA
CREATE TABLE VENTA (
    id_venta        NUMBER GENERATED ALWAYS AS IDENTITY,
    fecha           DATE NOT NULL,
    hora            VARCHAR2(10) NOT NULL,
    total           NUMBER(10,2) NOT NULL,
    id_cliente      NUMBER CONSTRAINT VENTA_NN_CLIENTE NOT NULL
                    CONSTRAINT VENTA_CLIENTE_FK REFERENCES CLIENTE(id_cliente),
    id_empleado     NUMBER CONSTRAINT VENTA_NN_EMPLEADO NOT NULL
                    CONSTRAINT VENTA_EMPLEADO_FK REFERENCES EMPLEADO(id_empleado),
    CONSTRAINT VENTA_PK PRIMARY KEY (id_venta)
);

-- Tabla APLICACION_VACUNA
CREATE TABLE APLICACION_VACUNA (
    id_aplicacion       NUMBER GENERATED ALWAYS AS IDENTITY,
    fecha               DATE NOT NULL,
    lote                VARCHAR2(50),
    proximo_refuerzo    DATE,
    id_mascota          NUMBER CONSTRAINT APLI_NN_MASCOTA NOT NULL
                        CONSTRAINT APLI_MASCOTA_FK REFERENCES MASCOTA(id_mascota),
    id_vacuna           NUMBER CONSTRAINT APLI_NN_VACUNA NOT NULL
                        CONSTRAINT APLI_VACUNA_FK REFERENCES VACUNA(id_vacuna),
    id_empleado         NUMBER CONSTRAINT APLI_NN_EMPLEADO NOT NULL
                        CONSTRAINT APLI_EMPLEADO_FK REFERENCES EMPLEADO(id_empleado),
    CONSTRAINT APLICACION_VACUNA_PK PRIMARY KEY (id_aplicacion)
);

-- Tabla DETALLE_VENTA
CREATE TABLE DETALLE_VENTA (
    id_detalle          NUMBER GENERATED ALWAYS AS IDENTITY,
    cantidad            NUMBER NOT NULL,
    precio_unitario     NUMBER(10,2) NOT NULL,
    subtotal            NUMBER(10,2) NOT NULL,
    id_venta            NUMBER CONSTRAINT DETALLE_NN_VENTA NOT NULL
                        CONSTRAINT DETALLE_VENTA_FK REFERENCES VENTA(id_venta),
    id_producto         NUMBER CONSTRAINT DETALLE_NN_PRODUCTO NOT NULL
                        CONSTRAINT DETALLE_PRODUCTO_FK REFERENCES PRODUCTO(id_producto),
    CONSTRAINT DETALLE_VENTA_PK PRIMARY KEY (id_detalle)
);

---------------------------------------
-- INSERTS
--inserts para USUARIO
INSERT INTO USUARIO (nombre_usuario, contrasena)
VALUES ('admin', 'admin123');

COMMIT;

------------------------------------------------------------------
--Inserts para CLIENTE

INSERT INTO CLIENTE (cedula, nombre, apellido1, apellido2, telefono, correo) 
VALUES ('1-1234-5678', 'Dylan', 'Vargas', 'Jimenez', '8888-1234', 'dyvaji@email.com');

INSERT INTO CLIENTE (cedula, nombre, apellido1, apellido2, telefono, correo) 
VALUES ('2-2345-6789', 'Daniela', 'Rodríguez', 'Jimenez', '8765-4321', 'daniroji20@email.com');

INSERT INTO CLIENTE (cedula, nombre, apellido1, apellido2, telefono, correo) 
VALUES ('1-3456-7890', 'Carlos', 'Lopez', 'Mora', '7777-9999', 'carlos.vargas@email.com');

INSERT INTO CLIENTE (cedula, nombre, apellido1, apellido2, telefono, correo) 
VALUES ('2-4567-8901', 'Maria', 'Baltodano', 'Oregon', '8888-5555', 'maribalt@email.com');

INSERT INTO CLIENTE (cedula, nombre, apellido1, apellido2, telefono, correo) 
VALUES ('1-5678-9012', 'Engel', 'Garcia', NULL, '6666-3333', 'engar@email.com');

INSERT INTO CLIENTE (cedula, nombre, apellido1, apellido2, telefono, correo) 
VALUES ('2-6789-0123', 'Andy', 'Rodriguez', 'Rodriguez', '8899-7788', 'Andyrorod@email.com');

INSERT INTO CLIENTE (cedula, nombre, apellido1, apellido2, telefono, correo) 
VALUES ('1-7890-1234', 'Roberto', 'Méndez', 'Solís', '7788-6655', 'roberto.mendez@email.com');

COMMIT;


------------------------------------------------------------------
--Inserts para EMPLEADO

INSERT INTO EMPLEADO (cedula, nombre, apellido1, apellido2, telefono, rol) 
VALUES ('3-1111-2222', 'Dr. Juan', 'Pérez', 'González', '8888-0001', 'Veterinario');

INSERT INTO EMPLEADO (cedula, nombre, apellido1, apellido2, telefono, rol) 
VALUES ('3-2222-3333', 'Dra. María', 'López', 'Jiménez', '8888-0002', 'Veterinaria');

INSERT INTO EMPLEADO (cedula, nombre, apellido1, apellido2, telefono, rol) 
VALUES ('3-3333-4444', 'Carlos', 'Mora', 'Solís', '8888-0003', 'Asistente');

INSERT INTO EMPLEADO (cedula, nombre, apellido1, apellido2, telefono, rol) 
VALUES ('3-4444-5555', 'Ana', 'Castro', 'Rojas', '8888-0004', 'Recepcionista');

INSERT INTO EMPLEADO (cedula, nombre, apellido1, apellido2, telefono, rol) 
VALUES ('3-5555-6666', 'Luis', 'Ramírez', 'Vargas', '8888-0005', 'Vendedor');

INSERT INTO EMPLEADO (cedula, nombre, apellido1, apellido2, telefono, rol) 
VALUES ('3-6666-7777', 'Dr. Roberto', 'Méndez', 'Quesada', '8888-0006', 'Veterinario');

COMMIT;
------------------------------------------------------------------
--Inserts para MASCOTA

INSERT INTO MASCOTA (nombre, especie, raza, peso, id_cliente) 
VALUES ('Luka', 'Perro', 'Labrador', 28.50, 1);

INSERT INTO MASCOTA (nombre, especie, raza, peso, id_cliente) 
VALUES ('Luna', 'Gato', 'Siamés', 4.20, 1);

INSERT INTO MASCOTA (nombre, especie, raza, peso, id_cliente) 
VALUES ('Molly', 'Perro', 'Mixto', 32.80, 2);

INSERT INTO MASCOTA (nombre, especie, raza, peso, id_cliente) 
VALUES ('Duke', 'Gato', 'Persa', 3.50, 3);

INSERT INTO MASCOTA (nombre, especie, raza, peso, id_cliente) 
VALUES ('Toby', 'Perro', 'Golden Retriever', 30.00, 4);

INSERT INTO MASCOTA (nombre, especie, raza, peso, id_cliente) 
VALUES ('Pelusa', 'Gato', 'Angora', 3.80, 5);

INSERT INTO MASCOTA (nombre, especie, raza, peso, id_cliente) 
VALUES ('Rocky', 'Perro', 'Bulldog', 25.60, 6);

COMMIT;

------------------------------------------------------------------
--Inserts para VACUNA

INSERT INTO VACUNA (nombre, descripcion) 
VALUES ('Rabia', 'Vacuna contra la rabia para perros y gatos');

INSERT INTO VACUNA (nombre, descripcion) 
VALUES ('Parvovirus', 'Protección contra parvovirus canino');

INSERT INTO VACUNA (nombre, descripcion) 
VALUES ('Moquillo', 'Vacuna contra el moquillo canino');

INSERT INTO VACUNA (nombre, descripcion) 
VALUES ('Triple Felina', 'Vacuna contra rinotraqueitis, calicivirus y panleucopenia');

INSERT INTO VACUNA (nombre, descripcion) 
VALUES ('Leucemia Felina', 'Protección contra la leucemia felina');

INSERT INTO VACUNA (nombre, descripcion) 
VALUES ('Polivalente Canina', 'Vacuna múltiple para perros');

INSERT INTO VACUNA (nombre, descripcion) 
VALUES ('Tos de las Perreras', 'Protección contra bordetella bronchiseptica');

COMMIT;

---------------------------------------------------------------------
--Inserts para PRODUCTO

INSERT INTO PRODUCTO (nombre, descripcion, precio, stock) 
VALUES ('Alimento Premium Perro Adulto', 'Alimento balanceado 15kg', 25000.00, 50);

INSERT INTO PRODUCTO (nombre, descripcion, precio, stock) 
VALUES ('Alimento Gato Adulto', 'Alimento balanceado 7kg', 18000.00, 40);

INSERT INTO PRODUCTO (nombre, descripcion, precio, stock) 
VALUES ('Antipulgas Pipeta', 'Pipeta antipulgas y garrapatas', 8500.00, 100);

INSERT INTO PRODUCTO (nombre, descripcion, precio, stock) 
VALUES ('Desparasitante Interno', 'Tabletas desparasitantes', 3500.00, 80);

INSERT INTO PRODUCTO (nombre, descripcion, precio, stock) 
VALUES ('Shampoo Medicado', 'Shampoo para piel sensible 500ml', 6500.00, 60);

INSERT INTO PRODUCTO (nombre, descripcion, precio, stock) 
VALUES ('Collar Antipulgas', 'Collar protección 8 meses', 7200.00, 45);

INSERT INTO PRODUCTO (nombre, descripcion, precio, stock) 
VALUES ('Vitaminas Multiples', 'Suplemento vitamínico 60 tabletas', 9800.00, 35);

COMMIT;

------------------------------------------------------------------
--Inserts para CITA

INSERT INTO CITA (fecha, hora, estado, id_mascota, id_empleado) 
VALUES (TO_DATE('05-11-2025', 'DD-MM-YYYY'), '09:00', 'Confirmada', 1, 1);

INSERT INTO CITA (fecha, hora, estado, id_mascota, id_empleado) 
VALUES (TO_DATE('05-11-2025', 'DD-MM-YYYY'), '10:00', 'Confirmada', 2, 2);

INSERT INTO CITA (fecha, hora, estado, id_mascota, id_empleado) 
VALUES (TO_DATE('06-11-2025', 'DD-MM-YYYY'), '09:30', 'Confirmada', 3, 1);

INSERT INTO CITA (fecha, hora, estado, id_mascota, id_empleado) 
VALUES (TO_DATE('06-11-2025', 'DD-MM-YYYY'), '11:00', 'Pendiente', 4, 6);

INSERT INTO CITA (fecha, hora, estado, id_mascota, id_empleado) 
VALUES (TO_DATE('07-11-2025', 'DD-MM-YYYY'), '14:00', 'Confirmada', 5, 2);

INSERT INTO CITA (fecha, hora, estado, id_mascota, id_empleado) 
VALUES (TO_DATE('07-11-2025', 'DD-MM-YYYY'), '15:30', 'Cancelada', 6, 1);

INSERT INTO CITA (fecha, hora, estado, id_mascota, id_empleado) 
VALUES (TO_DATE('08-11-2025', 'DD-MM-YYYY'), '10:30', 'Confirmada', 7, 6);

COMMIT;

------------------------------------------------------------------
--Inserts para VENTA

INSERT INTO VENTA (fecha, hora, total, id_cliente, id_empleado) 
VALUES (TO_DATE('01-11-2025', 'DD-MM-YYYY'), '10:30', 33500.00, 1, 5);

INSERT INTO VENTA (fecha, hora, total, id_cliente, id_empleado) 
VALUES (TO_DATE('01-11-2025', 'DD-MM-YYYY'), '11:45', 18000.00, 2, 5);

INSERT INTO VENTA (fecha, hora, total, id_cliente, id_empleado) 
VALUES (TO_DATE('02-11-2025', 'DD-MM-YYYY'), '09:15', 15700.00, 3, 4);

INSERT INTO VENTA (fecha, hora, total, id_cliente, id_empleado) 
VALUES (TO_DATE('02-11-2025', 'DD-MM-YYYY'), '14:20', 43000.00, 4, 5);

INSERT INTO VENTA (fecha, hora, total, id_cliente, id_empleado) 
VALUES (TO_DATE('03-11-2025', 'DD-MM-YYYY'), '16:00', 12000.00, 5, 4);

INSERT INTO VENTA (fecha, hora, total, id_cliente, id_empleado) 
VALUES (TO_DATE('04-11-2025', 'DD-MM-YYYY'), '10:00', 25000.00, 6, 5);

INSERT INTO VENTA (fecha, hora, total, id_cliente, id_empleado) 
VALUES (TO_DATE('04-11-2025', 'DD-MM-YYYY'), '15:30', 9800.00, 7, 4);

COMMIT;

------------------------------------------------------------------
--Inserts para APLICACION_VACUNA

INSERT INTO APLICACION_VACUNA (fecha, lote, proximo_refuerzo, id_mascota, id_vacuna, id_empleado) 
VALUES (TO_DATE('15-10-2025', 'DD-MM-YYYY'), 'LOTE-2025-001', TO_DATE('15-10-2026', 'DD-MM-YYYY'), 1, 1, 1);

INSERT INTO APLICACION_VACUNA (fecha, lote, proximo_refuerzo, id_mascota, id_vacuna, id_empleado) 
VALUES (TO_DATE('16-10-2025', 'DD-MM-YYYY'), 'LOTE-2025-002', TO_DATE('16-10-2026', 'DD-MM-YYYY'), 2, 4, 2);

INSERT INTO APLICACION_VACUNA (fecha, lote, proximo_refuerzo, id_mascota, id_vacuna, id_empleado) 
VALUES (TO_DATE('18-10-2025', 'DD-MM-YYYY'), 'LOTE-2025-003', TO_DATE('18-10-2026', 'DD-MM-YYYY'), 3, 2, 1);

INSERT INTO APLICACION_VACUNA (fecha, lote, proximo_refuerzo, id_mascota, id_vacuna, id_empleado) 
VALUES (TO_DATE('20-10-2025', 'DD-MM-YYYY'), 'LOTE-2025-004', TO_DATE('20-10-2026', 'DD-MM-YYYY'), 4, 5, 6);

INSERT INTO APLICACION_VACUNA (fecha, lote, proximo_refuerzo, id_mascota, id_vacuna, id_empleado) 
VALUES (TO_DATE('22-10-2025', 'DD-MM-YYYY'), 'LOTE-2025-005', TO_DATE('22-10-2026', 'DD-MM-YYYY'), 5, 6, 2);

INSERT INTO APLICACION_VACUNA (fecha, lote, proximo_refuerzo, id_mascota, id_vacuna, id_empleado) 
VALUES (TO_DATE('25-10-2025', 'DD-MM-YYYY'), 'LOTE-2025-006', TO_DATE('25-10-2026', 'DD-MM-YYYY'), 6, 4, 1);

INSERT INTO APLICACION_VACUNA (fecha, lote, proximo_refuerzo, id_mascota, id_vacuna, id_empleado) 
VALUES (TO_DATE('28-10-2025', 'DD-MM-YYYY'), 'LOTE-2025-007', TO_DATE('28-10-2026', 'DD-MM-YYYY'), 7, 1, 6);

COMMIT;

------------------------------------------------------------------
--Inserts para DETALLE_VENTA

INSERT INTO DETALLE_VENTA (cantidad, precio_unitario, subtotal, id_venta, id_producto) 
VALUES (1, 25000.00, 25000.00, 1, 1);

INSERT INTO DETALLE_VENTA (cantidad, precio_unitario, subtotal, id_venta, id_producto) 
VALUES (1, 8500.00, 8500.00, 1, 3);

INSERT INTO DETALLE_VENTA (cantidad, precio_unitario, subtotal, id_venta, id_producto) 
VALUES (1, 18000.00, 18000.00, 2, 2);

INSERT INTO DETALLE_VENTA (cantidad, precio_unitario, subtotal, id_venta, id_producto) 
VALUES (2, 7200.00, 14400.00, 3, 6);

INSERT INTO DETALLE_VENTA (cantidad, precio_unitario, subtotal, id_venta, id_producto) 
VALUES (1, 25000.00, 25000.00, 4, 1);

INSERT INTO DETALLE_VENTA (cantidad, precio_unitario, subtotal, id_venta, id_producto) 
VALUES (2, 18000.00, 36000.00, 4, 2);

INSERT INTO DETALLE_VENTA (cantidad, precio_unitario, subtotal, id_venta, id_producto) 
VALUES (3, 3500.00, 10500.00, 5, 4);

COMMIT;


-----------------------------------------------------------------------------------------------
-- CRUDS / PROCEDIMIENTOS ALMACENADOS
---------------------------------------------
-- VALIDACIÓN DE USUARIO (LOGIN)

-- Procedimiento para VALIDAR usuario (verificar credenciales)
CREATE OR REPLACE PROCEDURE SP_VALIDAR_USUARIO(
    p_nombre_usuario    IN VARCHAR2,
    p_contrasena        IN VARCHAR2,
    p_valido            OUT NUMBER,
    p_id_usuario        OUT NUMBER,
    p_mensaje           OUT VARCHAR2
) AS
    v_count NUMBER;
BEGIN
    -- Buscar si existe un usuario con ese nombre y contraseña
    SELECT COUNT(*), MAX(id_usuario)
    INTO v_count, p_id_usuario
    FROM USUARIO
    WHERE nombre_usuario = p_nombre_usuario
      AND contrasena = p_contrasena;
    
    -- Si encontró el usuario
    IF v_count = 1 THEN
        p_valido := 1;
        p_mensaje := 'Usuario válido';
    ELSE
        -- Verificar si existe el usuario pero la contraseña es incorrecta
        SELECT COUNT(*)
        INTO v_count
        FROM USUARIO
        WHERE nombre_usuario = p_nombre_usuario;
        
        IF v_count = 1 THEN
            p_valido := 0;
            p_id_usuario := NULL;
            p_mensaje := 'Contraseña incorrecta';
        ELSE
            p_valido := 0;
            p_id_usuario := NULL;
            p_mensaje := 'Usuario no existe';
        END IF;
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        p_valido := 0;
        p_id_usuario := NULL;
        p_mensaje := 'Error al validar usuario: ' || SQLERRM;
END SP_VALIDAR_USUARIO;
/


----------------------------------------------------------------
-- TABLA CLIENTE
----------------------------------------------------------------
CREATE OR REPLACE PACKAGE PKG_CLIENTE AS
    
    -- ============ PROCEDIMIENTOS CRUD ============
    PROCEDURE SP_INSERT_CLIENTE(
        p_cedula        IN VARCHAR2,
        p_nombre        IN VARCHAR2,
        p_apellido1     IN VARCHAR2,
        p_apellido2     IN VARCHAR2,
        p_telefono      IN VARCHAR2,
        p_correo        IN VARCHAR2,
        p_mensaje       OUT VARCHAR2
    );
    
    PROCEDURE SP_UPDATE_CLIENTE(
        p_id_cliente    IN NUMBER,
        p_cedula        IN VARCHAR2,
        p_nombre        IN VARCHAR2,
        p_apellido1     IN VARCHAR2,
        p_apellido2     IN VARCHAR2,
        p_telefono      IN VARCHAR2,
        p_correo        IN VARCHAR2,
        p_mensaje       OUT VARCHAR2
    );
    
    PROCEDURE SP_DELETE_CLIENTE(
        p_id_cliente    IN NUMBER,
        p_mensaje       OUT VARCHAR2
    );
    
    PROCEDURE SP_SELECT_CLIENTES(
        p_cursor OUT SYS_REFCURSOR
    );
    
    -- SQL DINÁMICO
    PROCEDURE SP_BUSCAR_CLIENTE_DINAMICO(
        p_campo IN VARCHAR2,
        p_valor IN VARCHAR2,
        p_cursor OUT SYS_REFCURSOR
    );
    
    -- ============ CURSOR EXPLÍCITO ============
    PROCEDURE SP_LISTAR_CLIENTES_CURSOR;
    
    -- ============ FUNCIONES ============
    FUNCTION FN_CONTAR_MASCOTAS_CLIENTE(p_id_cliente IN NUMBER) RETURN NUMBER;
    
    -- ============ EXPRESIONES REGULARES ============
    FUNCTION FN_VALIDAR_CEDULA(p_cedula IN VARCHAR2) RETURN NUMBER;
    FUNCTION FN_VALIDAR_EMAIL(p_email IN VARCHAR2) RETURN NUMBER;
    FUNCTION FN_VALIDAR_TELEFONO(p_telefono IN VARCHAR2) RETURN NUMBER;
    
END PKG_CLIENTE;
/

-------------------------CUERPO PAQUETE------------------
CREATE OR REPLACE PACKAGE BODY PKG_CLIENTE AS

    -- ============ FUNCIONES DE VALIDACIÓN CON EXPRESIONES REGULARES ============
    
    -- Validar formato de cédula costarricense (N-NNNN-NNNN)
    FUNCTION FN_VALIDAR_CEDULA(p_cedula IN VARCHAR2) RETURN NUMBER IS
    BEGIN
        IF REGEXP_LIKE(p_cedula, '^\d-\d{4}-\d{4}$') THEN
            RETURN 1;
        ELSE
            RETURN 0;
        END IF;
    EXCEPTION
        WHEN OTHERS THEN
            RETURN 0;
    END FN_VALIDAR_CEDULA;
    
    -- Validar formato de email
    FUNCTION FN_VALIDAR_EMAIL(p_email IN VARCHAR2) RETURN NUMBER IS
    BEGIN
        IF REGEXP_LIKE(p_email, '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$') THEN
            RETURN 1;
        ELSE
            RETURN 0;
        END IF;
    EXCEPTION
        WHEN OTHERS THEN
            RETURN 0;
    END FN_VALIDAR_EMAIL;
    
    -- Validar formato de teléfono (NNNN-NNNN)
    FUNCTION FN_VALIDAR_TELEFONO(p_telefono IN VARCHAR2) RETURN NUMBER IS
    BEGIN
        IF REGEXP_LIKE(p_telefono, '^\d{4}-\d{4}$') THEN
            RETURN 1;
        ELSE
            RETURN 0;
        END IF;
    EXCEPTION
        WHEN OTHERS THEN
            RETURN 0;
    END FN_VALIDAR_TELEFONO;

    -- ============ CURSOR EXPLÍCITO ============
    PROCEDURE SP_LISTAR_CLIENTES_CURSOR AS
        CURSOR cur_clientes IS 
            SELECT id_cliente, cedula, nombre, apellido1, apellido2, telefono, correo
            FROM CLIENTE
            ORDER BY apellido1, nombre;
        
        v_cliente cur_clientes%ROWTYPE;
        v_contador NUMBER := 0;
    BEGIN
        DBMS_OUTPUT.PUT_LINE('===== LISTADO DE CLIENTES (CURSOR EXPLÍCITO) =====');
        DBMS_OUTPUT.PUT_LINE(' ');
        
        OPEN cur_clientes;
        
        LOOP
            FETCH cur_clientes INTO v_cliente;
            EXIT WHEN cur_clientes%NOTFOUND;
            
            v_contador := v_contador + 1;
            
            DBMS_OUTPUT.PUT_LINE('Cliente #' || v_contador);
            DBMS_OUTPUT.PUT_LINE('  ID: ' || v_cliente.id_cliente);
            DBMS_OUTPUT.PUT_LINE('  Cédula: ' || v_cliente.cedula);
            DBMS_OUTPUT.PUT_LINE('  Nombre: ' || v_cliente.nombre || ' ' || 
                                v_cliente.apellido1 || ' ' || 
                                NVL(v_cliente.apellido2, ''));
            DBMS_OUTPUT.PUT_LINE('  Teléfono: ' || v_cliente.telefono);
            DBMS_OUTPUT.PUT_LINE('  Correo: ' || v_cliente.correo);
            DBMS_OUTPUT.PUT_LINE('  ---');
        END LOOP;
        
        CLOSE cur_clientes;
        
        DBMS_OUTPUT.PUT_LINE(' ');
        DBMS_OUTPUT.PUT_LINE('Total de clientes: ' || v_contador);
        
    EXCEPTION
        WHEN OTHERS THEN
            IF cur_clientes%ISOPEN THEN
                CLOSE cur_clientes;
            END IF;
            DBMS_OUTPUT.PUT_LINE('Error al listar clientes: ' || SQLERRM);
    END SP_LISTAR_CLIENTES_CURSOR;

    -- ============ PROCEDIMIENTOS CRUD ============
    PROCEDURE SP_INSERT_CLIENTE(
    p_cedula        IN VARCHAR2,
    p_nombre        IN VARCHAR2,
    p_apellido1     IN VARCHAR2,
    p_apellido2     IN VARCHAR2,
    p_telefono      IN VARCHAR2,
    p_correo        IN VARCHAR2,
    p_mensaje       OUT VARCHAR2
) AS
    ex_cedula_invalida EXCEPTION;
    ex_email_invalido EXCEPTION;
    ex_telefono_invalido EXCEPTION;
    ex_datos_incompletos EXCEPTION;
BEGIN
    -- Validar campos obligatorios
    IF TRIM(p_cedula) IS NULL OR TRIM(p_nombre) IS NULL OR TRIM(p_apellido1) IS NULL THEN
        RAISE ex_datos_incompletos;
    END IF;
    
    -- Validar formato de cédula
    IF FN_VALIDAR_CEDULA(p_cedula) = 0 THEN
        RAISE ex_cedula_invalida;
    END IF;
    
    -- Validar email si se proporciona
    IF p_correo IS NOT NULL AND FN_VALIDAR_EMAIL(p_correo) = 0 THEN
        RAISE ex_email_invalido;
    END IF;
    
    -- Validar teléfono si se proporciona
    IF p_telefono IS NOT NULL AND FN_VALIDAR_TELEFONO(p_telefono) = 0 THEN
        RAISE ex_telefono_invalido;
    END IF;
    
    -- Insertar cliente
    INSERT INTO CLIENTE (cedula, nombre, apellido1, apellido2, telefono, correo)
    VALUES (p_cedula, p_nombre, p_apellido1, p_apellido2, p_telefono, p_correo);
    
    COMMIT;
    p_mensaje := 'Cliente insertado exitosamente';
    DBMS_OUTPUT.PUT_LINE('Cliente agregado: ' || p_nombre || ' ' || p_apellido1 || ' (Cédula: ' || p_cedula || ')');
    
EXCEPTION
    WHEN ex_datos_incompletos THEN
        p_mensaje := 'Error: Los campos cédula, nombre y primer apellido son obligatorios';
        ROLLBACK;
        
    WHEN ex_cedula_invalida THEN
        p_mensaje := 'Error: Formato de cédula inválido (use formato N-NNNN-NNNN)';
        ROLLBACK;
        
    WHEN ex_email_invalido THEN
        p_mensaje := 'Error: Formato de email inválido';
        ROLLBACK;
        
    WHEN ex_telefono_invalido THEN
        p_mensaje := 'Error: Formato de teléfono inválido (use formato NNNN-NNNN)';
        ROLLBACK;
        
    WHEN DUP_VAL_ON_INDEX THEN
        p_mensaje := 'Error: La cédula ' || p_cedula || ' ya está registrada';
        ROLLBACK;
        
    WHEN OTHERS THEN
        p_mensaje := 'Error al insertar cliente: ' || SQLERRM;
        DBMS_OUTPUT.PUT_LINE('Error inesperado: ' || SQLERRM);
        ROLLBACK;
END SP_INSERT_CLIENTE;

PROCEDURE SP_UPDATE_CLIENTE(
    p_id_cliente    IN NUMBER,
    p_cedula        IN VARCHAR2,
    p_nombre        IN VARCHAR2,
    p_apellido1     IN VARCHAR2,
    p_apellido2     IN VARCHAR2,
    p_telefono      IN VARCHAR2,
    p_correo        IN VARCHAR2,
    p_mensaje       OUT VARCHAR2
) AS
    v_count NUMBER;
    v_nombre_anterior VARCHAR2(150);
    ex_cliente_no_existe EXCEPTION;
BEGIN
    -- Verificar existencia del cliente
    SELECT COUNT(*), MAX(nombre || ' ' || apellido1)
    INTO v_count, v_nombre_anterior
    FROM CLIENTE
    WHERE id_cliente = p_id_cliente;
    
    IF v_count = 0 THEN
        RAISE ex_cliente_no_existe;
    END IF;
    
    -- Actualizar datos
    UPDATE CLIENTE
    SET cedula = p_cedula,
        nombre = p_nombre,
        apellido1 = p_apellido1,
        apellido2 = p_apellido2,
        telefono = p_telefono,
        correo = p_correo
    WHERE id_cliente = p_id_cliente;
    
    COMMIT;
    p_mensaje := 'Cliente actualizado exitosamente';
    DBMS_OUTPUT.PUT_LINE('Cliente actualizado: ' || v_nombre_anterior || ' → ' || p_nombre || ' ' || p_apellido1);
    
EXCEPTION
    WHEN ex_cliente_no_existe THEN
        p_mensaje := 'Error: Cliente no encontrado con ID: ' || p_id_cliente;
        
    WHEN DUP_VAL_ON_INDEX THEN
        p_mensaje := 'Error: La cédula ' || p_cedula || ' ya está registrada para otro cliente';
        ROLLBACK;
        
    WHEN OTHERS THEN
        p_mensaje := 'Error al actualizar cliente: ' || SQLERRM;
        ROLLBACK;
END SP_UPDATE_CLIENTE;

PROCEDURE SP_DELETE_CLIENTE(
    p_id_cliente    IN NUMBER,
    p_mensaje       OUT VARCHAR2
) AS
    v_mascotas NUMBER;
    v_nombre_cliente VARCHAR2(150);
    ex_tiene_mascotas EXCEPTION;
BEGIN
    -- Obtener nombre del cliente
    BEGIN
        SELECT nombre || ' ' || apellido1 INTO v_nombre_cliente
        FROM CLIENTE
        WHERE id_cliente = p_id_cliente;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            p_mensaje := 'Error: Cliente no encontrado con ID: ' || p_id_cliente;
            RETURN;
    END;
    
    -- Verificar si tiene mascotas registradas
    v_mascotas := FN_CONTAR_MASCOTAS_CLIENTE(p_id_cliente);
    
    IF v_mascotas > 0 THEN
        RAISE ex_tiene_mascotas;
    END IF;
    
    -- Eliminar cliente
    DELETE FROM CLIENTE WHERE id_cliente = p_id_cliente;
    
    COMMIT;
    p_mensaje := 'Cliente eliminado exitosamente';
    DBMS_OUTPUT.PUT_LINE('Cliente eliminado: ' || v_nombre_cliente || ' (ID: ' || p_id_cliente || ')');
    
EXCEPTION
    WHEN ex_tiene_mascotas THEN
        p_mensaje := 'Error: No se puede eliminar. El cliente tiene ' || v_mascotas || ' mascota(s) registrada(s)';
        DBMS_OUTPUT.PUT_LINE('Intento de eliminar cliente con mascotas: ' || v_nombre_cliente);
        
    WHEN OTHERS THEN
        p_mensaje := 'Error al eliminar cliente: ' || SQLERRM;
        ROLLBACK;
END SP_DELETE_CLIENTE;

PROCEDURE SP_SELECT_CLIENTES(
    p_cursor OUT SYS_REFCURSOR
) AS
BEGIN
    OPEN p_cursor FOR
        SELECT id_cliente, 
               cedula, 
               nombre, 
               apellido1, 
               apellido2, 
               telefono, 
               correo
        FROM CLIENTE
        ORDER BY apellido1, apellido2, nombre;
        
    DBMS_OUTPUT.PUT_LINE('Consulta de clientes ejecutada exitosamente');
    
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('Error al consultar clientes: ' || SQLERRM);
END SP_SELECT_CLIENTES;

PROCEDURE SP_BUSCAR_CLIENTE_DINAMICO(
    p_campo IN VARCHAR2,
    p_valor IN VARCHAR2,
    p_cursor OUT SYS_REFCURSOR
) AS
    v_sql VARCHAR2(1000);
    v_mensaje VARCHAR2(500);
    ex_campo_invalido EXCEPTION;
BEGIN
    -- Validar que el campo sea permitido
    IF UPPER(p_campo) NOT IN ('CEDULA', 'NOMBRE', 'APELLIDO1', 'APELLIDO2', 'TELEFONO', 'CORREO') THEN
        RAISE ex_campo_invalido;
    END IF;
    
    -- Construcción dinámica de SQL
    v_sql := 'SELECT id_cliente, cedula, nombre, apellido1, apellido2, telefono, correo ' ||
             'FROM CLIENTE ' ||
             'WHERE UPPER(' || p_campo || ') LIKE UPPER(:valor) ' ||
             'ORDER BY apellido1, nombre';
    
    -- Ejecutar consulta dinámica
    OPEN p_cursor FOR v_sql USING '%' || p_valor || '%';
    
    DBMS_OUTPUT.PUT_LINE('Búsqueda dinámica ejecutada - Campo: ' || p_campo || ', Valor: ' || p_valor);
    
EXCEPTION
    WHEN ex_campo_invalido THEN
        v_mensaje := 'Error: Campo de búsqueda no válido';
        DBMS_OUTPUT.PUT_LINE('Intento de búsqueda con campo inválido: ' || p_campo);
        OPEN p_cursor FOR SELECT * FROM CLIENTE WHERE 1=0;
        
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('Error en búsqueda dinámica: ' || SQLERRM);
        OPEN p_cursor FOR SELECT * FROM CLIENTE WHERE 1=0;
END SP_BUSCAR_CLIENTE_DINAMICO;

FUNCTION FN_CONTAR_MASCOTAS_CLIENTE(p_id_cliente IN NUMBER) RETURN NUMBER IS
    v_count NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_count
    FROM MASCOTA
    WHERE id_cliente = p_id_cliente;
    
    RETURN v_count;
    
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('Error al contar mascotas: ' || SQLERRM);
        RETURN 0;
END FN_CONTAR_MASCOTAS_CLIENTE;

END PKG_CLIENTE;
/


CREATE OR REPLACE PACKAGE PKG_EMPLEADOS AS
-- ============ PROCEDIMIENTOS CRUD ============
PROCEDURE SP_INSERT_EMPLEADO(
    p_cedula        IN VARCHAR2,
    p_nombre        IN VARCHAR2,
    p_apellido1     IN VARCHAR2,
    p_apellido2     IN VARCHAR2,
    p_telefono      IN VARCHAR2,
    p_rol           IN VARCHAR2,
    p_mensaje       OUT VARCHAR2
);

PROCEDURE SP_UPDATE_EMPLEADO(
    p_id_empleado   IN NUMBER,
    p_cedula        IN VARCHAR2,
    p_nombre        IN VARCHAR2,
    p_apellido1     IN VARCHAR2,
    p_apellido2     IN VARCHAR2,
    p_telefono      IN VARCHAR2,
    p_rol           IN VARCHAR2,
    p_mensaje       OUT VARCHAR2
);

PROCEDURE SP_DELETE_EMPLEADO(
    p_id_empleado   IN NUMBER,
    p_mensaje       OUT VARCHAR2
);

PROCEDURE SP_SELECT_EMPLEADOS(
    p_cursor OUT SYS_REFCURSOR
);

-- SQL DINÁMICO
PROCEDURE SP_BUSCAR_EMPLEADOS(
    p_criterio      IN VARCHAR2,
    p_valor         IN VARCHAR2,
    p_cursor        OUT SYS_REFCURSOR
);

-- ============ CURSOR EXPLÍCITO ============
PROCEDURE SP_LISTAR_EMPLEADOS_POR_ROL(p_rol IN VARCHAR2);

-- ============ FUNCIONES ============
FUNCTION FN_TOTAL_EMPLEADOS RETURN NUMBER;
FUNCTION FN_CONTAR_POR_ROL(p_rol IN VARCHAR2) RETURN NUMBER;

-- ============ EXPRESIONES REGULARES ============
FUNCTION FN_VALIDAR_CEDULA_EMPLEADO(p_cedula IN VARCHAR2) RETURN NUMBER;

END PKG_EMPLEADOS;
/

CREATE OR REPLACE PACKAGE BODY PKG_EMPLEADOS AS PKG_EMPLEADOS

-- ============ EXPRESIÓN REGULAR ============
FUNCTION FN_VALIDAR_CEDULA_EMPLEADO(p_cedula IN VARCHAR2) RETURN NUMBER IS
BEGIN
    IF REGEXP_LIKE(p_cedula, '^\d-\d{4}-\d{4}$') THEN
        RETURN 1;
    ELSE
        RETURN 0;
    END IF;
END FN_VALIDAR_CEDULA_EMPLEADO;

-- ============ CURSOR EXPLÍCITO ============
PROCEDURE SP_LISTAR_EMPLEADOS_POR_ROL(p_rol IN VARCHAR2) AS
    CURSOR cur_empleados IS
        SELECT id_empleado, cedula, nombre, apellido1, apellido2, telefono, rol
        FROM EMPLEADO
        WHERE UPPER(rol) = UPPER(p_rol)
        ORDER BY nombre, apellido1;
    
    v_empleado cur_empleados%ROWTYPE;
    v_contador NUMBER := 0;
BEGIN
    DBMS_OUTPUT.PUT_LINE('===== EMPLEADOS CON ROL: ' || UPPER(p_rol) || ' =====');
    DBMS_OUTPUT.PUT_LINE(' ');
    
    OPEN cur_empleados;
    
    LOOP
        FETCH cur_empleados INTO v_empleado;
        EXIT WHEN cur_empleados%NOTFOUND;
        
        v_contador := v_contador + 1;
        DBMS_OUTPUT.PUT_LINE(v_contador || '. ' || v_empleado.nombre || ' ' || 
                            v_empleado.apellido1 || ' - Cédula: ' || v_empleado.cedula);
    END LOOP;
    
    CLOSE cur_empleados;
    
    DBMS_OUTPUT.PUT_LINE(' ');
    DBMS_OUTPUT.PUT_LINE('Total: ' || v_contador || ' empleado(s)');
    
EXCEPTION
    WHEN OTHERS THEN
        IF cur_empleados%ISOPEN THEN
            CLOSE cur_empleados;
        END IF;
        DBMS_OUTPUT.PUT_LINE('Error: ' || SQLERRM);
END SP_LISTAR_EMPLEADOS_POR_ROL;

-- ============ PROCEDIMIENTOS CRUD ============

PROCEDURE SP_INSERT_EMPLEADO(
    p_cedula        IN VARCHAR2,
    p_nombre        IN VARCHAR2,
    p_apellido1     IN VARCHAR2,
    p_apellido2     IN VARCHAR2,
    p_telefono      IN VARCHAR2,
    p_rol           IN VARCHAR2,
    p_mensaje       OUT VARCHAR2
) AS
BEGIN
    INSERT INTO EMPLEADO (cedula, nombre, apellido1, apellido2, telefono, rol)
    VALUES (p_cedula, p_nombre, p_apellido1, p_apellido2, p_telefono, p_rol);
    
    COMMIT;
    p_mensaje := 'Empleado insertado exitosamente';
    
EXCEPTION
    WHEN DUP_VAL_ON_INDEX THEN
        p_mensaje := 'Error: Ya existe un empleado con la cédula ' || p_cedula;
        ROLLBACK;
    WHEN OTHERS THEN
        p_mensaje := 'Error al insertar empleado: ' || SQLERRM;
        ROLLBACK;
END SP_INSERT_EMPLEADO;

PROCEDURE SP_UPDATE_EMPLEADO(
    p_id_empleado   IN NUMBER,
    p_cedula        IN VARCHAR2,
    p_nombre        IN VARCHAR2,
    p_apellido1     IN VARCHAR2,
    p_apellido2     IN VARCHAR2,
    p_telefono      IN VARCHAR2,
    p_rol           IN VARCHAR2,
    p_mensaje       OUT VARCHAR2
) AS
BEGIN
    UPDATE EMPLEADO
    SET cedula = p_cedula,
        nombre = p_nombre,
        apellido1 = p_apellido1,
        apellido2 = p_apellido2,
        telefono = p_telefono,
        rol = p_rol
    WHERE id_empleado = p_id_empleado;
    
    IF SQL%ROWCOUNT = 0 THEN
        p_mensaje := 'No se encontró el empleado con ID: ' || p_id_empleado;
    ELSE
        COMMIT;
        p_mensaje := 'Empleado actualizado exitosamente';
    END IF;
    
EXCEPTION
    WHEN DUP_VAL_ON_INDEX THEN
        p_mensaje := 'Error: La cédula ' || p_cedula || ' ya existe';
        ROLLBACK;
    WHEN OTHERS THEN
        p_mensaje := 'Error al actualizar empleado: ' || SQLERRM;
        ROLLBACK;
END SP_UPDATE_EMPLEADO;

PROCEDURE SP_DELETE_EMPLEADO(
    p_id_empleado   IN NUMBER,
    p_mensaje       OUT VARCHAR2
) AS
BEGIN
    DELETE FROM EMPLEADO WHERE id_empleado = p_id_empleado;
    
    IF SQL%ROWCOUNT = 0 THEN
        p_mensaje := 'No se encontró el empleado con ID: ' || p_id_empleado;
    ELSE
        COMMIT;
        p_mensaje := 'Empleado eliminado exitosamente';
    END IF;
    
EXCEPTION
    WHEN OTHERS THEN
        p_mensaje := 'Error al eliminar empleado: ' || SQLERRM;
        ROLLBACK;
END SP_DELETE_EMPLEADO;

PROCEDURE SP_SELECT_EMPLEADOS(
    p_cursor OUT SYS_REFCURSOR
) AS
BEGIN
    OPEN p_cursor FOR
        SELECT id_empleado, cedula, nombre, apellido1, apellido2, telefono, rol
        FROM EMPLEADO
        ORDER BY nombre, apellido1;
END SP_SELECT_EMPLEADOS;

PROCEDURE SP_BUSCAR_EMPLEADOS(
    p_criterio      IN VARCHAR2,
    p_valor         IN VARCHAR2,
    p_cursor        OUT SYS_REFCURSOR
) AS
    v_sql VARCHAR2(2000);
BEGIN
    v_sql := 'SELECT id_empleado, cedula, nombre, apellido1, apellido2, ' ||
             'nombre || '' '' || apellido1 || '' '' || NVL(apellido2, '''') AS nombre_completo, ' ||
             'telefono, rol ' ||
             'FROM EMPLEADO WHERE 1=1 ';
    
    CASE UPPER(p_criterio)
        WHEN 'NOMBRE' THEN
            IF p_valor IS NOT NULL THEN
                v_sql := v_sql || 
                        'AND (UPPER(nombre) LIKE ''%' || UPPER(REPLACE(p_valor, '''', '''''')) || '%'' ' ||
                        'OR UPPER(apellido1) LIKE ''%' || UPPER(REPLACE(p_valor, '''', '''''')) || '%'' ' ||
                        'OR UPPER(apellido2) LIKE ''%' || UPPER(REPLACE(p_valor, '''', '''''')) || '%'') ';
            END IF;
        
        WHEN 'ROL' THEN
            IF p_valor IS NOT NULL THEN
                v_sql := v_sql || 
                        'AND UPPER(rol) LIKE ''%' || UPPER(REPLACE(p_valor, '''', '''''')) || '%'' ';
            END IF;
        
        WHEN 'TODOS' THEN
            NULL;
        
        ELSE
            NULL;
    END CASE;
    
    v_sql := v_sql || 'ORDER BY nombre, apellido1';
    
    OPEN p_cursor FOR v_sql;
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE_APPLICATION_ERROR(-20001, 'Error en búsqueda: ' || SQLERRM);
END SP_BUSCAR_EMPLEADOS;

FUNCTION FN_TOTAL_EMPLEADOS RETURN NUMBER AS
    v_total NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_total FROM EMPLEADO;
    RETURN v_total;
EXCEPTION
    WHEN OTHERS THEN
        RETURN 0;
END FN_TOTAL_EMPLEADOS;

FUNCTION FN_CONTAR_POR_ROL(p_rol IN VARCHAR2) RETURN NUMBER AS
    v_cantidad NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_cantidad
    FROM EMPLEADO
    WHERE UPPER(rol) = UPPER(p_rol);
    
    RETURN v_cantidad;
EXCEPTION
    WHEN OTHERS THEN
        RETURN 0;
END FN_CONTAR_POR_ROL;

END PKG_EMPLEADOS;
/ 

CREATE OR REPLACE PACKAGE PKG_MASCOTAS AS

-- ============ PROCEDIMIENTOS CRUD ============
PROCEDURE SP_INSERT_MASCOTA(
    p_nombre        IN VARCHAR2,
    p_especie       IN VARCHAR2,
    p_raza          IN VARCHAR2,
    p_peso          IN NUMBER,
    p_id_cliente    IN NUMBER,
    p_mensaje       OUT VARCHAR2
);

PROCEDURE SP_UPDATE_MASCOTA(
    p_id_mascota    IN NUMBER,
    p_nombre        IN VARCHAR2,
    p_especie       IN VARCHAR2,
    p_raza          IN VARCHAR2,
    p_peso          IN NUMBER,
    p_id_cliente    IN NUMBER,
    p_mensaje       OUT VARCHAR2
);

PROCEDURE SP_DELETE_MASCOTA(
    p_id_mascota    IN NUMBER,
    p_mensaje       OUT VARCHAR2
);

PROCEDURE SP_SELECT_MASCOTAS(
    p_cursor OUT SYS_REFCURSOR
);

PROCEDURE SP_SELECT_MASCOTAS_POR_CLIENTE(
    p_id_cliente    IN NUMBER,
    p_cursor        OUT SYS_REFCURSOR
);

-- SQL DINÁMICO
PROCEDURE SP_BUSCAR_MASCOTAS(
    p_criterio      IN VARCHAR2,
    p_valor         IN VARCHAR2,
    p_cursor        OUT SYS_REFCURSOR
);

-- ============ CURSOR EXPLÍCITO ============
PROCEDURE SP_LISTAR_MASCOTAS_CURSOR;

-- ============ FUNCIONES ============
FUNCTION FN_TOTAL_MASCOTAS RETURN NUMBER;
FUNCTION FN_CONTAR_POR_ESPECIE(p_especie IN VARCHAR2) RETURN NUMBER;

-- ============ EXPRESIÓN REGULAR ============
FUNCTION FN_VALIDAR_NOMBRE_MASCOTA(p_nombre IN VARCHAR2) RETURN NUMBER;

END PKG_MASCOTAS;
/

CREATE OR REPLACE PACKAGE BODY PKG_MASCOTAS ASPKG_MASCOTAS;

-- ============ EXPRESIÓN REGULAR ============
FUNCTION FN_VALIDAR_NOMBRE_MASCOTA(p_nombre IN VARCHAR2) RETURN NUMBER IS
BEGIN
    -- Solo letras y espacios, mínimo 2 caracteres
    IF REGEXP_LIKE(p_nombre, '^[A-Za-zÁÉÍÓÚáéíóúñÑ ]{2,50}$') THEN
        RETURN 1;
    ELSE
        RETURN 0;
    END IF;
END FN_VALIDAR_NOMBRE_MASCOTA;

-- ============ CURSOR EXPLÍCITO ============
PROCEDURE SP_LISTAR_MASCOTAS_CURSOR AS
    CURSOR cur_mascotas IS
        SELECT m.id_mascota, m.nombre, m.especie, m.raza, m.peso,
               c.nombre || ' ' || c.apellido1 AS dueño
        FROM MASCOTA m
        JOIN CLIENTE c ON m.id_cliente = c.id_cliente
        ORDER BY m.nombre;
    
    v_mascota cur_mascotas%ROWTYPE;
    v_contador NUMBER := 0;
BEGIN
    DBMS_OUTPUT.PUT_LINE('===== LISTADO DE MASCOTAS =====');
    DBMS_OUTPUT.PUT_LINE(' ');
    
    OPEN cur_mascotas;
    
    LOOP
        FETCH cur_mascotas INTO v_mascota;
        EXIT WHEN cur_mascotas%NOTFOUND;
        
        v_contador := v_contador + 1;
        DBMS_OUTPUT.PUT_LINE(v_contador || '. ' || v_mascota.nombre || 
                            ' (' || v_mascota.especie || ') - Dueño: ' || v_mascota.dueño);
    END LOOP;
    
    CLOSE cur_mascotas;
    
    DBMS_OUTPUT.PUT_LINE(' ');
    DBMS_OUTPUT.PUT_LINE('Total: ' || v_contador || ' mascota(s)');
    
EXCEPTION
    WHEN OTHERS THEN
        IF cur_mascotas%ISOPEN THEN
            CLOSE cur_mascotas;
        END IF;
        DBMS_OUTPUT.PUT_LINE('Error: ' || SQLERRM);
END SP_LISTAR_MASCOTAS_CURSOR;

-- ============ PROCEDIMIENTOS CRUD ============

PROCEDURE SP_INSERT_MASCOTA(
    p_nombre        IN VARCHAR2,
    p_especie       IN VARCHAR2,
    p_raza          IN VARCHAR2,
    p_peso          IN NUMBER,
    p_id_cliente    IN NUMBER,
    p_mensaje       OUT VARCHAR2
) AS
    v_existe_cliente NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_existe_cliente
    FROM CLIENTE
    WHERE id_cliente = p_id_cliente;
    
    IF v_existe_cliente = 0 THEN
        p_mensaje := 'Error: No existe el cliente con ID: ' || p_id_cliente;
        RETURN;
    END IF;
    
    INSERT INTO MASCOTA (nombre, especie, raza, peso, id_cliente)
    VALUES (p_nombre, p_especie, p_raza, p_peso, p_id_cliente);
    
    COMMIT;
    p_mensaje := 'Mascota insertada exitosamente';
    
EXCEPTION
    WHEN OTHERS THEN
        p_mensaje := 'Error al insertar mascota: ' || SQLERRM;
        ROLLBACK;
END SP_INSERT_MASCOTA;

PROCEDURE SP_UPDATE_MASCOTA(
    p_id_mascota    IN NUMBER,
    p_nombre        IN VARCHAR2,
    p_especie       IN VARCHAR2,
    p_raza          IN VARCHAR2,
    p_peso          IN NUMBER,
    p_id_cliente    IN NUMBER,
    p_mensaje       OUT VARCHAR2
) AS
    v_existe_cliente NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_existe_cliente
    FROM CLIENTE
    WHERE id_cliente = p_id_cliente;
    
    IF v_existe_cliente = 0 THEN
        p_mensaje := 'Error: No existe el cliente con ID: ' || p_id_cliente;
        RETURN;
    END IF;
    
    UPDATE MASCOTA
    SET nombre = p_nombre,
        especie = p_especie,
        raza = p_raza,
        peso = p_peso,
        id_cliente = p_id_cliente
    WHERE id_mascota = p_id_mascota;
    
    IF SQL%ROWCOUNT = 0 THEN
        p_mensaje := 'No se encontró la mascota con ID: ' || p_id_mascota;
    ELSE
        COMMIT;
        p_mensaje := 'Mascota actualizada exitosamente';
    END IF;
    
EXCEPTION
    WHEN OTHERS THEN
        p_mensaje := 'Error al actualizar mascota: ' || SQLERRM;
        ROLLBACK;
END SP_UPDATE_MASCOTA;

PROCEDURE SP_DELETE_MASCOTA(
    p_id_mascota    IN NUMBER,
    p_mensaje       OUT VARCHAR2
) AS
    v_citas NUMBER;
    v_vacunas NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_citas
    FROM CITA WHERE id_mascota = p_id_mascota;
    
    SELECT COUNT(*) INTO v_vacunas
    FROM APLICACION_VACUNA WHERE id_mascota = p_id_mascota;
    
    IF v_citas > 0 OR v_vacunas > 0 THEN
        p_mensaje := 'Error: No se puede eliminar la mascota. Tiene registros asociados: ' ||
                    v_citas || ' citas, ' || v_vacunas || ' vacunaciones';
        RETURN;
    END IF;
    
    DELETE FROM MASCOTA WHERE id_mascota = p_id_mascota;
    
    IF SQL%ROWCOUNT = 0 THEN
        p_mensaje := 'No se encontró la mascota con ID: ' || p_id_mascota;
    ELSE
        COMMIT;
        p_mensaje := 'Mascota eliminada exitosamente';
    END IF;
    
EXCEPTION
    WHEN OTHERS THEN
        p_mensaje := 'Error al eliminar mascota: ' || SQLERRM;
        ROLLBACK;
END SP_DELETE_MASCOTA;

PROCEDURE SP_SELECT_MASCOTAS(
    p_cursor OUT SYS_REFCURSOR
) AS
BEGIN
    OPEN p_cursor FOR
        SELECT m.id_mascota, 
               m.nombre, 
               m.especie, 
               m.raza, 
               m.peso,
               m.id_cliente,
               c.nombre || ' ' || c.apellido1 AS nombre_cliente
        FROM MASCOTA m
        JOIN CLIENTE c ON m.id_cliente = c.id_cliente
        ORDER BY m.nombre;
END SP_SELECT_MASCOTAS;

PROCEDURE SP_SELECT_MASCOTAS_POR_CLIENTE(
    p_id_cliente    IN NUMBER,
    p_cursor        OUT SYS_REFCURSOR
) AS
BEGIN
    OPEN p_cursor FOR
        SELECT m.id_mascota, 
               m.nombre, 
               m.especie, 
               m.raza, 
               m.peso,
               m.id_cliente
        FROM MASCOTA m
        WHERE m.id_cliente = p_id_cliente
        ORDER BY m.nombre;
END SP_SELECT_MASCOTAS_POR_CLIENTE;

PROCEDURE SP_BUSCAR_MASCOTAS(
    p_criterio      IN VARCHAR2,
    p_valor         IN VARCHAR2,
    p_cursor        OUT SYS_REFCURSOR
) AS
    v_sql VARCHAR2(2000);
BEGIN
    v_sql := 'SELECT m.id_mascota, m.nombre, m.especie, m.raza, m.peso, ' ||
             'm.id_cliente, c.nombre || '' '' || c.apellido1 AS nombre_cliente ' ||
                 'FROM MASCOTA m ' ||
                 'JOIN CLIENTE c ON m.id_cliente = c.id_cliente ' ||
                 'WHERE 1=1 ';
        
        CASE UPPER(p_criterio)
            WHEN 'NOMBRE' THEN
                IF p_valor IS NOT NULL THEN
                    v_sql := v_sql || 
                            'AND UPPER(m.nombre) LIKE ''%' || UPPER(REPLACE(p_valor, '''', '''''')) || '%'' ';
                END IF;
            
            WHEN 'ESPECIE' THEN
                IF p_valor IS NOT NULL THEN
                    v_sql := v_sql || 
                            'AND UPPER(m.especie) LIKE ''%' || UPPER(REPLACE(p_valor, '''', '''''')) || '%'' ';
                END IF;
            
            WHEN 'RAZA' THEN
                IF p_valor IS NOT NULL THEN
                    v_sql := v_sql || 
                            'AND UPPER(m.raza) LIKE ''%' || UPPER(REPLACE(p_valor, '''', '''''')) || '%'' ';
                END IF;
            
            WHEN 'CLIENTE' THEN
                IF p_valor IS NOT NULL THEN
                    v_sql := v_sql || 
                            'AND (UPPER(c.nombre) LIKE ''%' || UPPER(REPLACE(p_valor, '''', '''''')) || '%'' ' ||
                            'OR UPPER(c.apellido1) LIKE ''%' || UPPER(REPLACE(p_valor, '''', '''''')) || '%'') ';
                END IF;
            
            WHEN 'TODOS' THEN
                NULL;
            
            ELSE
                NULL;
        END CASE;
        
        v_sql := v_sql || 'ORDER BY m.nombre';
        
        OPEN p_cursor FOR v_sql;
        
    EXCEPTION
        WHEN OTHERS THEN
            RAISE_APPLICATION_ERROR(-20001, 'Error en búsqueda: ' || SQLERRM);
    END SP_BUSCAR_MASCOTAS;
    
    FUNCTION FN_TOTAL_MASCOTAS RETURN NUMBER AS
        v_total NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_total FROM MASCOTA;
        RETURN v_total;
    EXCEPTION
        WHEN OTHERS THEN
            RETURN 0;
    END FN_TOTAL_MASCOTAS;
    
    FUNCTION FN_CONTAR_POR_ESPECIE(p_especie IN VARCHAR2) RETURN NUMBER AS
        v_cantidad NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_cantidad
        FROM MASCOTA
        WHERE UPPER(especie) = UPPER(p_especie);
        
        RETURN v_cantidad;
    EXCEPTION
        WHEN OTHERS THEN
            RETURN 0;
    END FN_CONTAR_POR_ESPECIE;

END PKG_MASCOTAS;
/

----------------------------------------------------------------
-- TABLA VACUNA
----------------------------------------------------------------

CREATE OR REPLACE PACKAGE PKG_VACUNA AS

    -- ============ PROCEDIMIENTOS CRUD ============
    PROCEDURE SP_INSERT_VACUNA(
        p_nombre        IN VARCHAR2,
        p_descripcion   IN VARCHAR2,
        p_mensaje       OUT VARCHAR2
    );

    PROCEDURE SP_UPDATE_VACUNA(
        p_id_vacuna     IN NUMBER,
        p_nombre        IN VARCHAR2,
        p_descripcion   IN VARCHAR2,
        p_mensaje       OUT VARCHAR2
    );

    PROCEDURE SP_DELETE_VACUNA(
        p_id_vacuna     IN NUMBER,
        p_mensaje       OUT VARCHAR2
    );

    PROCEDURE SP_SELECT_VACUNAS(
        p_cursor OUT SYS_REFCURSOR
    );

    -- SQL DINÁMICO
    PROCEDURE SP_BUSCAR_VACUNA_DINAMICO(
        p_campo  IN VARCHAR2,
        p_valor  IN VARCHAR2,
        p_cursor OUT SYS_REFCURSOR
    );
    
    -- ============ CURSOR EXPLÍCITO ============
    PROCEDURE SP_LISTAR_VACUNAS_CURSOR;

    -- ============ FUNCIONES ============
    FUNCTION FN_EXISTE_VACUNA(p_id_vacuna IN NUMBER) RETURN NUMBER;
    FUNCTION FN_CONTAR_VACUNAS RETURN NUMBER;
    
    -- ============ EXPRESIÓN REGULAR ============
    FUNCTION FN_VALIDAR_NOMBRE_VACUNA(p_nombre IN VARCHAR2) RETURN NUMBER;

END PKG_VACUNA;
/

CREATE OR REPLACE PACKAGE BODY PKG_VACUNA AS

    -- ============ EXPRESIÓN REGULAR ============
    FUNCTION FN_VALIDAR_NOMBRE_VACUNA(p_nombre IN VARCHAR2) RETURN NUMBER IS
    BEGIN
        -- Nombre de vacuna: letras, números, espacios y guiones
        IF REGEXP_LIKE(p_nombre, '^[A-Za-z0-9ÁÉÍÓÚáéíóúñÑ -]{3,100}$') THEN
            RETURN 1;
        ELSE
            RETURN 0;
        END IF;
    END FN_VALIDAR_NOMBRE_VACUNA;

    -- ============ CURSOR EXPLÍCITO ============
    PROCEDURE SP_LISTAR_VACUNAS_CURSOR AS
        CURSOR cur_vacunas IS
            SELECT id_vacuna, nombre, descripcion
            FROM VACUNA
            ORDER BY nombre;
        
        v_vacuna cur_vacunas%ROWTYPE;
        v_contador NUMBER := 0;
    BEGIN
        DBMS_OUTPUT.PUT_LINE('===== CATÁLOGO DE VACUNAS =====');
        DBMS_OUTPUT.PUT_LINE(' ');
        
        OPEN cur_vacunas;
        
        LOOP
            FETCH cur_vacunas INTO v_vacuna;
            EXIT WHEN cur_vacunas%NOTFOUND;
            
            v_contador := v_contador + 1;
            DBMS_OUTPUT.PUT_LINE(v_contador || '. ' || v_vacuna.nombre);
            DBMS_OUTPUT.PUT_LINE('   ' || v_vacuna.descripcion);
            DBMS_OUTPUT.PUT_LINE(' ');
        END LOOP;
        
        CLOSE cur_vacunas;
        
        DBMS_OUTPUT.PUT_LINE('Total: ' || v_contador || ' vacuna(s)');
        
    EXCEPTION
        WHEN OTHERS THEN
            IF cur_vacunas%ISOPEN THEN
                CLOSE cur_vacunas;
            END IF;
            DBMS_OUTPUT.PUT_LINE('Error: ' || SQLERRM);
    END SP_LISTAR_VACUNAS_CURSOR;

    -- ============ FUNCIONES ============
    FUNCTION FN_EXISTE_VACUNA(p_id_vacuna IN NUMBER) RETURN NUMBER IS
        v_count NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_count FROM VACUNA WHERE id_vacuna = p_id_vacuna;
        RETURN v_count;
    END FN_EXISTE_VACUNA;

    FUNCTION FN_CONTAR_VACUNAS RETURN NUMBER IS
        v_total NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_total FROM VACUNA;
        RETURN v_total;
    END FN_CONTAR_VACUNAS;

    -- ============ PROCEDIMIENTOS CRUD ============
    PROCEDURE SP_INSERT_VACUNA(
        p_nombre        IN VARCHAR2,
        p_descripcion   IN VARCHAR2,
        p_mensaje       OUT VARCHAR2
    ) AS
    BEGIN
        INSERT INTO VACUNA(nombre, descripcion)
        VALUES (p_nombre, p_descripcion);

        COMMIT;
        p_mensaje := 'Vacuna insertada correctamente';
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            p_mensaje := 'Error al insertar vacuna: ' || SQLERRM;
    END SP_INSERT_VACUNA;

    PROCEDURE SP_UPDATE_VACUNA(
        p_id_vacuna     IN NUMBER,
        p_nombre        IN VARCHAR2,
        p_descripcion   IN VARCHAR2,
        p_mensaje       OUT VARCHAR2
    ) AS
    BEGIN
        IF FN_EXISTE_VACUNA(p_id_vacuna) = 0 THEN
            p_mensaje := 'La vacuna no existe';
            RETURN;
        END IF;

        UPDATE VACUNA
        SET nombre = p_nombre,
            descripcion = p_descripcion
        WHERE id_vacuna = p_id_vacuna;

        COMMIT;
        p_mensaje := 'Vacuna actualizada correctamente';
    END SP_UPDATE_VACUNA;

    PROCEDURE SP_DELETE_VACUNA(
        p_id_vacuna     IN NUMBER,
        p_mensaje       OUT VARCHAR2
    ) AS
    BEGIN
        DELETE FROM VACUNA WHERE id_vacuna = p_id_vacuna;
        COMMIT;
        p_mensaje := 'Vacuna eliminada correctamente';
    END SP_DELETE_VACUNA;

    PROCEDURE SP_SELECT_VACUNAS(
        p_cursor OUT SYS_REFCURSOR
    ) AS
    BEGIN
        OPEN p_cursor FOR
            SELECT * FROM VACUNA ORDER BY nombre;
    END SP_SELECT_VACUNAS;

    PROCEDURE SP_BUSCAR_VACUNA_DINAMICO(
        p_campo  IN VARCHAR2,
        p_valor  IN VARCHAR2,
        p_cursor OUT SYS_REFCURSOR
    ) AS
        v_sql VARCHAR2(1000);
    BEGIN
        IF UPPER(p_campo) NOT IN ('NOMBRE', 'DESCRIPCION') THEN
            OPEN p_cursor FOR SELECT * FROM VACUNA WHERE 1=0;
            RETURN;
        END IF;

        v_sql := 'SELECT * FROM VACUNA WHERE UPPER(' || p_campo || ') LIKE UPPER(:1)';
        OPEN p_cursor FOR v_sql USING '%' || p_valor || '%';
    END SP_BUSCAR_VACUNA_DINAMICO;

END PKG_VACUNA;
/

----------------------------------------------------------------
-- TABLA PRODUCTO
----------------------------------------------------------------

CREATE OR REPLACE PACKAGE PKG_PRODUCTO AS

    -- ============ PROCEDIMIENTOS CRUD ============
    PROCEDURE SP_INSERT_PRODUCTO(
        p_nombre        IN VARCHAR2,
        p_descripcion   IN VARCHAR2,
        p_precio        IN NUMBER,
        p_stock         IN NUMBER,
        p_mensaje       OUT VARCHAR2
    );

    PROCEDURE SP_UPDATE_PRODUCTO(
        p_id_producto   IN NUMBER,
        p_nombre        IN VARCHAR2,
        p_descripcion   IN VARCHAR2,
        p_precio        IN NUMBER,
        p_stock         IN NUMBER,
        p_mensaje       OUT VARCHAR2
    );

    PROCEDURE SP_DELETE_PRODUCTO(
        p_id_producto   IN NUMBER,
        p_mensaje       OUT VARCHAR2
    );

    PROCEDURE SP_SELECT_PRODUCTOS(
        p_cursor OUT SYS_REFCURSOR
    );

    -- SQL DINÁMICO
    PROCEDURE SP_BUSCAR_PRODUCTO_DINAMICO(
        p_campo  IN VARCHAR2,
        p_valor  IN VARCHAR2,
        p_cursor OUT SYS_REFCURSOR
    );
    
    -- ============ CURSOR EXPLÍCITO ============
    PROCEDURE SP_PRODUCTOS_BAJO_STOCK(p_minimo IN NUMBER);

    -- ============ FUNCIONES ============
    FUNCTION FN_STOCK_PRODUCTO(p_id_producto IN NUMBER) RETURN NUMBER;
    FUNCTION FN_CONTAR_PRODUCTOS RETURN NUMBER;
    
    -- ============ EXPRESIÓN REGULAR ============
    FUNCTION FN_VALIDAR_PRECIO(p_precio IN VARCHAR2) RETURN NUMBER;

END PKG_PRODUCTO;
/

CREATE OR REPLACE PACKAGE BODY PKG_PRODUCTO AS

    -- ============ EXPRESIÓN REGULAR ============
    FUNCTION FN_VALIDAR_PRECIO(p_precio IN VARCHAR2) RETURN NUMBER IS
    BEGIN
        -- Validar formato numérico con hasta 2 decimales
        IF REGEXP_LIKE(p_precio, '^\d+(\.\d{1,2})?$') THEN
            RETURN 1;
        ELSE
            RETURN 0;
        END IF;
    END FN_VALIDAR_PRECIO;

    -- ============ CURSOR EXPLÍCITO ============
    PROCEDURE SP_PRODUCTOS_BAJO_STOCK(p_minimo IN NUMBER) AS
        CURSOR cur_productos IS
            SELECT id_producto, nombre, stock, precio
            FROM PRODUCTO
            WHERE stock < p_minimo
            ORDER BY stock ASC;
        
        v_producto cur_productos%ROWTYPE;
        v_contador NUMBER := 0;
    BEGIN
        DBMS_OUTPUT.PUT_LINE('===== PRODUCTOS CON STOCK BAJO (Mínimo: ' || p_minimo || ') =====');
        DBMS_OUTPUT.PUT_LINE(' ');
        
        OPEN cur_productos;
        
        LOOP
            FETCH cur_productos INTO v_producto;
            EXIT WHEN cur_productos%NOTFOUND;
            
            v_contador := v_contador + 1;
            DBMS_OUTPUT.PUT_LINE(v_contador || '. ' || v_producto.nombre || 
                                ' - Stock: ' || v_producto.stock || 
                                ' - Precio: ₡' || v_producto.precio);
        END LOOP;
        
        CLOSE cur_productos;
        
        DBMS_OUTPUT.PUT_LINE(' ');
        DBMS_OUTPUT.PUT_LINE('Total: ' || v_contador || ' producto(s) con bajo stock');
        
    EXCEPTION
        WHEN OTHERS THEN
            IF cur_productos%ISOPEN THEN
                CLOSE cur_productos;
            END IF;
            DBMS_OUTPUT.PUT_LINE('Error: ' || SQLERRM);
    END SP_PRODUCTOS_BAJO_STOCK;

    -- ============ FUNCIONES ============
    FUNCTION FN_STOCK_PRODUCTO(p_id_producto IN NUMBER) RETURN NUMBER IS
        v_stock NUMBER;
    BEGIN
        SELECT stock INTO v_stock FROM PRODUCTO WHERE id_producto = p_id_producto;
        RETURN v_stock;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            RETURN 0;
    END FN_STOCK_PRODUCTO;

    FUNCTION FN_CONTAR_PRODUCTOS RETURN NUMBER IS
        v_total NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_total FROM PRODUCTO;
        RETURN v_total;
    END FN_CONTAR_PRODUCTOS;

    -- ============ PROCEDIMIENTOS CRUD ============
    PROCEDURE SP_INSERT_PRODUCTO(
        p_nombre        IN VARCHAR2,
        p_descripcion   IN VARCHAR2,
        p_precio        IN NUMBER,
        p_stock         IN NUMBER,
        p_mensaje       OUT VARCHAR2
    ) AS
    BEGIN
        INSERT INTO PRODUCTO(nombre, descripcion, precio, stock)
        VALUES (p_nombre, p_descripcion, p_precio, p_stock);

        COMMIT;
        p_mensaje := 'Producto insertado correctamente';
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            p_mensaje := 'Error al insertar producto: ' || SQLERRM;
    END SP_INSERT_PRODUCTO;

    PROCEDURE SP_UPDATE_PRODUCTO(
        p_id_producto   IN NUMBER,
        p_nombre        IN VARCHAR2,
        p_descripcion   IN VARCHAR2,
        p_precio        IN NUMBER,
        p_stock         IN NUMBER,
        p_mensaje       OUT VARCHAR2
    ) AS
    BEGIN
        UPDATE PRODUCTO
        SET nombre = p_nombre,
            descripcion = p_descripcion,
            precio = p_precio,
            stock = p_stock
        WHERE id_producto = p_id_producto;

        COMMIT;
        p_mensaje := 'Producto actualizado correctamente';
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            p_mensaje := 'Error al actualizar producto: ' || SQLERRM;
    END SP_UPDATE_PRODUCTO;

    PROCEDURE SP_DELETE_PRODUCTO(
        p_id_producto   IN NUMBER,
        p_mensaje       OUT VARCHAR2
    ) AS
    BEGIN
        DELETE FROM PRODUCTO WHERE id_producto = p_id_producto;
        COMMIT;
        p_mensaje := 'Producto eliminado correctamente';
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            p_mensaje := 'Error al eliminar producto: ' || SQLERRM;
    END SP_DELETE_PRODUCTO;

    PROCEDURE SP_SELECT_PRODUCTOS(
        p_cursor OUT SYS_REFCURSOR
    ) AS
    BEGIN
        OPEN p_cursor FOR
            SELECT * FROM PRODUCTO ORDER BY nombre;
    END SP_SELECT_PRODUCTOS;

    PROCEDURE SP_BUSCAR_PRODUCTO_DINAMICO(
        p_campo  IN VARCHAR2,
        p_valor  IN VARCHAR2,
        p_cursor OUT SYS_REFCURSOR
    ) AS
        v_sql VARCHAR2(1000);
    BEGIN
        IF UPPER(p_campo) NOT IN ('NOMBRE', 'DESCRIPCION') THEN
            OPEN p_cursor FOR SELECT * FROM PRODUCTO WHERE 1=0;
            RETURN;
        END IF;

        v_sql := 'SELECT * FROM PRODUCTO WHERE UPPER(' || p_campo || ') LIKE UPPER(:1)';
        OPEN p_cursor FOR v_sql USING '%' || p_valor || '%';
    END SP_BUSCAR_PRODUCTO_DINAMICO;

END PKG_PRODUCTO;
/

----------------------------------------------------------------
-- TABLA CITA
----------------------------------------------------------------

CREATE OR REPLACE PACKAGE PKG_CITA AS

    -- ============ PROCEDIMIENTOS CRUD ============
    PROCEDURE SP_INSERT_CITA(
        p_fecha         IN DATE,
        p_hora          IN VARCHAR2,
        p_estado        IN VARCHAR2,
        p_id_mascota    IN NUMBER,
        p_id_empleado   IN NUMBER,
        p_mensaje       OUT VARCHAR2
    );

    PROCEDURE SP_UPDATE_CITA(
        p_id_cita       IN NUMBER,
        p_fecha         IN DATE,
        p_hora          IN VARCHAR2,
        p_estado        IN VARCHAR2,
        p_id_mascota    IN NUMBER,
        p_id_empleado   IN NUMBER,
        p_mensaje       OUT VARCHAR2
    );

    PROCEDURE SP_DELETE_CITA(
        p_id_cita       IN NUMBER,
        p_mensaje       OUT VARCHAR2
    );

    PROCEDURE SP_SELECT_CITAS(
        p_cursor OUT SYS_REFCURSOR
    );

    -- SQL DINÁMICO
    PROCEDURE SP_BUSCAR_CITA_DINAMICO(
        p_campo  IN VARCHAR2,
        p_valor  IN VARCHAR2,
        p_cursor OUT SYS_REFCURSOR
    );
    
    -- ============ CURSOR EXPLÍCITO ============
    PROCEDURE SP_CITAS_POR_FECHA(p_fecha IN DATE);

    -- ============ FUNCIÓN ============
    FUNCTION FN_CONTAR_CITAS RETURN NUMBER;
    
    -- ============ EXPRESIÓN REGULAR ============
    FUNCTION FN_VALIDAR_HORA(p_hora IN VARCHAR2) RETURN NUMBER;

END PKG_CITA;
/

CREATE OR REPLACE PACKAGE BODY PKG_CITA AS

    -- ============ EXPRESIÓN REGULAR ============
    FUNCTION FN_VALIDAR_HORA(p_hora IN VARCHAR2) RETURN NUMBER IS
    BEGIN
        -- Formato HH:MM (24 horas)
        IF REGEXP_LIKE(p_hora, '^([0-1][0-9]|2[0-3]):[0-5][0-9]$') THEN
            RETURN 1;
        ELSE
            RETURN 0;
        END IF;
    END FN_VALIDAR_HORA;

    -- ============ CURSOR EXPLÍCITO ============
    PROCEDURE SP_CITAS_POR_FECHA(p_fecha IN DATE) AS
        CURSOR cur_citas IS
            SELECT c.id_cita, c.hora, c.estado,
                   m.nombre AS mascota,
                   e.nombre || ' ' || e.apellido1 AS veterinario
            FROM CITA c
            JOIN MASCOTA m ON c.id_mascota = m.id_mascota
            JOIN EMPLEADO e ON c.id_empleado = e.id_empleado
            WHERE TRUNC(c.fecha) = TRUNC(p_fecha)
            ORDER BY c.hora;
        
        v_cita cur_citas%ROWTYPE;
        v_contador NUMBER := 0;
    BEGIN
        DBMS_OUTPUT.PUT_LINE('===== CITAS DEL ' || TO_CHAR(p_fecha, 'DD/MM/YYYY') || ' =====');
        DBMS_OUTPUT.PUT_LINE(' ');
        
        OPEN cur_citas;
        
        LOOP
            FETCH cur_citas INTO v_cita;
            EXIT WHEN cur_citas%NOTFOUND;
            
            v_contador := v_contador + 1;
            DBMS_OUTPUT.PUT_LINE(v_cita.hora || ' - ' || v_cita.mascota || 
                                ' (' || v_cita.estado || ')');
            DBMS_OUTPUT.PUT_LINE('         Veterinario: ' || v_cita.veterinario);
            DBMS_OUTPUT.PUT_LINE(' ');
        END LOOP;
        
        CLOSE cur_citas;
        
        DBMS_OUTPUT.PUT_LINE('Total: ' || v_contador || ' cita(s)');
        
    EXCEPTION
        WHEN OTHERS THEN
            IF cur_citas%ISOPEN THEN
                CLOSE cur_citas;
            END IF;
            DBMS_OUTPUT.PUT_LINE('Error: ' || SQLERRM);
    END SP_CITAS_POR_FECHA;

    -- ============ FUNCIÓN ============
    FUNCTION FN_CONTAR_CITAS RETURN NUMBER IS
        v_total NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_total FROM CITA;
        RETURN v_total;
    END FN_CONTAR_CITAS;

    -- ============ PROCEDIMIENTOS CRUD ============
    PROCEDURE SP_INSERT_CITA(
        p_fecha         IN DATE,
        p_hora          IN VARCHAR2,
        p_estado        IN VARCHAR2,
        p_id_mascota    IN NUMBER,
        p_id_empleado   IN NUMBER,
        p_mensaje       OUT VARCHAR2
    ) AS
    BEGIN
        INSERT INTO CITA(fecha, hora, estado, id_mascota, id_empleado)
        VALUES (p_fecha, p_hora, p_estado, p_id_mascota, p_id_empleado);

        COMMIT;
        p_mensaje := 'Cita registrada correctamente';
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            p_mensaje := 'Error al registrar cita: ' || SQLERRM;
    END SP_INSERT_CITA;

    PROCEDURE SP_UPDATE_CITA(
        p_id_cita       IN NUMBER,
        p_fecha         IN DATE,
        p_hora          IN VARCHAR2,
        p_estado        IN VARCHAR2,
        p_id_mascota    IN NUMBER,
        p_id_empleado   IN NUMBER,
        p_mensaje       OUT VARCHAR2
    ) AS
    BEGIN
        UPDATE CITA
        SET fecha = p_fecha,
            hora = p_hora,
            estado = p_estado,
            id_mascota = p_id_mascota,
            id_empleado = p_id_empleado
        WHERE id_cita = p_id_cita;

        COMMIT;
        p_mensaje := 'Cita actualizada correctamente';
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            p_mensaje := 'Error al actualizar cita: ' || SQLERRM;
    END SP_UPDATE_CITA;

    PROCEDURE SP_DELETE_CITA(
        p_id_cita       IN NUMBER,
        p_mensaje       OUT VARCHAR2
    ) AS
    BEGIN
        DELETE FROM CITA WHERE id_cita = p_id_cita;
        COMMIT;
        p_mensaje := 'Cita eliminada correctamente';
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            p_mensaje := 'Error al eliminar cita: ' || SQLERRM;
    END SP_DELETE_CITA;

    PROCEDURE SP_SELECT_CITAS(
        p_cursor OUT SYS_REFCURSOR
    ) AS
    BEGIN
        OPEN p_cursor FOR
            SELECT * FROM CITA ORDER BY fecha DESC, hora;
    END SP_SELECT_CITAS;

    PROCEDURE SP_BUSCAR_CITA_DINAMICO(
        p_campo  IN VARCHAR2,
        p_valor  IN VARCHAR2,
        p_cursor OUT SYS_REFCURSOR
    ) AS
        v_sql VARCHAR2(1000);
    BEGIN
        IF UPPER(p_campo) NOT IN ('ESTADO', 'HORA') THEN
            OPEN p_cursor FOR SELECT * FROM CITA WHERE 1=0;
            RETURN;
        END IF;

        v_sql := 'SELECT * FROM CITA WHERE UPPER(' || p_campo || ') LIKE UPPER(:1)';
        OPEN p_cursor FOR v_sql USING '%' || p_valor || '%';
    END SP_BUSCAR_CITA_DINAMICO;

END PKG_CITA;
/

----------------------------------------------------------------
-- TABLA VENTA (CRUD COMPLETO)
----------------------------------------------------------------

CREATE OR REPLACE PACKAGE PKG_VENTAS AS

    -- ============ PROCEDIMIENTOS CRUD COMPLETOS ============
    PROCEDURE SP_INSERT_VENTA(
        p_fecha         IN DATE,
        p_hora          IN VARCHAR2,
        p_total         IN NUMBER,
        p_id_cliente    IN NUMBER,
        p_id_empleado   IN NUMBER,
        p_mensaje       OUT VARCHAR2
    );
    
    PROCEDURE SP_UPDATE_VENTA(
        p_id_venta      IN NUMBER,
        p_fecha         IN DATE,
        p_hora          IN VARCHAR2,
        p_total         IN NUMBER,
        p_id_cliente    IN NUMBER,
        p_id_empleado   IN NUMBER,
        p_mensaje       OUT VARCHAR2
    );
    
    PROCEDURE SP_DELETE_VENTA(
        p_id_venta      IN NUMBER,
        p_mensaje       OUT VARCHAR2
    );
    
    PROCEDURE SP_SELECT_VENTAS(
        p_cursor OUT SYS_REFCURSOR
    );
    
    PROCEDURE SP_BUSCAR_VENTAS(
        p_texto  IN  VARCHAR2,
        p_cursor OUT SYS_REFCURSOR
    );
    
    -- ============ CURSOR EXPLÍCITO ============
    PROCEDURE SP_VENTAS_POR_CLIENTE(p_id_cliente IN NUMBER);
    
    -- ============ FUNCIONES ============
    FUNCTION FN_TOTAL_VENTAS RETURN NUMBER;
    FUNCTION FN_TOTAL_VENTAS_CLIENTE(p_id_cliente IN NUMBER) RETURN NUMBER;
    
    -- ============ EXPRESIÓN REGULAR ============
    FUNCTION FN_VALIDAR_MONTO(p_monto IN VARCHAR2) RETURN NUMBER;

END PKG_VENTAS;
/

CREATE OR REPLACE PACKAGE BODY PKG_VENTAS AS

    -- ============ EXPRESIÓN REGULAR ============
    FUNCTION FN_VALIDAR_MONTO(p_monto IN VARCHAR2) RETURN NUMBER IS
    BEGIN
        -- Validar formato numérico positivo con hasta 2 decimales
        IF REGEXP_LIKE(p_monto, '^\d+(\.\d{1,2})?$') AND TO_NUMBER(p_monto) > 0 THEN
            RETURN 1;
        ELSE
            RETURN 0;
        END IF;
    END FN_VALIDAR_MONTO;

    -- ============ CURSOR EXPLÍCITO ============
    PROCEDURE SP_VENTAS_POR_CLIENTE(p_id_cliente IN NUMBER) AS
        CURSOR cur_ventas IS
            SELECT v.id_venta, v.fecha, v.hora, v.total,
                   c.nombre || ' ' || c.apellido1 AS cliente
            FROM VENTA v
            JOIN CLIENTE c ON v.id_cliente = c.id_cliente
            WHERE v.id_cliente = p_id_cliente
            ORDER BY v.fecha DESC;
        
        v_venta cur_ventas%ROWTYPE;
        v_contador NUMBER := 0;
        v_total_general NUMBER := 0;
    BEGIN
        OPEN cur_ventas;
        
        FETCH cur_ventas INTO v_venta;
        
        IF cur_ventas%NOTFOUND THEN
            DBMS_OUTPUT.PUT_LINE('No hay ventas para este cliente');
            CLOSE cur_ventas;
            RETURN;
        END IF;
        
        DBMS_OUTPUT.PUT_LINE('===== VENTAS DEL CLIENTE: ' || v_venta.cliente || ' =====');
        DBMS_OUTPUT.PUT_LINE(' ');
        
        LOOP
            EXIT WHEN cur_ventas%NOTFOUND;
            
            v_contador := v_contador + 1;
            v_total_general := v_total_general + v_venta.total;
            
            DBMS_OUTPUT.PUT_LINE(v_contador || '. Venta #' || v_venta.id_venta);
            DBMS_OUTPUT.PUT_LINE('   Fecha: ' || TO_CHAR(v_venta.fecha, 'DD/MM/YYYY') || 
                                ' ' || v_venta.hora);
            DBMS_OUTPUT.PUT_LINE('   Total: ₡' || v_venta.total);
            DBMS_OUTPUT.PUT_LINE(' ');
            
            FETCH cur_ventas INTO v_venta;
        END LOOP;
        
        CLOSE cur_ventas;
        
        DBMS_OUTPUT.PUT_LINE('Total de ventas: ' || v_contador);
        DBMS_OUTPUT.PUT_LINE('Monto total: ₡' || v_total_general);
        
    EXCEPTION
        WHEN OTHERS THEN
            IF cur_ventas%ISOPEN THEN
                CLOSE cur_ventas;
            END IF;
            DBMS_OUTPUT.PUT_LINE('Error: ' || SQLERRM);
    END SP_VENTAS_POR_CLIENTE;

    -- ============ PROCEDIMIENTOS CRUD ============
    
    PROCEDURE SP_INSERT_VENTA(
        p_fecha         IN DATE,
        p_hora          IN VARCHAR2,
        p_total         IN NUMBER,
        p_id_cliente    IN NUMBER,
        p_id_empleado   IN NUMBER,
        p_mensaje       OUT VARCHAR2
    ) AS
    BEGIN
        INSERT INTO VENTA(fecha, hora, total, id_cliente, id_empleado)
        VALUES (p_fecha, p_hora, p_total, p_id_cliente, p_id_empleado);
        
        COMMIT;
        p_mensaje := 'Venta registrada correctamente';
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            p_mensaje := 'Error al registrar venta: ' || SQLERRM;
    END SP_INSERT_VENTA;
    
    PROCEDURE SP_UPDATE_VENTA(
        p_id_venta      IN NUMBER,
        p_fecha         IN DATE,
        p_hora          IN VARCHAR2,
        p_total         IN NUMBER,
        p_id_cliente    IN NUMBER,
        p_id_empleado   IN NUMBER,
        p_mensaje       OUT VARCHAR2
    ) AS
    BEGIN
        UPDATE VENTA
        SET fecha = p_fecha,
            hora = p_hora,
            total = p_total,
            id_cliente = p_id_cliente,
            id_empleado = p_id_empleado
        WHERE id_venta = p_id_venta;
        
        IF SQL%ROWCOUNT = 0 THEN
            p_mensaje := 'No se encontró la venta con ID: ' || p_id_venta;
        ELSE
            COMMIT;
            p_mensaje := 'Venta actualizada correctamente';
        END IF;
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            p_mensaje := 'Error al actualizar venta: ' || SQLERRM;
    END SP_UPDATE_VENTA;
    
    PROCEDURE SP_DELETE_VENTA(
        p_id_venta      IN NUMBER,
        p_mensaje       OUT VARCHAR2
    ) AS
        v_detalles NUMBER;
    BEGIN
        -- Verificar si tiene detalles
        SELECT COUNT(*) INTO v_detalles
        FROM DETALLE_VENTA
        WHERE id_venta = p_id_venta;
        
        IF v_detalles > 0 THEN
            -- Eliminar primero los detalles
            DELETE FROM DETALLE_VENTA WHERE id_venta = p_id_venta;
        END IF;
        
        -- Eliminar la venta
        DELETE FROM VENTA WHERE id_venta = p_id_venta;
        
        IF SQL%ROWCOUNT = 0 THEN
            p_mensaje := 'No se encontró la venta con ID: ' || p_id_venta;
        ELSE
            COMMIT;
            p_mensaje := 'Venta eliminada correctamente';
        END IF;
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            p_mensaje := 'Error al eliminar venta: ' || SQLERRM;
    END SP_DELETE_VENTA;
    
    PROCEDURE SP_SELECT_VENTAS(
        p_cursor OUT SYS_REFCURSOR
    ) AS
    BEGIN
        OPEN p_cursor FOR
            SELECT v.id_venta, v.fecha, v.hora, v.total,
                   v.id_cliente, c.nombre || ' ' || c.apellido1 AS cliente,
                   v.id_empleado, e.nombre || ' ' || e.apellido1 AS empleado
            FROM VENTA v
            JOIN CLIENTE c ON v.id_cliente = c.id_cliente
            JOIN EMPLEADO e ON v.id_empleado = e.id_empleado
            ORDER BY v.fecha DESC, v.hora;
    END SP_SELECT_VENTAS;
    
    PROCEDURE SP_BUSCAR_VENTAS(
        p_texto  IN  VARCHAR2,
        p_cursor OUT SYS_REFCURSOR
    ) AS
    BEGIN
        OPEN p_cursor FOR
            SELECT v.id_venta,
                   v.fecha,
                   v.hora,
                   v.total,
                   c.id_cliente,
                   c.nombre  || ' ' || c.apellido1 AS cliente,
                   e.id_empleado,
                   e.nombre  || ' ' || e.apellido1 AS empleado
            FROM   VENTA v
            JOIN   CLIENTE  c ON c.id_cliente  = v.id_cliente
            JOIN   EMPLEADO e ON e.id_empleado = v.id_empleado
            WHERE  UPPER(c.nombre) LIKE '%'||UPPER(p_texto)||'%'
               OR  UPPER(c.apellido1) LIKE '%'||UPPER(p_texto)||'%'
               OR  TO_CHAR(v.id_venta) LIKE '%'||p_texto||'%'
               OR  TO_CHAR(v.fecha,'DD/MM/YYYY') LIKE '%'||p_texto||'%'
            ORDER BY v.fecha DESC, v.hora;
    END SP_BUSCAR_VENTAS;

    -- ============ FUNCIONES ============
    
    FUNCTION FN_TOTAL_VENTAS RETURN NUMBER AS
        v_total NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_total FROM VENTA;
        RETURN v_total;
    END FN_TOTAL_VENTAS;

    FUNCTION FN_TOTAL_VENTAS_CLIENTE(p_id_cliente IN NUMBER) RETURN NUMBER AS
        v_total NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_total
        FROM   VENTA
        WHERE  id_cliente = p_id_cliente;

        RETURN v_total;
    END FN_TOTAL_VENTAS_CLIENTE;

END PKG_VENTAS;
/

----------------------------------------------------------------
-- TABLA APLICACION_VACUNA (CRUD COMPLETO)
----------------------------------------------------------------

CREATE OR REPLACE PACKAGE PKG_APLICACION_VACUNA AS

    -- ============ PROCEDIMIENTOS CRUD COMPLETOS ============
    PROCEDURE SP_INSERT_APLICACION(
        p_fecha             IN DATE,
        p_lote              IN VARCHAR2,
        p_proximo_refuerzo  IN DATE,
        p_id_mascota        IN NUMBER,
        p_id_vacuna         IN NUMBER,
        p_id_empleado       IN NUMBER,
        p_mensaje           OUT VARCHAR2
    );
    
    PROCEDURE SP_UPDATE_APLICACION(
        p_id_aplicacion     IN NUMBER,
        p_fecha             IN DATE,
        p_lote              IN VARCHAR2,
        p_proximo_refuerzo  IN DATE,
        p_id_mascota        IN NUMBER,
        p_id_vacuna         IN NUMBER,
        p_id_empleado       IN NUMBER,
        p_mensaje           OUT VARCHAR2
    );
    
    PROCEDURE SP_DELETE_APLICACION(
        p_id_aplicacion     IN NUMBER,
        p_mensaje           OUT VARCHAR2
    );
    
    PROCEDURE SP_SELECT_APLICACIONES(
        p_cursor OUT SYS_REFCURSOR
    );
    
    PROCEDURE SP_BUSCAR_APLICACIONES(
        p_texto  IN  VARCHAR2,
        p_cursor OUT SYS_REFCURSOR
    );
    
    -- ============ CURSOR EXPLÍCITO ============
    PROCEDURE SP_VACUNAS_PROXIMAS_VENCER;

    -- ============ FUNCIONES ============
    FUNCTION FN_TOTAL_APLICACIONES RETURN NUMBER;
    FUNCTION FN_APLICACIONES_POR_MASCOTA(p_id_mascota IN NUMBER) RETURN NUMBER;
    
    

END PKG_APLICACION_VACUNA;
/

CREATE OR REPLACE PACKAGE BODY PKG_APLICACION_VACUNA AS

 

    -- ============ CURSOR EXPLÍCITO ============
    PROCEDURE SP_VACUNAS_PROXIMAS_VENCER AS
        CURSOR cur_vacunas IS
            SELECT a.id_aplicacion, a.proximo_refuerzo,
                   m.nombre AS mascota,
                   v.nombre AS vacuna,
                   c.nombre || ' ' || c.apellido1 AS cliente,
                   c.telefono
            FROM APLICACION_VACUNA a
            JOIN MASCOTA m ON a.id_mascota = m.id_mascota
            JOIN VACUNA v ON a.id_vacuna = v.id_vacuna
            JOIN CLIENTE c ON m.id_cliente = c.id_cliente
            WHERE a.proximo_refuerzo BETWEEN SYSDATE AND SYSDATE + 30
            ORDER BY a.proximo_refuerzo;
        
        v_vacuna cur_vacunas%ROWTYPE;
        v_contador NUMBER := 0;
    BEGIN
        DBMS_OUTPUT.PUT_LINE('===== VACUNAS PRÓXIMAS A VENCER (30 DÍAS) =====');
        DBMS_OUTPUT.PUT_LINE(' ');
        
        OPEN cur_vacunas;
        
        LOOP
            FETCH cur_vacunas INTO v_vacuna;
            EXIT WHEN cur_vacunas%NOTFOUND;
            
            v_contador := v_contador + 1;
            DBMS_OUTPUT.PUT_LINE(v_contador || '. ' || v_vacuna.mascota || 
                                ' - ' || v_vacuna.vacuna);
            DBMS_OUTPUT.PUT_LINE('   Vence: ' || TO_CHAR(v_vacuna.proximo_refuerzo, 'DD/MM/YYYY'));
            DBMS_OUTPUT.PUT_LINE('   Cliente: ' || v_vacuna.cliente || 
                                ' Tel: ' || v_vacuna.telefono);
            DBMS_OUTPUT.PUT_LINE(' ');
        END LOOP;
        
        CLOSE cur_vacunas;
        
        DBMS_OUTPUT.PUT_LINE('Total: ' || v_contador || ' vacuna(s) por vencer');
        
    EXCEPTION
        WHEN OTHERS THEN
            IF cur_vacunas%ISOPEN THEN
                CLOSE cur_vacunas;
            END IF;
            DBMS_OUTPUT.PUT_LINE('Error: ' || SQLERRM);
    END SP_VACUNAS_PROXIMAS_VENCER;

    -- ============ PROCEDIMIENTOS CRUD ============
    
    PROCEDURE SP_INSERT_APLICACION(
        p_fecha             IN DATE,
        p_lote              IN VARCHAR2,
        p_proximo_refuerzo  IN DATE,
        p_id_mascota        IN NUMBER,
        p_id_vacuna         IN NUMBER,
        p_id_empleado       IN NUMBER,
        p_mensaje           OUT VARCHAR2
    ) AS
    BEGIN
        INSERT INTO APLICACION_VACUNA(fecha, lote, proximo_refuerzo, 
                                      id_mascota, id_vacuna, id_empleado)
        VALUES (p_fecha, p_lote, p_proximo_refuerzo, 
                p_id_mascota, p_id_vacuna, p_id_empleado);
        
        COMMIT;
        p_mensaje := 'Aplicación de vacuna registrada correctamente';
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            p_mensaje := 'Error al registrar aplicación: ' || SQLERRM;
    END SP_INSERT_APLICACION;
    
    PROCEDURE SP_UPDATE_APLICACION(
        p_id_aplicacion     IN NUMBER,
        p_fecha             IN DATE,
        p_lote              IN VARCHAR2,
        p_proximo_refuerzo  IN DATE,
        p_id_mascota        IN NUMBER,
        p_id_vacuna         IN NUMBER,
        p_id_empleado       IN NUMBER,
        p_mensaje           OUT VARCHAR2
    ) AS
    BEGIN
        UPDATE APLICACION_VACUNA
        SET fecha = p_fecha,
            lote = p_lote,
            proximo_refuerzo = p_proximo_refuerzo,
            id_mascota = p_id_mascota,
            id_vacuna = p_id_vacuna,
            id_empleado = p_id_empleado
        WHERE id_aplicacion = p_id_aplicacion;
        
        IF SQL%ROWCOUNT = 0 THEN
            p_mensaje := 'No se encontró la aplicación con ID: ' || p_id_aplicacion;
        ELSE
            COMMIT;
            p_mensaje := 'Aplicación actualizada correctamente';
        END IF;
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            p_mensaje := 'Error al actualizar aplicación: ' || SQLERRM;
    END SP_UPDATE_APLICACION;
    
    PROCEDURE SP_DELETE_APLICACION(
        p_id_aplicacion     IN NUMBER,
        p_mensaje           OUT VARCHAR2
    ) AS
    BEGIN
        DELETE FROM APLICACION_VACUNA WHERE id_aplicacion = p_id_aplicacion;
        
        IF SQL%ROWCOUNT = 0 THEN
            p_mensaje := 'No se encontró la aplicación con ID: ' || p_id_aplicacion;
        ELSE
            COMMIT;
            p_mensaje := 'Aplicación eliminada correctamente';
        END IF;
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            p_mensaje := 'Error al eliminar aplicación: ' || SQLERRM;
    END SP_DELETE_APLICACION;
    
    PROCEDURE SP_SELECT_APLICACIONES(
        p_cursor OUT SYS_REFCURSOR
    ) AS
    BEGIN
        OPEN p_cursor FOR
            SELECT a.id_aplicacion, a.fecha, a.lote, a.proximo_refuerzo,
                   a.id_mascota, m.nombre AS mascota,
                   a.id_vacuna, v.nombre AS vacuna,
                   a.id_empleado, e.nombre || ' ' || e.apellido1 AS empleado
            FROM APLICACION_VACUNA a
            JOIN MASCOTA m ON a.id_mascota = m.id_mascota
            JOIN VACUNA v ON a.id_vacuna = v.id_vacuna
            JOIN EMPLEADO e ON a.id_empleado = e.id_empleado
            ORDER BY a.fecha DESC;
    END SP_SELECT_APLICACIONES;
    
    PROCEDURE SP_BUSCAR_APLICACIONES(
        p_texto  IN  VARCHAR2,
        p_cursor OUT SYS_REFCURSOR
    ) AS
    BEGIN
        OPEN p_cursor FOR
            SELECT a.id_aplicacion,
                   a.fecha,
                   a.lote,
                   a.proximo_refuerzo,
                   m.id_mascota,
                   m.nombre AS mascota,
                   v.id_vacuna,
                   v.nombre AS vacuna,
                   e.id_empleado,
                   e.nombre || ' ' || e.apellido1 AS empleado
            FROM   APLICACION_VACUNA a
            JOIN   MASCOTA  m ON m.id_mascota = a.id_mascota
            JOIN   VACUNA   v ON v.id_vacuna  = a.id_vacuna
            JOIN   EMPLEADO e ON e.id_empleado = a.id_empleado
            WHERE  UPPER(m.nombre) LIKE '%'||UPPER(p_texto)||'%'
               OR  UPPER(v.nombre) LIKE '%'||UPPER(p_texto)||'%'
               OR  TO_CHAR(a.fecha,'DD/MM/YYYY') LIKE '%'||p_texto||'%'
            ORDER BY a.fecha DESC;
    END SP_BUSCAR_APLICACIONES;

    -- ============ FUNCIONES ============
    
    FUNCTION FN_TOTAL_APLICACIONES RETURN NUMBER AS
        v_total NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_total
        FROM   APLICACION_VACUNA;
        RETURN v_total;
    END FN_TOTAL_APLICACIONES;

    FUNCTION FN_APLICACIONES_POR_MASCOTA(p_id_mascota IN NUMBER) RETURN NUMBER AS
        v_total NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_total
        FROM   APLICACION_VACUNA
        WHERE  id_mascota = p_id_mascota;

        RETURN v_total;
    END FN_APLICACIONES_POR_MASCOTA;

END PKG_APLICACION_VACUNA;
/

----------------------------------------------------------------
-- TABLA DETALLE_VENTA (CRUD COMPLETO)
----------------------------------------------------------------

CREATE OR REPLACE PACKAGE PKG_DETALLE_VENTA AS

    -- ============ PROCEDIMIENTOS CRUD COMPLETOS ============
    PROCEDURE SP_INSERT_DETALLE(
        p_cantidad          IN NUMBER,
        p_precio_unitario   IN NUMBER,
        p_subtotal          IN NUMBER,
        p_id_venta          IN NUMBER,
        p_id_producto       IN NUMBER,
        p_mensaje           OUT VARCHAR2
    );
    
    PROCEDURE SP_UPDATE_DETALLE(
        p_id_detalle        IN NUMBER,
        p_cantidad          IN NUMBER,
        p_precio_unitario   IN NUMBER,
        p_subtotal          IN NUMBER,
        p_id_venta          IN NUMBER,
        p_id_producto       IN NUMBER,
        p_mensaje           OUT VARCHAR2
    );
    
    PROCEDURE SP_DELETE_DETALLE(
        p_id_detalle        IN NUMBER,
        p_mensaje           OUT VARCHAR2
    );
    
    PROCEDURE SP_SELECT_DETALLES(
        p_cursor OUT SYS_REFCURSOR
    );
    
    PROCEDURE SP_BUSCAR_DETALLES(
        p_texto  IN  VARCHAR2,
        p_cursor OUT SYS_REFCURSOR
    );
    
    -- ============ CURSOR EXPLÍCITO ============
    PROCEDURE SP_DETALLES_POR_VENTA(p_id_venta IN NUMBER);

    -- ============ FUNCIONES ============
    FUNCTION FN_TOTAL_DETALLES RETURN NUMBER;
    FUNCTION FN_TOTAL_ARTICULOS_VENTA(p_id_venta IN NUMBER) RETURN NUMBER;
    
    -- ============ EXPRESIÓN REGULAR ============
    FUNCTION FN_VALIDAR_CANTIDAD(p_cantidad IN VARCHAR2) RETURN NUMBER;

END PKG_DETALLE_VENTA;
/

CREATE OR REPLACE PACKAGE BODY PKG_DETALLE_VENTA AS

    -- ============ EXPRESIÓN REGULAR ============
    FUNCTION FN_VALIDAR_CANTIDAD(p_cantidad IN VARCHAR2) RETURN NUMBER IS
    BEGIN
        -- Validar que sea un número entero positivo
        IF REGEXP_LIKE(p_cantidad, '^\d+$') AND TO_NUMBER(p_cantidad) > 0 THEN
            RETURN 1;
        ELSE
            RETURN 0;
        END IF;
    END FN_VALIDAR_CANTIDAD;

    -- ============ CURSOR EXPLÍCITO ============
    PROCEDURE SP_DETALLES_POR_VENTA(p_id_venta IN NUMBER) AS
        CURSOR cur_detalles IS
            SELECT d.id_detalle, d.cantidad, d.precio_unitario, d.subtotal,
                   p.nombre AS producto
            FROM DETALLE_VENTA d
            JOIN PRODUCTO p ON d.id_producto = p.id_producto
            WHERE d.id_venta = p_id_venta
            ORDER BY d.id_detalle;
        
        v_detalle cur_detalles%ROWTYPE;
        v_contador NUMBER := 0;
        v_total NUMBER := 0;
    BEGIN
        DBMS_OUTPUT.PUT_LINE('===== DETALLE DE LA VENTA #' || p_id_venta || ' =====');
        DBMS_OUTPUT.PUT_LINE(' ');
        
        OPEN cur_detalles;
        
        LOOP
            FETCH cur_detalles INTO v_detalle;
            EXIT WHEN cur_detalles%NOTFOUND;
            
            v_contador := v_contador + 1;
            v_total := v_total + v_detalle.subtotal;
            
            DBMS_OUTPUT.PUT_LINE(v_contador || '. ' || v_detalle.producto);
            DBMS_OUTPUT.PUT_LINE('   Cantidad: ' || v_detalle.cantidad || 
                                ' x ₡' || v_detalle.precio_unitario || 
                                ' = ₡' || v_detalle.subtotal);
            DBMS_OUTPUT.PUT_LINE(' ');
        END LOOP;
        
        CLOSE cur_detalles;
        
        DBMS_OUTPUT.PUT_LINE('----------------------------');
        DBMS_OUTPUT.PUT_LINE('Total de artículos: ' || v_contador);
        DBMS_OUTPUT.PUT_LINE('Total a pagar: ₡' || v_total);
        
    EXCEPTION
        WHEN OTHERS THEN
            IF cur_detalles%ISOPEN THEN
                CLOSE cur_detalles;
            END IF;
            DBMS_OUTPUT.PUT_LINE('Error: ' || SQLERRM);
    END SP_DETALLES_POR_VENTA;

    -- ============ PROCEDIMIENTOS CRUD ============
    
    PROCEDURE SP_INSERT_DETALLE(
        p_cantidad          IN NUMBER,
        p_precio_unitario   IN NUMBER,
        p_subtotal          IN NUMBER,
        p_id_venta          IN NUMBER,
        p_id_producto       IN NUMBER,
        p_mensaje           OUT VARCHAR2
    ) AS
    BEGIN
        INSERT INTO DETALLE_VENTA(cantidad, precio_unitario, subtotal, 
                                  id_venta, id_producto)
        VALUES (p_cantidad, p_precio_unitario, p_subtotal, 
                p_id_venta, p_id_producto);
        
        COMMIT;
        p_mensaje := 'Detalle insertado correctamente';
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            p_mensaje := 'Error al insertar detalle: ' || SQLERRM;
    END SP_INSERT_DETALLE;
    
    PROCEDURE SP_UPDATE_DETALLE(
        p_id_detalle        IN NUMBER,
        p_cantidad          IN NUMBER,
        p_precio_unitario   IN NUMBER,
        p_subtotal          IN NUMBER,
        p_id_venta          IN NUMBER,
        p_id_producto       IN NUMBER,
        p_mensaje           OUT VARCHAR2
    ) AS
    BEGIN
        UPDATE DETALLE_VENTA
        SET cantidad = p_cantidad,
            precio_unitario = p_precio_unitario,
            subtotal = p_subtotal,
            id_venta = p_id_venta,
            id_producto = p_id_producto
        WHERE id_detalle = p_id_detalle;
        
        IF SQL%ROWCOUNT = 0 THEN
            p_mensaje := 'No se encontró el detalle con ID: ' || p_id_detalle;
        ELSE
            COMMIT;
            p_mensaje := 'Detalle actualizado correctamente';
        END IF;
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            p_mensaje := 'Error al actualizar detalle: ' || SQLERRM;
    END SP_UPDATE_DETALLE;
    
    PROCEDURE SP_DELETE_DETALLE(
        p_id_detalle        IN NUMBER,
        p_mensaje           OUT VARCHAR2
    ) AS
    BEGIN
        DELETE FROM DETALLE_VENTA WHERE id_detalle = p_id_detalle;
        
        IF SQL%ROWCOUNT = 0 THEN
            p_mensaje := 'No se encontró el detalle con ID: ' || p_id_detalle;
        ELSE
            COMMIT;
            p_mensaje := 'Detalle eliminado correctamente';
        END IF;
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            p_mensaje := 'Error al eliminar detalle: ' || SQLERRM;
    END SP_DELETE_DETALLE;
    
    PROCEDURE SP_SELECT_DETALLES(
        p_cursor OUT SYS_REFCURSOR
    ) AS
    BEGIN
        OPEN p_cursor FOR
            SELECT d.id_detalle, d.cantidad, d.precio_unitario, d.subtotal,
                   d.id_venta, v.fecha, v.hora,
                   d.id_producto, p.nombre AS producto
            FROM DETALLE_VENTA d
            JOIN VENTA v ON d.id_venta = v.id_venta
            JOIN PRODUCTO p ON d.id_producto = p.id_producto
            ORDER BY d.id_venta DESC, d.id_detalle;
    END SP_SELECT_DETALLES;
    
    PROCEDURE SP_BUSCAR_DETALLES(
        p_texto  IN  VARCHAR2,
        p_cursor OUT SYS_REFCURSOR
    ) AS
    BEGIN
        OPEN p_cursor FOR
            SELECT d.id_detalle,
                   d.cantidad,
                   d.precio_unitario,
                   d.subtotal,
                   d.id_venta,
                   v.fecha,
                   v.hora,
                   d.id_producto,
                   p.nombre AS producto
            FROM   DETALLE_VENTA d
            JOIN   VENTA    v ON v.id_venta = d.id_venta
            JOIN   PRODUCTO p ON p.id_producto = d.id_producto
            WHERE  UPPER(p.nombre) LIKE '%'||UPPER(p_texto)||'%'
               OR  TO_CHAR(d.id_venta) LIKE '%'||p_texto||'%'
            ORDER BY d.id_venta, d.id_detalle;
    END SP_BUSCAR_DETALLES;

    -- ============ FUNCIONES ============
    
    FUNCTION FN_TOTAL_DETALLES RETURN NUMBER AS
        v_total NUMBER;
    BEGIN
        SELECT COUNT(*) INTO v_total
        FROM   DETALLE_VENTA;

        RETURN v_total;
    END FN_TOTAL_DETALLES;

    FUNCTION FN_TOTAL_ARTICULOS_VENTA(p_id_venta IN NUMBER) RETURN NUMBER AS
        v_total NUMBER;
    BEGIN
        SELECT NVL(SUM(cantidad),0) INTO v_total
        FROM   DETALLE_VENTA
        WHERE  id_venta = p_id_venta;

        RETURN v_total;
    END FN_TOTAL_ARTICULOS_VENTA;

END PKG_DETALLE_VENTA;
/

-----------------------------------------------------------------------------
-- TRIGGERS
-----------------------------------------------------------------------------

-- 1) DETALLE_VENTA: calcular subtotal
CREATE OR REPLACE TRIGGER trg_detalle_subtotal_bu
BEFORE INSERT OR UPDATE OF cantidad, precio_unitario ON DETALLE_VENTA
FOR EACH ROW
BEGIN
  :NEW.subtotal := NVL(:NEW.cantidad,0) * NVL(:NEW.precio_unitario,0);
END;
/

-- 2) VENTA: mantener total actualizado
CREATE OR REPLACE TRIGGER trg_venta_total_aiud
AFTER INSERT OR UPDATE OR DELETE ON DETALLE_VENTA
FOR EACH ROW
DECLARE
  v_id_venta NUMBER;
BEGIN
  v_id_venta := CASE
                  WHEN INSERTING THEN :NEW.id_venta
                  WHEN UPDATING  THEN :NEW.id_venta
                  WHEN DELETING  THEN :OLD.id_venta
                END;

  UPDATE VENTA v
     SET v.total = NVL((SELECT SUM(subtotal)
                          FROM DETALLE_VENTA d
                         WHERE d.id_venta = v_id_venta), 0)
   WHERE v.id_venta = v_id_venta;
END;
/

-- 3) CITA: estado por defecto
CREATE OR REPLACE TRIGGER trg_cita_estado_def
BEFORE INSERT ON CITA
FOR EACH ROW
BEGIN
  IF :NEW.estado IS NULL THEN
    :NEW.estado := 'Pendiente';
  END IF;
END;
/

-- 4) Normalizar nombres de empleado
CREATE OR REPLACE TRIGGER TRG_EMPLEADO_NORMALIZAR_NOMBRES
BEFORE INSERT OR UPDATE ON EMPLEADO
FOR EACH ROW
BEGIN
    :NEW.nombre := INITCAP(:NEW.nombre);
    :NEW.apellido1 := INITCAP(:NEW.apellido1);
    
    IF :NEW.apellido2 IS NOT NULL THEN
        :NEW.apellido2 := INITCAP(:NEW.apellido2);
    END IF;
    
    IF :NEW.rol IS NOT NULL THEN
        :NEW.rol := INITCAP(:NEW.rol);
    END IF;
END;
/

-- 5) Normalizar datos de mascota
CREATE OR REPLACE TRIGGER TRG_MASCOTA_NORMALIZAR_DATOS
BEFORE INSERT OR UPDATE ON MASCOTA
FOR EACH ROW
BEGIN
    :NEW.nombre := INITCAP(:NEW.nombre);
    
    IF :NEW.especie IS NOT NULL THEN
        :NEW.especie := INITCAP(:NEW.especie);
    END IF;
    
    IF :NEW.raza IS NOT NULL THEN
        :NEW.raza := INITCAP(:NEW.raza);
    END IF;
END;
/

-- 6) Validar peso de mascota
CREATE OR REPLACE TRIGGER TRG_MASCOTA_VALIDAR_PESO
BEFORE INSERT OR UPDATE OF peso ON MASCOTA
FOR EACH ROW
BEGIN
    IF :NEW.peso IS NOT NULL THEN
        IF :NEW.peso <= 0 THEN
            RAISE_APPLICATION_ERROR(-20003, 
                'Error: El peso debe ser mayor a 0 kg');
        END IF;
        
        IF :NEW.peso > 200 THEN
            RAISE_APPLICATION_ERROR(-20004, 
                'Error: El peso no puede ser mayor a 200 kg');
        END IF;
    END IF;
END;
/

-- 7) Normalizar nombres de cliente
CREATE OR REPLACE TRIGGER TRG_CLIENTE_NORMALIZAR_NOMBRES
BEFORE INSERT OR UPDATE ON CLIENTE
FOR EACH ROW
BEGIN
    :NEW.nombre := INITCAP(:NEW.nombre);
    :NEW.apellido1 := INITCAP(:NEW.apellido1);
    
    IF :NEW.apellido2 IS NOT NULL THEN
        :NEW.apellido2 := INITCAP(:NEW.apellido2);
    END IF;
    
    IF :NEW.correo IS NOT NULL THEN
        :NEW.correo := LOWER(:NEW.correo);
    END IF;
END;
/

--------------------------
-- VISTAS
--------------------------

-- 1) Vista de Inventario
CREATE OR REPLACE VIEW vw_inventario AS
SELECT p.id_producto, p.nombre, p.precio, p.stock,
       NVL(SUM(d.cantidad),0) AS vendidos
FROM PRODUCTO p
LEFT JOIN DETALLE_VENTA d ON d.id_producto = p.id_producto
GROUP BY p.id_producto, p.nombre, p.precio, p.stock;
/

-- 2) Vista de citas
CREATE OR REPLACE VIEW vw_citas AS
SELECT c.id_cita, c.fecha, c.hora, c.estado,
       m.id_mascota, m.nombre AS mascota,
       cl.id_cliente, cl.nombre AS cliente
FROM CITA c
JOIN MASCOTA m   ON m.id_mascota   = c.id_mascota
JOIN CLIENTE cl ON cl.id_cliente = m.id_cliente;
/

-- 3) Vista de ventas
CREATE OR REPLACE VIEW vw_ventas AS
SELECT v.id_venta, v.fecha, v.total,
       cl.id_cliente, cl.nombre AS cliente,
       d.id_detalle, d.cantidad, d.precio_unitario, d.subtotal,
       p.id_producto, p.nombre AS producto
FROM VENTA v
JOIN CLIENTE cl        ON cl.id_cliente = v.id_cliente
LEFT JOIN DETALLE_VENTA d ON d.id_venta   = v.id_venta
LEFT JOIN PRODUCTO p       ON p.id_producto = d.id_producto;
/

-- 4) Vista de vacunación
CREATE OR REPLACE VIEW vw_vacunacion AS
SELECT m.nombre AS mascota, v.nombre AS vacuna, a.fecha, a.proximo_refuerzo
FROM APLICACION_VACUNA a
JOIN MASCOTA m ON a.id_mascota = m.id_mascota
JOIN VACUNA v ON a.id_vacuna = v.id_vacuna;
/


             

