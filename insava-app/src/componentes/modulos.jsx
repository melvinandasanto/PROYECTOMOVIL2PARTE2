const campo = (clave, etiqueta, tipo = 'texto', opciones = {}) => ({ clave, etiqueta, tipo, ...opciones });
const opcional = { opcional: true };
const cliente = campo('IDCliente', 'Cliente', 'referencia', { origen: 'clientes' });
const producto = campo('IDProducto', 'Producto', 'referencia', { origen: 'productos' });
const metodo = campo('IDMetodoPago', 'Método de pago', 'referencia', { origen: 'pagos' });
const cantidadVenta = campo('CantidadVendida', 'Cantidad vendida', 'positivo');
const estadosMaquila = ['Programada', 'EnProceso', 'Lista', 'Entregada', 'Cancelada'];

function catalogo(titulo, ruta, id, nombre, maximo = 50) {
  return {
    titulo, ruta: '/catalogos/' + ruta, id, nombre,
    campos: [campo(nombre, 'Nombre', 'texto', { maximo })], detalle: [['Activo', 'Estado']],
  };
}

export const modulos = {
  productos: {
    titulo: 'Productos', ruta: '/productos', id: 'IDProducto', nombre: 'Nombre',
    resumen: [['Cantidad', 'Existencias'], ['PrecioUnitario', 'Precio unitario']],
    detalle: [['Categoria', 'Categoría'], ['PorcentajeGerminacion', 'Germinación (%)'], ['PrecioMaquila', 'Precio de maquila'], ['IDProveedor', 'Proveedor #']],
    campos: [
      campo('Nombre', 'Nombre', 'texto', { maximo: 100 }), campo('Categoria', 'Categoría', 'texto', { maximo: 50 }),
      campo('Cantidad', 'Existencias iniciales', 'decimal', { soloCrear: true }),
      campo('PrecioUnitario', 'Precio unitario', 'decimal'),
      campo('PorcentajeGerminacion', 'Germinación (%)', 'decimal', { ...opcional, enteros: 2, limite: 99.99 }),
      campo('PrecioMaquila', 'Precio de maquila', 'decimal', opcional),
      campo('IDProveedor', 'Proveedor', 'referencia', { origen: 'proveedores', opcional: true }),
    ],
  },
  clientes: {
    titulo: 'Clientes', ruta: '/clientes', id: 'IDCliente', nombre: 'PrimerNombre',
    resumen: [['NumTel', 'Teléfono']], detalle: [['NumeroIdentidad', 'Identidad'], ['Correo', 'Correo']],
    campos: [
      campo('NumeroIdentidad', 'Número de identidad', 'identidad'),
      campo('PrimerNombre', 'Primer nombre', 'nombre', { maximo: 50 }),
      campo('SegundoNombre', 'Segundo nombre', 'nombre', { ...opcional, maximo: 50 }),
      campo('PrimerApellido', 'Primer apellido', 'nombre', { maximo: 50 }),
      campo('SegundoApellido', 'Segundo apellido', 'nombre', { ...opcional, maximo: 50 }),
      campo('NumTel', 'Teléfono', 'telefono'),
      campo('Correo', 'Correo', 'correo', { maximo: 150 }),
    ],
  },
  proveedores: {
    titulo: 'Proveedores', ruta: '/proveedores', id: 'IDProveedor', nombre: 'NombreProveedor',
    resumen: [['TelefonoProveedor', 'Teléfono']],
    campos: [campo('NombreProveedor', 'Nombre del proveedor', 'texto', { maximo: 100 }),
      campo('TelefonoProveedor', 'Teléfono', 'telefono')],
  },
  ventas: {
    titulo: 'Ventas', ruta: '/ventas', id: 'IDTransaccion', singular: 'Venta',
    resumen: [['Cliente.PrimerNombre', 'Cliente'], ['Total', 'Total'], ['Estado', 'Estado']],
    detalle: [['Cliente', 'Cliente'], ['FechaCreacion', 'Fecha'], ['MetodoPago.NombreMetodo', 'Método de pago']],
    campos: [cliente, metodo], camposEdicion: [], venta: true,
  },
  detalles: {
    titulo: 'Detalles de venta', ruta: '/detalles-venta', id: 'IDVentaProducto', singular: 'Detalle',
    resumen: [['Producto.Nombre', 'Producto'], ['CantidadVendida', 'Cantidad'], ['Subtotal', 'Subtotal']],
    detalle: [['IDTransaccion', 'Venta #'], ['IDProducto', 'Producto #'], ['PrecioUnitarioAplicado', 'Precio unitario']],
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
      campo('Descripcion', 'Descripción', 'texto', { maximo: 200 }), campo('Monto', 'Monto', 'positivo'),
      campo('Usuario', 'Responsable', 'texto', { maximo: 100 }),
      campo('Estado', 'Estado', 'opciones', { opciones: ['Registrado', 'Anulado'], opcional: true }),
    ],
  },
  maquilas: {
    titulo: 'Maquilas', ruta: '/maquilas', id: 'IDMaquila', singular: 'Maquila',
    resumen: [['Transaccion.Cliente', 'Cliente'], ['EstadoMaquila', 'Estado'], ['CantidadMaquilada', 'Cantidad'], ['FechaEntrega', 'Entrega']],
    detalle: [['Transaccion.IDCliente', 'Cliente #'], ['FechaInicio', 'Inicio'], ['PrecioPorUnidad', 'Precio por unidad'], ['IDTransaccion', 'Transacción #']],
    campos: [
      cliente,
      campo('IDTipoOrigen', 'Origen de semilla', 'referencia', { origen: 'origenes' }),
      { ...producto, opcional: true }, campo('CantidadMaquilada', 'Cantidad', 'positivo'),
      campo('PrecioPorUnidad', 'Precio por unidad', 'decimal'), campo('FechaInicio', 'Fecha de inicio', 'fecha'),
      campo('FechaEntrega', 'Fecha de entrega', 'fecha'),
    ],
    camposEdicion: [campo('EstadoMaquila', 'Cambiar estado', 'opciones', { opciones: estadosMaquila })],
    rutaEdicion: 'estado',
    metodoEdicion: 'PATCH',
  },
  roles: catalogo('Roles', 'roles', 'IDRol', 'NombreRol'),
  pagos: catalogo('Métodos de pago', 'metodos-pago', 'IDMetodoPago', 'NombreMetodo'),
  tiposTransaccion: catalogo('Tipos de transacción', 'tipos-transaccion', 'IDTipoTransaccion', 'NombreTipo', 100),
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
      campo('NumeroIdentidad', 'Número de identidad', 'identidad'),
      campo('NombreUsuario', 'Usuario', 'usuario', { maximo: 50 }),
      campo('PrimerNombre', 'Primer nombre', 'nombre', { maximo: 50 }),
      campo('SegundoNombre', 'Segundo nombre', 'nombre', { ...opcional, maximo: 50 }),
      campo('PrimerApellido', 'Primer apellido', 'nombre', { maximo: 50 }),
      campo('SegundoApellido', 'Segundo apellido', 'nombre', { ...opcional, maximo: 50 }),
      campo('Correo', 'Correo', 'correo', { maximo: 150 }),
      campo('IDRol', 'Rol', 'referencia', { origen: 'roles' }),
      campo('contrasena', 'Contraseña inicial', 'clave', { soloCrear: true }),
    ],
  },
  auditoria: {
    titulo: 'Auditoría', ruta: '/auditoria', id: 'IDAuditoria', nombre: 'Modulo', soloAdministrador: true, sinInactivos: true,
    resumen: [['Accion', 'Acción'], ['Entidad', 'Entidad'], ['Fecha', 'Fecha']],
    detalle: [['EntidadId', 'Registro #'], ['IDUsuario', 'Usuario #'], ['DireccionIP', 'Dirección IP']],
  },
};

