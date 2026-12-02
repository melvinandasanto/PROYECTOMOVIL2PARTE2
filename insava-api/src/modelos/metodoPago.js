const db = require('../configuraciones/db');
const { DataTypes } = require('sequelize');

const MetodoPago = db.define('MetodoPago', {
    IDMetodoPago: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    NombreMetodo: { type: DataTypes.STRING(50), allowNull: false },
    Activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { tableName: 'metodopago', timestamps: false });

module.exports = MetodoPago;
