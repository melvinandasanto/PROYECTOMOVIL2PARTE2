const db = require('../configuraciones/db');
const { DataTypes } = require('sequelize');

const BitacoraAcceso = db.define('BitacoraAcceso', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    usuario: { type: DataTypes.STRING(100), allowNull: false },
    fecha_hora: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    status_usuario: { type: DataTypes.STRING(10), allowNull: false },
    intento_exitoso: { type: DataTypes.BOOLEAN, allowNull: false }
}, { tableName: 'bitacoraacceso', timestamps: false });

module.exports = BitacoraAcceso;
