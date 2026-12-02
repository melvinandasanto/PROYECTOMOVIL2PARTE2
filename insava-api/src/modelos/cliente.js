
const db = require('../configuraciones/db');
const { DataTypes } = require('sequelize');

const Cliente = db.define('Cliente', {
    IDCliente: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    NumeroIdentidad: { type: DataTypes.STRING(50), allowNull: false },
    PrimerNombre: { type: DataTypes.STRING(50), allowNull: false },
    SegundoNombre: { type: DataTypes.STRING(50), allowNull: true },
    PrimerApellido: { type: DataTypes.STRING(50), allowNull: false },
    SegundoApellido: { type: DataTypes.STRING(50), allowNull: true },
    NumTel: { type: DataTypes.STRING(15), allowNull: false },
    Correo: { type: DataTypes.STRING(150), allowNull: true },
    Activo: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
    }
}, {
    tableName: 'cliente',
    timestamps: false,
});

module.exports = Cliente;
