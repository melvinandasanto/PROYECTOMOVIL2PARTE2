import React, { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Text } from 'react-native';
import Pagina from '../componentes/plantilla/Pagina';
import { Aviso, Boton, Tarjeta, texto } from '../componentes/Controles';
import Registro from '../componentes/Registro';
import { modulos, nombreRegistro } from '../componentes/modulos';
import { useSesion } from '../componentes/Sesion';
import useConsulta from '../componentes/useConsulta';

export default function Detalle({ navigation, route }) {
  const { administrador, solicitarPrivado } = useSesion();
  const { clave, id } = route.params;
  const modulo = modulos[clave];
  const { datos, error, cargando, recargar } = useConsulta(modulo.ruta + '/' + encodeURIComponent(id));
  const [errorOperacion, cambiarErrorOperacion] = useState('');
  const [cancelando, cambiarCancelando] = useState(false);
  const cancelacionEnCurso = useRef(false);
  const [eliminandoArchivo, cambiarEliminandoArchivo] = useState(false);
  const eliminacionArchivoEnCurso = useRef(false);
  const registro = datos && !Array.isArray(datos) && String(datos[modulo.id]) === String(id) ? datos : null;
  const problema = error || (datos && !registro ? 'La API devolvió un registro inesperado.' : '');
  const camposEdicion = modulo.camposEdicion ?? modulo.campos;
  const editable = administrador && camposEdicion?.length > 0 && registro?.Activo !== false &&
    (clave !== 'maquilas' || !['Entregada', 'Cancelada'].includes(registro?.EstadoMaquila)) &&
    (!modulo.soloManual || !registro?.IDTransaccion);

  async function cancelarVenta() {
    if (cancelacionEnCurso.current) return;
    cancelacionEnCurso.current = true;
    cambiarCancelando(true);
    cambiarErrorOperacion('');
    try {
      const respuesta = await solicitarPrivado(modulo.ruta + '/' + encodeURIComponent(id), { metodo: 'DELETE' });
      Alert.alert('Venta cancelada', respuesta.mensaje || 'La operación fue cancelada.');
      navigation.goBack();
    } catch (problemaOperacion) {
      cambiarErrorOperacion(problemaOperacion.message);
    } finally {
      cancelacionEnCurso.current = false;
      cambiarCancelando(false);
    }
  }

  function confirmarCancelacion() {
    Alert.alert(
      'Cancelar venta',
      'La venta quedará registrada como cancelada y el inventario se restaurará. Esta acción no se puede deshacer.',
      [
        { text: 'Volver', style: 'cancel' },
        { text: 'Cancelar venta', style: 'destructive', onPress: cancelarVenta },
      ]
    );
  }

  async function eliminarArchivo() {
    if (eliminacionArchivoEnCurso.current) return;
    eliminacionArchivoEnCurso.current = true;
    cambiarEliminandoArchivo(true);
    cambiarErrorOperacion('');
    try {
      const respuesta = await solicitarPrivado(modulo.ruta + '/' + encodeURIComponent(id), { metodo: 'DELETE' });
      Alert.alert('Archivo eliminado', respuesta.mensaje || 'El archivo se eliminó correctamente.');
      navigation.goBack();
    } catch (problemaOperacion) {
      cambiarErrorOperacion(problemaOperacion.message);
    } finally {
      eliminacionArchivoEnCurso.current = false;
      cambiarEliminandoArchivo(false);
    }
  }

  function confirmarEliminacionArchivo() {
    Alert.alert(
      'Eliminar archivo',
      'El archivo dejará de aparecer en el listado. Esta acción no se puede deshacer.',
      [
        { text: 'Volver', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: eliminarArchivo },
      ]
    );
  }

  return (
    <Pagina>
      {cargando && <ActivityIndicator accessibilityLabel="Cargando registro" color="#1C583E" />}
      <Aviso texto={problema} error />
      {Boolean(problema) && <Boton secundario texto="Reintentar" onPress={recargar} />}
      {registro && (
        <>
          <Tarjeta>
            <Text style={texto.titulo}>{nombreRegistro(modulo, registro)}</Text>
            <Text style={texto.normal}>{'Registro #' + id}</Text>
            <Registro registro={registro} campos={[...(modulo.resumen ?? []), ...(modulo.detalle ?? [])]} />
          </Tarjeta>
          {clave === 'ventas' && (
            <Boton secundario texto="Ver productos de la venta" onPress={() => navigation.push('Registros', {
              clave: 'detalles', transaccionId: id, titulo: 'Productos de la venta',
            })} />
          )}
          {clave === 'ventas' && administrador && registro.Activo !== false && registro.Estado !== 'Cancelada' && (
            <Boton secundario peligro texto="Cancelar venta" ocupado={cancelando} onPress={confirmarCancelacion} />
          )}
          {clave === 'archivos' && administrador && registro.Activo !== false && (
            <Boton secundario peligro texto="Eliminar archivo" ocupado={eliminandoArchivo} onPress={confirmarEliminacionArchivo} />
          )}
          {editable && <Boton texto="Editar registro" onPress={() => navigation.push('Formulario', { clave, id })} />}
        </>
      )}
      <Aviso texto={errorOperacion} error />
    </Pagina>
  );
}
