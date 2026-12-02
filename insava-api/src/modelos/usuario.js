const db = require('../configuraciones/db');
const { DataTypes } = require('sequelize');

const Usuario = db.define('Usuario', {
    IDUsuario: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    NumeroIdentidad: { type: DataTypes.STRING(15), allowNull: false, unique: true },
    NombreUsuario: { type: DataTypes.STRING(50), allowNull: true, unique: true },
    PrimerNombre: { type: DataTypes.STRING(50), allowNull: false },
    SegundoNombre: { type: DataTypes.STRING(50), allowNull: true },
    PrimerApellido: { type: DataTypes.STRING(50), allowNull: false },
    SegundoApellido: { type: DataTypes.STRING(50), allowNull: true },
    ClaveHash: { type: DataTypes.STRING(255), allowNull: false },
    PinHash: { type: DataTypes.STRING(255), allowNull: true },
    PinExpiraEn: { type: DataTypes.DATE, allowNull: true },
    PinIntentos: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    Correo: { type: DataTypes.STRING(150), allowNull: true, unique: true },
    IDRol: { type: DataTypes.INTEGER, allowNull: false },
    Activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { tableName: 'usuario', timestamps: false });

module.exports = Usuario;