export const grupos = [
  { titulo: 'Operaciones', claves: ['ventas', 'movimientos', 'maquilas', 'gastos'] },
  { titulo: 'Registros', claves: ['productos', 'clientes', 'proveedores', 'archivos'] },
  { titulo: 'Catálogos', claves: ['roles', 'pagos', 'tiposMovimiento', 'origenes'] },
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
  if (clave === 'Cliente' || clave === 'Transaccion.Cliente') return nombrePersona(valor);
  if (clave.startsWith('Fecha') && typeof valor === 'string' && valor.includes('T')) {
    const fecha = new Date(valor);
    if (!Number.isNaN(fecha.getTime())) return fecha.toLocaleString('es-HN');
  }
  return String(valor);
}

export const camposDetalleVenta = [producto, cantidadVenta];

export function validarIdentificador(entrada) {
  const valor = entrada.trim();
  if (!valor) return 'Escribe tu usuario, correo o identidad.';
  if (valor.length > 150) return 'Usa hasta 150 caracteres.';
  if (valor.includes('@') && !correoValido(valor)) return 'Escribe un correo válido, por ejemplo nombre@dominio.com.';
  return '';
}

export function validarPin(valor) {
  if (!valor) return 'Ingresa el PIN de seis dígitos.';
  return /^\d{6}$/.test(valor) ? '' : 'El PIN debe tener exactamente seis dígitos.';
}

