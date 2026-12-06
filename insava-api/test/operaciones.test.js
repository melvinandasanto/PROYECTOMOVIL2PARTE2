const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');

process.env.CLAVE_TOKEN = 'test-only-signing-key-not-used-by-these-route-tests';

const app = express();
app.use(express.json());
app.use((req, res, next) => {
    req.user = { IDUsuario: 1, rol: 'Administrador' };
    next();
});
app.use('/transacciones', require('../src/rutas/rutasTransacciones'));
app.use('/detalles-venta', require('../src/rutas/rutasDetallesVenta'));
app.use('/ventas', require('../src/rutas/rutasVentas'));
app.use('/maquilas', require('../src/rutas/rutasMaquilas'));
app.use('/inventario', require('../src/rutas/rutasInventario'));

let server;
let baseUrl;

before(async () => {
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve, reject) => {
        server.once('listening', resolve);
        server.once('error', reject);
    });
    baseUrl = 'http://127.0.0.1:' + server.address().port;
});

after(async () => {
    if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

async function request(path, method, body) {
    const response = await fetch(baseUrl + path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body ?? {}),
    });
    return { status: response.status, body: await response.json() };
}

test('transacciones y detalles derivados rechazan escrituras directas', async () => {
    const crearTransaccion = await request('/transacciones', 'POST');
    const editarTransaccion = await request('/transacciones/1', 'PUT');
    const editarDetalle = await request('/detalles-venta/1', 'DELETE');

    assert.equal(crearTransaccion.status, 405);
    assert.equal(editarTransaccion.status, 405);
    assert.equal(editarDetalle.status, 405);
    assert.equal(crearTransaccion.body.codigo, 'METODO_NO_PERMITIDO');
});

test('una venta registrada no permite cambiar sus datos', async () => {
    const respuesta = await request('/ventas/1', 'PUT', { IDCliente: 2 });

    assert.equal(respuesta.status, 409);
    assert.equal(respuesta.body.codigo, 'VENTA_INMUTABLE');
});

test('una maquila requiere los datos de su operación antes de crearla', async () => {
    const respuesta = await request('/maquilas', 'POST', { IDTransaccion: 1 });

    assert.equal(respuesta.status, 400);
    assert.ok(Array.isArray(respuesta.body.errores));
});

test('un movimiento manual no puede vincularse a una transacción', async () => {
    const respuesta = await request('/inventario/movimientos', 'POST', { IDTransaccion: 1 });

    assert.equal(respuesta.status, 400);
    assert.ok(Array.isArray(respuesta.body.errores));
});

test('el estado de una maquila solo admite valores del flujo definido', async () => {
    const respuesta = await request('/maquilas/1/estado', 'PATCH', { EstadoMaquila: 'Estado inválido' });

    assert.equal(respuesta.status, 400);
    assert.ok(Array.isArray(respuesta.body.errores));
});
