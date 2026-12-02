const campo = (clave, etiqueta, tipo = 'texto', opciones = {}) => ({ clave, etiqueta, tipo, ...opciones });
const opcional = { opcional: true };
const cliente = campo('IDCliente', 'Cliente', 'referencia', { origen: 'clientes' });
const producto = campo('IDProducto', 'Producto', 'referencia', { origen: 'productos' });
const metodo = campo('IDMetodoPago', 'Método de pago', 'referencia', { origen: 'pagos', opcional: true });
const cantidadVenta = campo('CantidadVendida', 'Cantidad vendida', 'positivo');
const estadosTransaccion = ['Pendiente', 'Confirmada', 'Completada', 'Cancelada'];
const estadosMaquila = ['Programada', 'EnProceso', 'Lista', 'Entregada', 'Cancelada'];

function catalogo(titulo, ruta, id, nombre) {
  return {
    titulo, ruta: '/catalogos/' + ruta, id, nombre,
    campos: [campo(nombre, 'Nombre')], detalle: [['Activo', 'Estado']],
  };
}

export const modulos = {
  productos: {
    titulo: 'Productos', ruta: '/productos', id: 'IDProducto', nombre: 'Nombre',
    resumen: [['Cantidad', 'Existencias'], ['PrecioUnitario', 'Precio unitario']],
    detalle: [['Categoria', 'Categoría'], ['PorcentajeGerminacion', 'Germinación (%)'], ['PrecioMaquila', 'Precio de maquila'], ['IDProveedor', 'Proveedor #']],
    campos: [
      campo('Nombre', 'Nombre'), campo('Categoria', 'Categoría'),
      campo('Cantidad', 'Existencias iniciales', 'decimal', { soloCrear: true }),
      campo('PrecioUnitario', 'Precio unitario', 'decimal'), campo('PorcentajeGerminacion', 'Germinación (%)', 'decimal', opcional),
      campo('PrecioMaquila', 'Precio de maquila', 'decimal', opcional),
      campo('IDProveedor', 'Proveedor', 'referencia', { origen: 'proveedores', opcional: true }),
    ],
  },
  clientes: {
    titulo: 'Clientes', ruta: '/clientes', id: 'IDCliente', nombre: 'PrimerNombre',
    resumen: [['NumTel', 'Teléfono']], detalle: [['NumeroIdentidad', 'Identidad'], ['Correo', 'Correo']],
    campos: [
      campo('NumeroIdentidad', 'Número de identidad'), campo('PrimerNombre', 'Primer nombre'),
      campo('SegundoNombre', 'Segundo nombre', 'texto', opcional), campo('PrimerApellido', 'Primer apellido'),
      campo('SegundoApellido', 'Segundo apellido', 'texto', opcional), campo('NumTel', 'Teléfono', 'telefono'),
      campo('Correo', 'Correo', 'correo', opcional),
    ],
  },
  proveedores: {
    titulo: 'Proveedores', ruta: '/proveedores', id: 'IDProveedor', nombre: 'NombreProveedor',
    resumen: [['TelefonoProveedor', 'Teléfono']],
    campos: [campo('NombreProveedor', 'Nombre del proveedor'), campo('TelefonoProveedor', 'Teléfono', 'telefono')],
  },
  ventas: {
    titulo: 'Ventas', ruta: '/ventas', id: 'IDTransaccion', singular: 'Venta',
    resumen: [['Cliente.PrimerNombre', 'Cliente'], ['Total', 'Total'], ['Estado', 'Estado']],
    detalle: [['Cliente', 'Cliente'], ['FechaCreacion', 'Fecha'], ['MetodoPago.NombreMetodo', 'Método de pago']],
    campos: [cliente, metodo], venta: true,
  },
  detalles: {
    titulo: 'Detalles de venta', ruta: '/detalles-venta', id: 'IDVentaProducto', singular: 'Detalle',
    resumen: [['Producto.Nombre', 'Producto'], ['CantidadVendida', 'Cantidad'], ['Subtotal', 'Subtotal']],
    detalle: [['IDTransaccion', 'Venta #'], ['IDProducto', 'Producto #'], ['PrecioUnitarioAplicado', 'Precio unitario']],
    campos: [
      campo('IDTransaccion', 'Venta', 'referencia', { origen: 'ventas', soloCrear: true }),
      { ...producto, soloCrear: true }, cantidadVenta,
    ],
  },
  movimientos: {
    titulo: 'Inventario', ruta: '/inventario/movimientos', id: 'IDMovimiento', singular: 'Movimiento',
    resumen: [['Producto.Nombre', 'Producto'], ['TipoMovimiento.NombreMovimiento', 'Tipo'], ['CantidadMovida', 'Cantidad']],
    detalle: [['FechaMovimiento', 'Fecha'], ['Descripcion', 'Descripción'], ['IDTransaccion', 'Transacción #']],
    campos: [
      { ...producto, soloCrear: true },
      campo('IDTipoMovimiento', 'Tipo de movimiento', 'referencia', { origen: 'tiposMovimiento', soloCrear: true }),
      campo('CantidadMovida', 'Cantidad', 'positivo'), campo('Descripcion', 'Descripción', 'texto', opcional),
    ],
    soloManual: true,
  },
  gastos: {
    titulo: 'Gastos operativos', ruta: '/gastos-operativos', id: 'IDGasto', nombre: 'Descripcion',
    resumen: [['TipoGasto', 'Tipo de gasto'], ['Monto', 'Monto'], ['Estado', 'Estado']],
    detalle: [['Usuario', 'Responsable'], ['Fecha', 'Fecha']],
    campos: [
      campo('TipoGasto', 'Tipo de gasto', 'opciones', { opciones: ['Planilla', 'Alquiler', 'Energía eléctrica', 'Agua', 'Internet / Teléfono', 'Combustible', 'Mantenimiento', 'Papelería / Oficina', 'Impuestos', 'Otros'] }),
      campo('Descripcion', 'Descripción'), campo('Monto', 'Monto', 'positivo'), campo('Usuario', 'Responsable'),
      campo('Estado', 'Estado', 'opciones', { opciones: ['Registrado', 'Anulado'], opcional: true }),
    ],
  },
  transacciones: {
    titulo: 'Transacciones', ruta: '/transacciones', id: 'IDTransaccion', singular: 'Transacción',
    resumen: [['IDCliente', 'Cliente #'], ['Estado', 'Estado'], ['Total', 'Total']],
    detalle: [['IDTipoTransaccion', 'Tipo #'], ['IDMetodoPago', 'Método de pago #'], ['FechaCreacion', 'Fecha']],
    campos: [
      cliente, campo('IDTipoTransaccion', 'Tipo de transacción', 'referencia', { origen: 'tiposTransaccion' }),
      metodo, campo('Estado', 'Estado', 'opciones', { opciones: estadosTransaccion, opcional: true }),
      campo('Total', 'Total', 'decimal', { opcional: true, enteros: 10 }),
    ],
  },
  maquilas: {
    titulo: 'Maquilas', ruta: '/maquilas', id: 'IDMaquila', singular: 'Maquila',
    resumen: [['EstadoMaquila', 'Estado'], ['CantidadMaquilada', 'Cantidad'], ['FechaEntrega', 'Entrega']],
    detalle: [['FechaInicio', 'Inicio'], ['PrecioPorUnidad', 'Precio por unidad'], ['IDTransaccion', 'Transacción #'], ['IDTipoOrigen', 'Origen #'], ['IDProducto', 'Producto #']],
    campos: [
      campo('IDTransaccion', 'Transacción', 'referencia', { origen: 'transacciones' }),
      campo('IDTipoOrigen', 'Origen de semilla', 'referencia', { origen: 'origenes' }),
      { ...producto, opcional: true }, campo('CantidadMaquilada', 'Cantidad', 'positivo'),
      campo('PrecioPorUnidad', 'Precio por unidad', 'decimal'), campo('FechaInicio', 'Fecha de inicio', 'fecha'),
      campo('FechaEntrega', 'Fecha de entrega', 'fecha'),
      campo('EstadoMaquila', 'Estado', 'opciones', { opciones: estadosMaquila, opcional: true }),
    ],
  },
  roles: catalogo('Roles', 'roles', 'IDRol', 'NombreRol'),
  pagos: catalogo('Métodos de pago', 'metodos-pago', 'IDMetodoPago', 'NombreMetodo'),
  tiposTransaccion: catalogo('Tipos de transacción', 'tipos-transaccion', 'IDTipoTransaccion', 'NombreTipo'),
  tiposMovimiento: catalogo('Tipos de movimiento', 'tipos-movimiento', 'IDTipoMovimiento', 'NombreMovimiento'),
  origenes: catalogo('Orígenes de semilla', 'tipos-origen-semilla', 'IDTipoOrigen', 'NombreOrigen'),
  archivos: {
    titulo: 'Archivos', ruta: '/archivos', id: 'IDArchivo', nombre: 'NombreOriginal', sinInactivos: true,
    resumen: [['TipoArchivo', 'Formato'], ['Tamano', 'Tamaño (bytes)']],
  },
  usuarios: {
    titulo: 'Usuarios', ruta: '/usuarios', id: 'IDUsuario', nombre: 'PrimerNombre', soloAdministrador: true, sinInactivos: true,
    resumen: [['NombreUsuario', 'Usuario'], ['Rol.NombreRol', 'Rol']],
    detalle: [['Correo', 'Correo'], ['NumeroIdentidad', 'Identidad']],
    campos: [
      campo('NumeroIdentidad', 'Número de identidad'), campo('NombreUsuario', 'Usuario'),
      campo('PrimerNombre', 'Primer nombre'), campo('SegundoNombre', 'Segundo nombre', 'texto', opcional),
      campo('PrimerApellido', 'Primer apellido'), campo('SegundoApellido', 'Segundo apellido', 'texto', opcional),
      campo('Correo', 'Correo', 'correo', opcional), campo('IDRol', 'Rol', 'referencia', { origen: 'roles' }),
      campo('contrasena', 'Contraseña inicial (mínimo 8 caracteres)', 'clave', { soloCrear: true }),
    ],
  },
  auditoria: {
    titulo: 'Auditoría', ruta: '/auditoria', id: 'IDAuditoria', nombre: 'Modulo', soloAdministrador: true, sinInactivos: true,
    resumen: [['Accion', 'Acción'], ['Entidad', 'Entidad'], ['Fecha', 'Fecha']],
    detalle: [['EntidadId', 'Registro #'], ['IDUsuario', 'Usuario #'], ['DireccionIP', 'Dirección IP']],
  },
};

