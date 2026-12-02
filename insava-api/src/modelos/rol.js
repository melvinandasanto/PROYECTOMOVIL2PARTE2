const db = require('../configuraciones/db');
const { DataTypes } = require('sequelize');

const Rol = db.define('Rol', {
    IDRol: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    NombreRol: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    Activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { tableName: 'rol', timestamps: false });

module.exports = Rol;
