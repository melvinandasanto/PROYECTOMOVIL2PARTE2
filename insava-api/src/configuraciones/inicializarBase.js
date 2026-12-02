const db = require('./db');
const Rol = require('../modelos/rol');
const MetodoPago = require('../modelos/metodoPago');
const TipoTransaccion = require('../modelos/tipoTransaccion');
const TipoMovimiento = require('../modelos/tipoMovimiento');
const TipoOrigenSemilla = require('../modelos/tipoOrigenSemilla');

async function inicializarBase() {
    const columnasPin = [
        ['NombreUsuario', 'VARCHAR(50) NULL UNIQUE'],
        ['PinHash', 'VARCHAR(255) NULL'],
        ['PinExpiraEn', 'DATETIME NULL'],
        ['PinIntentos', 'INT NOT NULL DEFAULT 0']
    ];
    for (const [nombre, definicion] of columnasPin) {
        const [columnas] = await db.query(`
            SELECT COUNT(*) AS cantidad
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE()
              AND TABLE_NAME = 'usuario'
              AND COLUMN_NAME = '${nombre}'
        `);
        if (Number(columnas[0].cantidad) === 0) {
            await db.query(`ALTER TABLE usuario ADD COLUMN ${nombre} ${definicion}`);
        }
    }

    const catalogos = [
        [Rol, 'NombreRol', ['Administrador', 'Empleado']],
        [MetodoPago, 'NombreMetodo', ['Contado', 'Crédito']],
        [TipoTransaccion, 'NombreTipo', ['Venta de producto', 'Maquila']],
        [TipoMovimiento, 'NombreMovimiento', ['Ingreso', 'Salida']],
        [TipoOrigenSemilla, 'NombreOrigen', ['Stock', 'Cliente']]
    ];

    for (const [Modelo, campo, valores] of catalogos) {
        for (const valor of valores) {
            await Modelo.findOrCreate({ where: { [campo]: valor }, defaults: { Activo: true } });
        }
    }

}

module.exports = inicializarBase;
