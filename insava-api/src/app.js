require('dotenv').config();

const express = require('express');
const path = require('path');
const multer = require('multer');
const morgan = require('morgan');
const db = require('./configuraciones/db');
const inicializarBase = require('./configuraciones/inicializarBase');
const Rol = require('./modelos/rol');
const MetodoPago = require('./modelos/metodoPago');
const TipoTransaccion = require('./modelos/tipoTransaccion');
const TipoMovimiento = require('./modelos/tipoMovimiento');
const TipoOrigenSemilla = require('./modelos/tipoOrigenSemilla');
const Usuario = require('./modelos/usuario');
const Cliente = require('./modelos/cliente');
const Proveedor = require('./modelos/proveedor');
const Producto = require('./modelos/producto');
const GastoOperativo = require('./modelos/gastoperativo');
const Transaccion = require('./modelos/transaccion');
const MovimientoProducto = require('./modelos/movimientoProducto');
const VentaProducto = require('./modelos/ventaProducto');
const MaquilaSemilla = require('./modelos/maquilaSemilla');
const BitacoraAcceso = require('./modelos/bitacoraAcceso');
const Auditoria = require('./modelos/auditoria');
const Sesion = require('./modelos/sesion');
const Archivo = require('./modelos/archivo');

Rol.hasMany(Usuario, { foreignKey: 'IDRol' });
Usuario.belongsTo(Rol, { foreignKey: 'IDRol' });
Usuario.hasMany(Transaccion, { foreignKey: 'IDUsuario' });
Transaccion.belongsTo(Usuario, { foreignKey: 'IDUsuario' });
Usuario.hasMany(Auditoria, { foreignKey: 'IDUsuario' });
Auditoria.belongsTo(Usuario, { foreignKey: 'IDUsuario' });

Proveedor.hasMany(Producto, { foreignKey: 'IDProveedor' });
Producto.belongsTo(Proveedor, { foreignKey: 'IDProveedor' });
Cliente.hasMany(Transaccion, { foreignKey: 'IDCliente' });
Transaccion.belongsTo(Cliente, { foreignKey: 'IDCliente' });
MetodoPago.hasMany(Transaccion, { foreignKey: 'IDMetodoPago' });
Transaccion.belongsTo(MetodoPago, { foreignKey: 'IDMetodoPago' });
TipoTransaccion.hasMany(Transaccion, { foreignKey: 'IDTipoTransaccion' });
Transaccion.belongsTo(TipoTransaccion, { foreignKey: 'IDTipoTransaccion' });

Transaccion.hasMany(VentaProducto, { foreignKey: 'IDTransaccion' });
VentaProducto.belongsTo(Transaccion, { foreignKey: 'IDTransaccion' });
Producto.hasMany(VentaProducto, { foreignKey: 'IDProducto' });
VentaProducto.belongsTo(Producto, { foreignKey: 'IDProducto' });
Producto.hasMany(MovimientoProducto, { foreignKey: 'IDProducto' });
MovimientoProducto.belongsTo(Producto, { foreignKey: 'IDProducto' });
TipoMovimiento.hasMany(MovimientoProducto, { foreignKey: 'IDTipoMovimiento' });
MovimientoProducto.belongsTo(TipoMovimiento, { foreignKey: 'IDTipoMovimiento' });
Transaccion.hasMany(MovimientoProducto, { foreignKey: 'IDTransaccion' });
MovimientoProducto.belongsTo(Transaccion, { foreignKey: 'IDTransaccion' });
Transaccion.hasOne(MaquilaSemilla, { foreignKey: 'IDTransaccion' });
MaquilaSemilla.belongsTo(Transaccion, { foreignKey: 'IDTransaccion' });
Producto.hasMany(MaquilaSemilla, { foreignKey: 'IDProducto' });
MaquilaSemilla.belongsTo(Producto, { foreignKey: 'IDProducto' });
TipoOrigenSemilla.hasMany(MaquilaSemilla, { foreignKey: 'IDTipoOrigen' });
MaquilaSemilla.belongsTo(TipoOrigenSemilla, { foreignKey: 'IDTipoOrigen' });
const rutas = require('./rutas');
const rutasSistema = require('./rutas/rutasSistema');
const { passport } = require('./configuraciones/passport');
const swaggerSetup = require('./configuraciones/swagger');


