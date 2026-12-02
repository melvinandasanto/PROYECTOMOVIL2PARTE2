const db = require('../configuraciones/db');
const { DataTypes } = require('sequelize');

const TipoMovimiento = db.define('TipoMovimiento', {
    IDTipoMovimiento: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    NombreMovimiento: { type: DataTypes.STRING(50), allowNull: false },
    Activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { tableName: 'tipomovimiento', timestamps: false });

module.exports = TipoMovimiento;
