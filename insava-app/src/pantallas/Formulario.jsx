import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Text } from 'react-native';
import Pagina from '../componentes/plantilla/Pagina';
import { Aviso, Boton, Campo, Tarjeta, texto } from '../componentes/Controles';
import Selector from '../componentes/Selector';
import { camposDetalleVenta, modulos, nombreRegistro, prepararDatos, validarCampo } from '../componentes/modulos';
import { useSesion } from '../componentes/Sesion';

function normalizar(valor) {
  return String(valor ?? '');
}

const transicionesMaquila = {
  Programada: ['EnProceso', 'Cancelada'],
  EnProceso: ['Lista', 'Cancelada'],
  Lista: ['Entregada', 'Cancelada'],
  Entregada: [],
  Cancelada: [],
};

function opcionesCampo(campo, referencias, clave, estadoActual) {
  if (campo.tipo === 'opciones') {
    const valores = clave === 'maquilas' && campo.clave === 'EstadoMaquila' && estadoActual
      ? [estadoActual, ...(transicionesMaquila[estadoActual] ?? [])]
      : campo.opciones;
    return valores.map((valor) => ({ valor, etiqueta: valor === 'EnProceso' ? 'En proceso' : valor }));
  }
  const origen = modulos[campo.origen];
  return (referencias[campo.origen] ?? [])
    .filter((registro) => registro.Activo !== false)
    .filter((registro) => clave !== 'movimientos' || campo.origen !== 'tiposMovimiento' ||
      ['Ingreso', 'Salida'].includes(registro.NombreMovimiento))
    .filter((registro) => clave !== 'maquilas' || campo.origen !== 'origenes' ||
      ['Stock', 'Cliente'].includes(registro.NombreOrigen))
    .map((registro) => ({
      valor: registro[origen.id],
      etiqueta: nombreRegistro(origen, registro) +
        (campo.origen === 'productos' ? ' · Existencias ' + registro.Cantidad : '') +
        (campo.origen === 'clientes' || campo.origen === 'proveedores' ? ' · #' + registro[origen.id] : ''),
    }));
}

function Entrada({ campo, valor, onChange, onBlur, referencias, clave, estadoActual, ocupado, error }) {
  if (campo.tipo === 'referencia' || campo.tipo === 'opciones') {
    return <Selector etiqueta={campo.etiqueta} obligatorio={!campo.opcional} error={error}
      opciones={opcionesCampo(campo, referencias, clave, estadoActual)}
      valor={valor} onChange={onChange} opcional={campo.opcional && campo.tipo === 'referencia'} bloqueado={ocupado} />;
  }

  const teclados = { decimal: 'decimal-pad', positivo: 'decimal-pad', telefono: 'number-pad', identidad: 'number-pad', correo: 'email-address' };
  const ayudas = {
    fecha: 'Formato AAAA-MM-DD', clave: 'Mínimo ocho caracteres', usuario: 'Empieza con una letra',
    telefono: '8 dígitos, sin espacios ni guiones', identidad: '13 dígitos, sin espacios ni guiones',
    correo: 'Usa una dirección @gmail.com',
  };
  return <Campo etiqueta={campo.etiqueta} obligatorio={!campo.opcional} error={error} ayuda={ayudas[campo.tipo]}
    value={valor} onChangeText={onChange} onBlur={onBlur} editable={!ocupado}
    autoCapitalize={campo.tipo === 'nombre' ? 'words' : 'none'}
    autoCorrect={campo.tipo === 'correo' ? false : undefined}
    secureTextEntry={campo.tipo === 'clave'} keyboardType={teclados[campo.tipo] ?? 'default'}
    placeholder={campo.tipo === 'fecha' ? 'AAAA-MM-DD' : undefined} />;
}

function valoresIniciales(campos, registro) {
  return Object.fromEntries(campos.map(({ clave }) => [clave, normalizar(registro?.[clave])]));
}

