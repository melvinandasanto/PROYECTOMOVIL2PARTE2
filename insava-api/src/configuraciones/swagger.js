const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'INSAVA API',
            version: '1.0.0',
            description: 'API REST del sistema INSAVA para ventas, compras, inventario, maquilas, clientes, proveedores y auditoría.'
        },
        tags: [
            { name: 'Sistema', description: 'Estado general de la API' },
            { name: 'Autenticación', description: 'Inicio, cierre de sesión y acceso por correo' },
            { name: 'Clientes', description: 'Gestión de clientes' },
            { name: 'Proveedores', description: 'Gestión de proveedores' },
            { name: 'Productos', description: 'Gestión de productos y existencias' },
            { name: 'Usuarios', description: 'Cuentas y roles de acceso' },
            { name: 'GastosOperativos', description: 'Gestión de gastos operativos' },
            { name: 'Transacciones', description: 'Registro y consulta de transacciones' },
            { name: 'Maquilas', description: 'Trabajos de maquila de semilla' },
            { name: 'Ventas', description: 'Registro y consulta de ventas' },
            { name: 'Detalles de venta', description: 'Productos incluidos en cada venta' },
            { name: 'Inventario', description: 'Movimientos y control de inventario' },
            { name: 'Catálogos', description: 'Catálogos utilizados por la operación' },
            { name: 'Auditoría', description: 'Consulta de cambios y operaciones registradas' },
            { name: 'Archivos', description: 'Carga, consulta, descarga y eliminación lógica de imágenes y PDF' },
        ],
        servers: [
            {
                url: 'http://localhost:' + (process.env.PORT || 3000),

            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            }
        }
    },
    apis: [
        path.join(__dirname, '../rutas/rutas*.js').split(path.sep).join('/')
    ]
};

const specs = swaggerJsdoc(options);

module.exports = (app) => {
    app.use('/api-docs', (req, res, next) => {
        res.set('Cache-Control', 'no-store');
        next();
    }, swaggerUi.serve, swaggerUi.setup(specs, {
        deepLinking: false,
        customJs: ['/api-docs/swagger-clear.js', '/api-docs/swagger-auth.js']
    }));
};
