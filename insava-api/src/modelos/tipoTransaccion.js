const db = require('../configuraciones/db');
const { DataTypes } = require('sequelize');

const TipoTransaccion = db.define('TipoTransaccion', {
    IDTipoTransaccion: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    NombreTipo: { type: DataTypes.STRING(100), allowNull: false },
    Activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { tableName: 'tipotransaccion', timestamps: false });

module.exports = TipoTransaccion;
