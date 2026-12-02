const db = require('../configuraciones/db');
const { DataTypes } = require('sequelize');

const TipoOrigenSemilla = db.define('TipoOrigenSemilla', {
    IDTipoOrigen: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    NombreOrigen: { type: DataTypes.STRING(50), allowNull: false },
    Activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { tableName: 'tipoorigensemilla', timestamps: false });

module.exports = TipoOrigenSemilla;
