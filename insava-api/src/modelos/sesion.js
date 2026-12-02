const db = require('../configuraciones/db');
const { DataTypes } = require('sequelize');
const Usuario = require('./usuario');

const Sesion = db.define('Sesion', {
    IDSesion: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    usuarioId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: Usuario, key: 'IDUsuario' }
    },
    fechaInicio: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    fechaFin: { type: DataTypes.DATE, allowNull: true },
    ip: { type: DataTypes.STRING(45), allowNull: false },
    token: { type: DataTypes.STRING(64), allowNull: false },
    estado: {
        type: DataTypes.ENUM('activa', 'cerrada', 'expirada', 'revocada'),
        allowNull: false,
        defaultValue: 'activa'
    }
}, { tableName: 'sesiones', timestamps: false });

Usuario.hasMany(Sesion, { foreignKey: 'usuarioId', as: 'sesiones' });
Sesion.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' });

module.exports = Sesion;
