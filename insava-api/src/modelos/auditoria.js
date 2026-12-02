const db = require('../configuraciones/db');
const { DataTypes } = require('sequelize');

const Auditoria = db.define('Auditoria', {
    IDAuditoria: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    IDUsuario: { type: DataTypes.INTEGER, allowNull: true },
    Modulo: { type: DataTypes.STRING(80), allowNull: false },
    Accion: { type: DataTypes.STRING(30), allowNull: false },
    Entidad: { type: DataTypes.STRING(80), allowNull: false },
    EntidadId: { type: DataTypes.INTEGER, allowNull: true },
    DatosAnteriores: { type: DataTypes.JSON, allowNull: true },
    DatosNuevos: { type: DataTypes.JSON, allowNull: true },
    Fecha: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    DireccionIP: { type: DataTypes.STRING(45), allowNull: true }
}, { tableName: 'auditoria', timestamps: false });

module.exports = Auditoria;