const app = express();
const PORT = process.env.PORT || 3000;

app.use(morgan('common'));
app.use(express.json());

app.use(passport.initialize());

app.use('/', rutasSistema);
app.use('/api/v1', rutas);

const limpiarJsonConClear = `
(function () {
    function vaciarValores(valor) {
        if (Array.isArray(valor)) return valor.map(vaciarValores);
        if (valor !== null && typeof valor === 'object') {
            return Object.fromEntries(Object.entries(valor).map(([clave, dato]) => [clave, vaciarValores(dato)]));
        }
        return typeof valor === 'string' ? '' : null;
    }

    document.addEventListener('click', function (evento) {
        if (!(evento.target instanceof Element)) return;
        const boton = evento.target.closest('button.btn-clear');
        const operacion = boton?.closest('.opblock');
        const editor = operacion?.querySelector('textarea.body-param__text');
        const ruta = operacion?.querySelector('.opblock-summary-path')?.getAttribute('data-path');
        const metodo = operacion?.querySelector('.opblock-summary-method')?.textContent?.toLowerCase();
        const sistema = window.ui?.getSystem?.();
        if (!editor || !ruta || !metodo || !sistema?.oas3Actions || !sistema?.oas3Selectors) return;

        const plantilla = sistema.oas3Selectors.selectDefaultRequestBodyValue(ruta, metodo);
        let jsonLimpio = '';
        try {
            jsonLimpio = JSON.stringify(vaciarValores(JSON.parse(plantilla || editor.value)), null, 2);
        } catch (_) {
            // Si el cuerpo está inválido, el editor queda vacío.
        }
        setTimeout(function () {
            sistema.oas3Actions.setRequestBodyValue({ value: jsonLimpio, pathMethod: [ruta, metodo] });
        }, 0);
    }, true);
}());`;

app.get('/api-docs/swagger-clear.js', (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.type('text/javascript').send(limpiarJsonConClear);
});
app.get('/api-docs/swagger-auth.js', (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.sendFile(path.join(__dirname, 'configuraciones', 'swaggerAuth.js'));
});
swaggerSetup(app);

app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        return res.status(400).json({
            mensaje: error.code === 'LIMIT_FILE_SIZE'
                ? 'El archivo supera el tamaño máximo de 5 MB'
                : 'Error al recibir el archivo',
            codigo: error.code
        });
    }

    if (error.message === 'Solo se permiten imágenes JPG, JPEG, PNG y archivos PDF') {
        return res.status(400).json({
            mensaje: error.message
        });
    }
    console.error('Error al procesar solicitud:', error.name || 'Error');
    if (res.headersSent) return next(error);
    if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({ mensaje: 'Ya existe un registro con esos datos' });
    }
    if (error.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(400).json({ mensaje: 'Una referencia indicada no existe' });
    }
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
            mensaje: 'El cuerpo no es JSON valido. Revisa comas, comillas y llaves.'
        });
    }
    if (error.name === 'SequelizeValidationError') {
        return res.status(400).json({
            mensaje: 'Los datos no cumplen las validaciones del modelo.',
            campos: [...new Set((error.errors || []).map(item => item.path).filter(Boolean))]
        });
    }
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
});

async function iniciarServidor() {
    try {
        await db.authenticate();
        await db.sync();
        await inicializarBase();

        console.log('Conexión a MySQL establecida correctamente.');

        app.listen(PORT, () => {
            console.log(
                `Servidor INSAVA ejecutándose en http://localhost:${PORT}`
            );
        });

    } catch (error) {
        console.error('Error al conectar con MySQL:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    iniciarServidor();
}

module.exports = app;