export const grupos = [
  { titulo: 'Operaciones', claves: ['ventas', 'detalles', 'movimientos', 'maquilas', 'transacciones', 'gastos'] },
  { titulo: 'Registros', claves: ['productos', 'clientes', 'proveedores', 'archivos'] },
  { titulo: 'Catálogos', claves: ['roles', 'pagos', 'tiposTransaccion', 'tiposMovimiento', 'origenes'] },
  { titulo: 'Administración', claves: ['usuarios', 'auditoria'] },
];

export function nombrePersona(persona) {
  return [persona.PrimerNombre, persona.SegundoNombre, persona.PrimerApellido, persona.SegundoApellido]
    .filter(Boolean).join(' ');
}

export function nombreRegistro(modulo, registro) {
  if (modulo.nombre === 'PrimerNombre') return nombrePersona(registro) || '#' + registro[modulo.id];
  return registro[modulo.nombre] || (modulo.singular ?? 'Registro') + ' #' + registro[modulo.id];
}

export function valorRegistro(registro, clave) {
  const valor = clave.split('.').reduce((objeto, parte) => objeto?.[parte], registro);
  if (valor === null || valor === undefined || valor === '') return null;
  if (typeof valor === 'boolean') return valor ? 'Activo' : 'Inactivo';
  if (clave === 'Cliente') return nombrePersona(valor);
  if (clave.startsWith('Fecha') && typeof valor === 'string' && valor.includes('T')) {
    const fecha = new Date(valor);
    if (!Number.isNaN(fecha.getTime())) return fecha.toLocaleString('es-HN');
  }
  return String(valor);
}

