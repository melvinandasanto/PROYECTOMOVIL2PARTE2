
require('dotenv').config();

const { Sequelize } = require('sequelize');

const db = new Sequelize(
    process.env.NOMBRE_DB,
    process.env.USUARIO_DB,
    process.env.CONTRASENA_DB,
    {
        host: process.env.HOST_DB,
        port: Number(process.env.PORT_DB || 3306),
        dialect: 'mysql',
        logging: false
    }
);

module.exports = db;
