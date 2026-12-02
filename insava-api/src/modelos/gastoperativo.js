const db = require('../configuraciones/db');
const { DataTypes } = require('sequelize');

const Gastoperativo = db.define('GastoOperativo', {
    IDGasto: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    Fecha: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },
    TipoGasto: {
        type: DataTypes.ENUM(
            'Planilla',
            'Alquiler',
            'Energía eléctrica',
            'Agua',
            'Internet / Teléfono',
            'Combustible',
            'Mantenimiento',
            'Papelería / Oficina',
            'Impuestos',
            'Otros'
        ),
        allowNull: false,
    },
    Descripcion: {
        type: DataTypes.STRING(200),
        allowNull: false,
    },
    Monto: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: 0.01,
        },
    },
    Usuario: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },
    Estado: {
        type: DataTypes.ENUM('Registrado', 'Anulado'),
        allowNull: false,
        defaultValue: 'Registrado',
    },
    Activo: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
    },
}, {
    tableName: 'gastoperativo',
    timestamps: false,
});

module.exports = Gastoperativo;