export const camposDetalleVenta = [producto, cantidadVenta];

export function prepararDatos(campos, valores, editando = false) {
  const datos = {};
  for (const { clave, etiqueta, tipo, opcional, enteros = 8 } of campos) {
    const entrada = String(valores[clave] ?? '');
    let valor = tipo === 'clave' ? entrada : entrada.trim();
    if (!valor && opcional) {
      if (editando && tipo !== 'opciones') datos[clave] = null;
      continue;
    }
    if (!valor) throw new Error('Completa el campo ' + etiqueta + '.');
    if (tipo === 'decimal' || tipo === 'positivo') {
      valor = valor.replace(',', '.');
      const patron = new RegExp('^\\d{1,' + enteros + '}(\\.\\d{1,2})?$');
      if (!patron.test(valor) || (tipo === 'positivo' && Number(valor) <= 0)) {
        throw new Error('Revisa ' + etiqueta + '. Usa hasta dos decimales y una cantidad válida.');
      }
      valor = Number(valor);
    }
    if (tipo === 'referencia') {
      valor = Number(valor);
      if (!Number.isSafeInteger(valor) || valor < 1) throw new Error('Selecciona ' + etiqueta + '.');
    }
    if (tipo === 'fecha') {
      const fecha = new Date(valor + 'T00:00:00Z');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(valor) || Number.isNaN(fecha.getTime()) || fecha.toISOString().slice(0, 10) !== valor) {
        throw new Error(etiqueta + ' debe ser una fecha válida en formato AAAA-MM-DD.');
      }
    }
    if (tipo === 'clave' && valor.length < 8) throw new Error('Usa al menos ocho caracteres en la contraseña.');
    datos[clave] = valor;
  }
  return datos;
}

