const { Router } = require('express');
const { validarAutenticacion, permitirRoles, soloConsultaOAdministrador } = require('../configuraciones/passport');

const router = Router();

router.use('/proveedores', validarAutenticacion, soloConsultaOAdministrador, require('./rutasProveedores'));
router.use('/clientes', validarAutenticacion, soloConsultaOAdministrador, require('./rutasClientes'));
router.use('/gastos-operativos', validarAutenticacion, soloConsultaOAdministrador, require('./rutasGastoperativo'));
router.use('/productos', validarAutenticacion, soloConsultaOAdministrador, require('./rutasProductos'));
router.use('/catalogos', validarAutenticacion, soloConsultaOAdministrador, require('./rutasCatalogos'));
router.use('/transacciones', validarAutenticacion, soloConsultaOAdministrador, require('./rutasTransacciones'));
router.use('/ventas', validarAutenticacion, soloConsultaOAdministrador, require('./rutasVentas'));
router.use('/detalles-venta', validarAutenticacion, soloConsultaOAdministrador, require('./rutasDetallesVenta'));
router.use('/maquilas', validarAutenticacion, soloConsultaOAdministrador, require('./rutasMaquilas'));
router.use('/inventario', validarAutenticacion, soloConsultaOAdministrador, require('./rutasInventario'));
router.use('/auditoria', validarAutenticacion, permitirRoles('Administrador'), require('./rutasAuditoria'));

// Usuarios y archivos aplican su propia autenticación y autorización.
router.use('/usuarios', require('./rutasUsuarios'));
router.use('/archivos', require('./rutasArchivos'));
router.use('/autenticacion', require('./rutasAutenticacion'));

module.exports = router;
