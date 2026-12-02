const { DataTypes } = require('sequelize');
const db = require('../configuraciones/db');

const Producto = db.define('Producto', {
    IDProducto: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    Categoria: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    Nombre: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    Cantidad: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    PrecioUnitario: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    PorcentajeGerminacion: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
        validate: {
            min: 0,
            max: 100
        }
    },
    PrecioMaquila: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    IDProveedor: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    Activo: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    }
}, {
    tableName: 'producto',
    timestamps: false
});

module.exports = Producto;