function correoValido(valor) {
  return /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(valor);
}

export function validarCampo({ tipo, opcional, enteros = 8, maximo, limite, opciones }, entrada) {
  const original = String(entrada ?? '');
  const valor = original.trim();
  if (!valor) return opcional ? '' : 'Este campo es obligatorio.';
  if (maximo && valor.length > maximo) return 'Usa hasta ' + maximo + ' caracteres.';
  if (tipo === 'decimal' || tipo === 'positivo') {
    const normalizado = valor.replace(',', '.');
    const patron = new RegExp('^\\d{1,' + enteros + '}(\\.\\d{1,2})?$');
    if (!patron.test(normalizado)) return 'Usa hasta ' + enteros + ' cifras enteras y dos decimales, sin signo.';
    if (tipo === 'positivo' && Number(normalizado) <= 0) return 'Escribe un valor mayor que cero.';
    if (limite !== undefined && Number(normalizado) > limite) return 'El valor máximo es ' + limite + '.';
  }
  if (tipo === 'referencia' && (!/^\d+$/.test(valor) || !Number.isSafeInteger(Number(valor)) || Number(valor) < 1)) {
    return 'Selecciona un registro válido.';
  }
  if (tipo === 'opciones' && !opciones.includes(valor)) return 'Selecciona una opción de la lista.';
  if (tipo === 'fecha') {
    const fecha = new Date(valor + 'T00:00:00Z');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(valor) || Number.isNaN(fecha.getTime()) || fecha.toISOString().slice(0, 10) !== valor) {
      return 'Escribe una fecha válida en formato AAAA-MM-DD.';
    }
  }
  if (tipo === 'correo' && (typeof entrada !== 'string' ||
    !/^[a-z\d]+(?:\.[a-z\d]+)*(?:\+[a-z\d_-]+(?:\.[a-z\d_-]+)*)?@gmail\.com$/i.test(valor))) {
    return 'Escribe una dirección válida que termine en @gmail.com.';
  }
  if (tipo === 'telefono' && !/^\d{8}$/.test(original)) {
    return 'Escribe un teléfono de 8 dígitos, sin espacios ni guiones.';
  }
  if (tipo === 'nombre' && !/^\p{L}[\p{L}\p{M} .’'-]*$/u.test(valor)) {
    return 'Escribe un nombre con letras, sin números.';
  }
  if (tipo === 'identidad' && !/^\d{13}$/.test(original)) {
    return 'Escribe los 13 dígitos de la identidad hondureña, sin espacios ni guiones.';
  }
  if (tipo === 'usuario' && !/^[A-Za-z][A-Za-z0-9._-]{2,49}$/.test(valor)) {
    return 'Usa de 3 a 50 caracteres. Empieza con una letra y usa letras, números, puntos, guiones o guion bajo.';
  }
  if (tipo === 'clave' && valor.length < 8) return 'Usa al menos ocho caracteres sin contar los espacios de los extremos.';
  return '';
}

export function prepararDatos(campos, valores, editando = false) {
  const datos = {};
  const errores = {};
  for (const campo of campos) {
    const { clave, tipo } = campo;
    const entrada = valores[clave] ?? '';
    const valor = String(entrada).trim();
    const error = validarCampo(campo, entrada);
    if (error) {
      errores[clave] = error;
    } else if (!valor) {
      if (editando && tipo !== 'opciones') datos[clave] = null;
    } else if (tipo === 'decimal' || tipo === 'positivo' || tipo === 'referencia') {
      datos[clave] = Number(valor.replace(',', '.'));
    } else {
      datos[clave] = tipo === 'clave' ? entrada : valor;
    }
  }
  return { datos, errores };
}

