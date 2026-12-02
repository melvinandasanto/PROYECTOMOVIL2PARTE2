const { DataTypes } = require('sequelize');
const db = require('../configuraciones/db');

const Archivo = db.define('Archivo', {
    IDArchivo: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    NombreOriginal: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    NombreArchivo: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true
    },
    TipoArchivo: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    RutaArchivo: {
        type: DataTypes.STRING(500),
        allowNull: false
    },
    Tamano: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    Activo: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    }
}, {
    tableName: 'archivo',
    timestamps: false
});

module.exports = Archivo;
