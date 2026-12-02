import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import Pagina from '../componentes/plantilla/Pagina';
import { Aviso, Boton, Campo, Tarjeta, texto } from '../componentes/Controles';
import Registro from '../componentes/Registro';
import { modulos, nombreRegistro, valorRegistro } from '../componentes/modulos';
import { useSesion } from '../componentes/Sesion';
import useConsulta from '../componentes/useConsulta';

export default function Registros({ navigation, route }) {
  const { administrador } = useSesion();
  const { clave, transaccionId } = route.params;
  const modulo = modulos[clave];
  const [busqueda, cambiarBusqueda] = useState('');
  const [inactivos, cambiarInactivos] = useState(false);
  const filtros = [];
  if (inactivos) filtros.push('incluirInactivos=true');
  if (transaccionId) filtros.push('transaccionId=' + encodeURIComponent(transaccionId));
  const ruta = modulo.ruta + (filtros.length ? '?' + filtros.join('&') : '');
  const { datos, error, cargando, recargar } = useConsulta(ruta);
  const respuestaInvalida = datos !== null && !Array.isArray(datos);
  const visibles = useMemo(() => {
    if (!Array.isArray(datos)) return [];
    const termino = busqueda.trim().toLowerCase();
    if (!termino) return datos;
    return datos.filter((registro) => [
      nombreRegistro(modulo, registro), registro[modulo.id],
      ...(modulo.resumen ?? []).map(([campo]) => valorRegistro(registro, campo)),
    ].some((valor) => String(valor ?? '').toLowerCase().includes(termino)));
  }, [datos, busqueda, modulo]);

  const abrir = (registro) => navigation.push('Detalle', { clave, id: registro[modulo.id] });
  const encabezado = (
    <View style={{ gap: 10 }}>
      {Boolean(transaccionId) && <Text style={texto.subtitulo}>{'Venta #' + transaccionId}</Text>}
      <Campo etiqueta="Buscar en el listado" value={busqueda} onChangeText={cambiarBusqueda} />
      {administrador && modulo.campos && !transaccionId && (
        <Boton texto="Nuevo registro" onPress={() => navigation.push('Formulario', { clave })} />
      )}
      {!modulo.sinInactivos && (
        <Boton secundario texto={inactivos ? 'Ver solo activos' : 'Incluir inactivos'} onPress={() => cambiarInactivos(!inactivos)} />
      )}
      <Aviso error texto={error || (respuestaInvalida ? 'La API no devolvió un listado válido.' : '')} />
      {(error || respuestaInvalida) && <Boton secundario texto="Reintentar" onPress={recargar} />}
    </View>
  );

  return (
    <Pagina lista={{
      data: visibles,
      ListHeaderComponent: encabezado,
      ListEmptyComponent: cargando ? <ActivityIndicator color="#1C583E" /> : (
        !error && !respuestaInvalida ? <Text style={texto.normal}>{busqueda.trim() ? 'No hay coincidencias.' : 'No hay registros.'}</Text> : null
      ),
      keyExtractor: (registro) => String(registro[modulo.id]),
      renderItem: ({ item }) => (
        <Tarjeta etiqueta={nombreRegistro(modulo, item)} onPress={() => abrir(item)}>
          <Text style={texto.subtitulo}>{nombreRegistro(modulo, item)}</Text>
          {item.Activo === false && <Text style={texto.normal}>Inactivo</Text>}
          <Registro registro={item} campos={modulo.resumen ?? []} />
        </Tarjeta>
      ),
      refreshing: cargando,
      onRefresh: recargar,
    }} />
  );
}
