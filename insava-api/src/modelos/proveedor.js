
const { DataTypes } = require('sequelize');
const db = require('../configuraciones/db');

const Proveedor = db.define('Proveedor', {
    IDProveedor: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    NombreProveedor: {
        type: DataTypes.STRING(100),
        allowNull: false
    },

    TelefonoProveedor: {
        type: DataTypes.STRING(50),
        allowNull: false
    },

    Activo: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    }
}, {
    tableName: 'proveedor',
    timestamps: false
});

module.exports = Proveedor;
