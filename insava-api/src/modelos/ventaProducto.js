const db = require('../configuraciones/db');
const { DataTypes } = require('sequelize');

const VentaProducto = db.define('VentaProducto', {
    IDVentaProducto: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    IDTransaccion: { type: DataTypes.INTEGER, allowNull: false },
    IDProducto: { type: DataTypes.INTEGER, allowNull: false },
    CantidadVendida: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    PrecioUnitarioAplicado: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    Subtotal: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    TotalVenta: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    Activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { tableName: 'ventaproducto', timestamps: false });

module.exports = VentaProducto;
