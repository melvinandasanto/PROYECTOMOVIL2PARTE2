import React from 'react';
import { ActivityIndicator, Text } from 'react-native';
import Pagina from '../componentes/plantilla/Pagina';
import { Aviso, Boton, Tarjeta, texto } from '../componentes/Controles';
import Registro from '../componentes/Registro';
import { modulos, nombreRegistro } from '../componentes/modulos';
import { useSesion } from '../componentes/Sesion';
import useConsulta from '../componentes/useConsulta';

export default function Detalle({ navigation, route }) {
  const { administrador } = useSesion();
  const { clave, id } = route.params;
  const modulo = modulos[clave];
  const { datos, error, cargando, recargar } = useConsulta(modulo.ruta + '/' + encodeURIComponent(id));
  const registro = datos && !Array.isArray(datos) && String(datos[modulo.id]) === String(id) ? datos : null;
  const problema = error || (datos && !registro ? 'La API devolvió un registro inesperado.' : '');
  const editable = administrador && modulo.campos && registro?.Activo !== false &&
    (!modulo.soloManual || !registro?.IDTransaccion);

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
          {editable && <Boton texto="Editar registro" onPress={() => navigation.push('Formulario', { clave, id })} />}
        </>
      )}
    </Pagina>
  );
}