export default function Formulario({ navigation, route }) {
  const { administrador, solicitarPrivado } = useSesion();
  const { clave, id } = route.params;
  const modulo = modulos[clave];
  const campos = useMemo(() => {
    const definicion = id ? (modulo.camposEdicion ?? (modulo.venta ? [] : modulo.campos)) : modulo.campos;
    return definicion?.filter((campo) => !id || !campo.soloCrear) ?? [];
  }, [modulo, id]);
  const formularioPermitido = id
    ? Boolean(modulo.camposEdicion ?? (!modulo.venta && modulo.campos))
    : Boolean(modulo.campos);
  const ventaNueva = modulo.venta && !id;
  const ruta = modulo.ruta + (id ? '/' + encodeURIComponent(id) : '');
  const rutaGuardar = id && modulo.rutaEdicion ? ruta + '/' + modulo.rutaEdicion : ruta;
  const [valores, cambiarValores] = useState({});
  const [original, cambiarOriginal] = useState({});
  const [referencias, cambiarReferencias] = useState({});
  const [detalles, cambiarDetalles] = useState([{ llave: 0, valores: {} }]);
  const siguienteDetalle = useRef(1);
  const [carga, cambiarCarga] = useState(null);
  const [intento, reintentar] = useState(0);
  const cargaActual = carga?.ruta === ruta && carga.intento === intento ? carga : null;
  const [error, cambiarError] = useState('');
  const [errores, cambiarErrores] = useState({});
  const [confirmacion, cambiarConfirmacion] = useState('');
  const [ocupado, cambiarOcupado] = useState(false);
  const enviando = useRef(false);
  const origenMaquila = clave === 'maquilas' && !id && referencias.origenes?.find(
    (registro) => String(registro.IDTipoOrigen) === String(valores.IDTipoOrigen)
  );
  const camposVisibles = campos.map((campo) => clave === 'maquilas' && campo.clave === 'IDProducto'
    ? { ...campo, opcional: origenMaquila?.NombreOrigen !== 'Stock' }
    : campo);

  useEffect(() => {
    if (!administrador || !formularioPermitido) return;
    const cancelar = new AbortController();
    const config = { signal: cancelar.signal };
    const origenes = [...new Set([...campos, ...(ventaNueva ? camposDetalleVenta : [])].map((campo) => campo.origen).filter(Boolean))];
    const listas = origenes.map(async (origen) => {
      const datos = await solicitarPrivado(modulos[origen].ruta, config);
      if (!Array.isArray(datos)) throw new Error('No se pudo cargar ' + modulos[origen].titulo.toLowerCase() + '.');
      return [origen, datos];
    });
    const detalle = id ? solicitarPrivado(ruta, config) : Promise.resolve(null);
    Promise.all([detalle, ...listas]).then(([registro, ...opciones]) => {
      if (cancelar.signal.aborted) return;
      if (id && String(registro?.[modulo.id]) !== String(id)) throw new Error('El registro recibido no coincide.');
      if (registro?.Activo === false || (modulo.soloManual && registro?.IDTransaccion)) {
        throw new Error('Este registro no se puede editar desde este formulario.');
      }
      const inicial = valoresIniciales(campos, registro);
      cambiarValores(inicial);
      cambiarOriginal(inicial);
      cambiarReferencias(Object.fromEntries(opciones));
      cambiarCarga({ ruta, intento, error: '' });
    }).catch((problema) => {
      if (!cancelar.signal.aborted) cambiarCarga({ ruta, intento, error: problema.message });
    });
    return () => cancelar.abort();
  }, [administrador, campos, formularioPermitido, id, intento, modulo, ruta, solicitarPrivado, ventaNueva]);

  function validarEntrada(campo, valor, rutaCampo, alSalir = false) {
    cambiarErrores((actual) => {
      if (!alSalir && !actual[rutaCampo]) return actual;
      return { ...actual, [rutaCampo]: validarCampo(campo, valor) };
    });
  }

  function revisarFormulario() {
    const editados = id ? camposVisibles.filter((campo) => valores[campo.clave] !== original[campo.clave]) : camposVisibles;
    const { datos, errores: invalidos } = prepararDatos(editados, valores, Boolean(id));
    if (clave === 'maquilas' && datos.FechaInicio && datos.FechaEntrega && datos.FechaEntrega < datos.FechaInicio) {
      invalidos.FechaEntrega = 'La fecha de entrega no puede ser anterior a la fecha de inicio.';
    }
    if (origenMaquila?.NombreOrigen === 'Stock' && !datos.IDProducto) {
      invalidos.IDProducto = 'Selecciona el producto cuando la semilla proviene de stock.';
    }
    if (ventaNueva) {
      const elegidos = new Set();
      datos.detalles = detalles.map(({ valores: valoresDetalle }, indice) => {
        const { datos: articulo, errores: erroresDetalle } = prepararDatos(camposDetalleVenta, valoresDetalle);
        const prefijo = 'detalles[' + indice + '].';
        for (const [campo, mensaje] of Object.entries(erroresDetalle)) invalidos[prefijo + campo] = mensaje;
        if (articulo.IDProducto) {
          if (elegidos.has(articulo.IDProducto)) invalidos[prefijo + 'IDProducto'] = 'Este producto ya está en la venta.';
          elegidos.add(articulo.IDProducto);
        }
        return articulo;
      });
    }
    return { datos, invalidos };
  }

  async function guardar() {
    if (enviando.current || !administrador) return;
    cambiarError('');
    const { datos, invalidos } = revisarFormulario();
    cambiarErrores(invalidos);
    if (Object.keys(invalidos).length) {
      cambiarError('Revisa los campos marcados antes de continuar.');
      return;
    }
    if (!Object.keys(datos).length) {
      cambiarError('Cambia al menos un campo para guardar.');
      return;
    }
    enviando.current = true;
    cambiarOcupado(true);
    try {
      const respuesta = await solicitarPrivado(rutaGuardar, {
        metodo: id ? (modulo.metodoEdicion ?? 'PUT') : 'POST',
        datos,
      });
      cambiarValores({});
      cambiarConfirmacion(['Registro guardado.', respuesta.aviso].filter(Boolean).join(' '));
    } catch (problema) {
      cambiarErrores(problema.campos ?? {});
      cambiarError(problema.message);
    } finally {
      enviando.current = false;
      cambiarOcupado(false);
    }
  }

  if (!administrador || !formularioPermitido || !campos.length) {
    return <Pagina><Aviso error texto="Tu cuenta no tiene permiso para editar este módulo." /></Pagina>;
  }
  if (!cargaActual) {
    return <Pagina><ActivityIndicator accessibilityLabel="Cargando formulario" color="#1C583E" /></Pagina>;
  }
  if (cargaActual.error) {
    return <Pagina><Aviso error texto={cargaActual.error} /><Boton secundario texto="Reintentar" onPress={() => reintentar((n) => n + 1)} /></Pagina>;
  }
  if (confirmacion) {
    return <Pagina><Aviso texto={confirmacion} /><Boton texto="Volver" onPress={() => navigation.goBack()} /></Pagina>;
  }

  return (
    <Pagina>
      <Text accessibilityRole="header" style={texto.titulo}>{modulo.titulo}</Text>
      <Text style={texto.normal}>Los campos con * son obligatorios.</Text>
      <Tarjeta>
        {camposVisibles.map((campo) => (
          <Entrada key={campo.clave} campo={campo} referencias={referencias} clave={clave}
            estadoActual={original.EstadoMaquila} ocupado={ocupado} error={errores[campo.clave]}
            valor={valores[campo.clave] ?? ''}
            onBlur={() => validarEntrada(campo, valores[campo.clave], campo.clave, true)}
            onChange={(valor) => {
              cambiarValores((actual) => ({ ...actual, [campo.clave]: valor }));
              validarEntrada(campo, valor, campo.clave);
            }} />
        ))}
      </Tarjeta>
      {ventaNueva && (
        <>
          {detalles.map((detalle, indice) => (
            <Tarjeta key={detalle.llave}>
              <Text style={texto.subtitulo}>{'Producto ' + (indice + 1)}</Text>
              {camposDetalleVenta.map((campo) => {
                const rutaCampo = 'detalles[' + indice + '].' + campo.clave;
                return <Entrada key={campo.clave} campo={campo} referencias={referencias} clave={clave}
                  ocupado={ocupado} error={errores[rutaCampo]} valor={detalle.valores[campo.clave] ?? ''}
                  onBlur={() => validarEntrada(campo, detalle.valores[campo.clave], rutaCampo, true)}
                  onChange={(valor) => {
                    cambiarDetalles((actual) => actual.map((elemento) => elemento.llave === detalle.llave
                      ? { ...elemento, valores: { ...elemento.valores, [campo.clave]: valor } } : elemento));
                    validarEntrada(campo, valor, rutaCampo);
                  }} />;
              })}
              {detalles.length > 1 && <Boton secundario texto="Quitar producto" deshabilitado={ocupado}
                onPress={() => {
                  cambiarDetalles((actual) => actual.filter((elemento) => elemento.llave !== detalle.llave));
                  cambiarErrores((actual) => Object.fromEntries(Object.entries(actual)
                    .filter(([campo]) => !campo.startsWith('detalles['))));
                }} />}
            </Tarjeta>
          ))}
          <Boton secundario texto="Agregar otro producto" deshabilitado={ocupado} onPress={() => {
            const llave = siguienteDetalle.current++;
            cambiarDetalles((actual) => [...actual, { llave, valores: {} }]);
          }} />
        </>
      )}
      <Aviso texto={error} error />
      <Boton texto={id ? 'Guardar cambios' : 'Registrar'} ocupado={ocupado} onPress={guardar} />
    </Pagina>
  );
}
