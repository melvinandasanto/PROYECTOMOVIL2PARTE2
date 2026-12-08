import React, { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Platform, StyleSheet, Text, View } from 'react-native';
import { Search, Inbox } from 'lucide-react-native';
import { File, Paths } from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';
import Pagina from '../componentes/plantilla/Pagina';
import { Aviso, Boton, Campo, Tarjeta, paleta, texto } from '../componentes/Controles';
import Registro from '../componentes/Registro';
import { modulos, nombreRegistro, valorRegistro } from '../componentes/modulos';
import { useSesion } from '../componentes/Sesion';
import useConsulta from '../componentes/useConsulta';

const formatosArchivo = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif',
  pdf: 'application/pdf', doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  txt: 'text/plain', csv: 'text/csv',
};
const tiposArchivo = [...new Set(Object.values(formatosArchivo))];
const limiteArchivo = 10 * 1024 * 1024;

export default function Registros({ navigation, route }) {
  const { administrador, solicitarPrivado, descargarPrivado } = useSesion();
  const { clave, transaccionId } = route.params;
  const modulo = modulos[clave];
  const [busqueda, cambiarBusqueda] = useState('');
  const [inactivos, cambiarInactivos] = useState(false);
  const [subiendoArchivo, cambiarSubiendoArchivo] = useState(false);
  const [errorArchivo, cambiarErrorArchivo] = useState('');
  const [archivoAbriendo, cambiarArchivoAbriendo] = useState(null);
  const subidaEnCurso = useRef(false);
  const aperturaEnCurso = useRef(false);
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

  async function abrirArchivo(registro) {
    if (aperturaEnCurso.current) return;
    const extension = Object.keys(formatosArchivo).find((claveArchivo) => formatosArchivo[claveArchivo] === registro.TipoArchivo);
    if (!extension) {
      Alert.alert('Formato no compatible', 'La API indicó un formato de archivo que la app no puede abrir.');
      return;
    }

    aperturaEnCurso.current = true;
    cambiarArchivoAbriendo(registro.IDArchivo);
    try {
      const bytes = await descargarPrivado(
        '/archivos/' + encodeURIComponent(registro.IDArchivo) + '/descargar'
      );
      if (!bytes.length) throw new Error('El archivo descargado está vacío.');

      const archivoLocal = new File(
        Paths.cache,
        'insava-' + registro.IDArchivo + '-' + Date.now() + '.' + extension
      );
      archivoLocal.create();
      await archivoLocal.write(bytes);

      if (!(await archivoLocal.canPreview({ mimeType: registro.TipoArchivo }))) {
        throw new Error('No hay una aplicación compatible instalada para abrir este formato.');
      }
      await archivoLocal.preview({
        title: registro.NombreOriginal || 'Archivo INSAVA',
        mimeType: registro.TipoArchivo,
      });
    } catch (problema) {
      Alert.alert('No se pudo abrir el archivo', problema.message || 'Ocurrió un error al preparar el archivo.');
    } finally {
      aperturaEnCurso.current = false;
      cambiarArchivoAbriendo(null);
    }
  }

  async function agregarArchivo() {
    if (subidaEnCurso.current) return;
    subidaEnCurso.current = true;
    cambiarSubiendoArchivo(true);
    cambiarErrorArchivo('');

    try {
      const adjuntoMovil = Platform.OS !== 'web';
      const resultado = adjuntoMovil
        ? await File.pickFileAsync({ mimeTypes: tiposArchivo, multipleFiles: false })
        : await DocumentPicker.getDocumentAsync({ type: tiposArchivo });
      if (resultado.canceled) return;
      const archivo = adjuntoMovil ? resultado.result : resultado.assets?.[0];
      if (!archivo) throw new Error('No se obtuvo el archivo. Selecciona una copia local en Descargas.');
      let tipoArchivo;
      let tamano;
      if (adjuntoMovil) {
        try {
          const extension = archivo.name?.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1];
          tipoArchivo = Object.hasOwn(formatosArchivo, extension) ? formatosArchivo[extension] : undefined;
          tamano = archivo.size;
        } catch {
          tamano = undefined;
        }
      } else {
        const extension = archivo.name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1];
        if (!Object.hasOwn(formatosArchivo, extension)) throw new Error('Elige un archivo de los formatos indicados.');
        if (!archivo.file) throw new Error('El navegador no pudo leer el archivo seleccionado.');
        if (archivo.size === 0) throw new Error('El archivo está vacío. Selecciona otro.');
        tamano = archivo.size;
      }
      if (tamano > limiteArchivo) throw new Error('El archivo supera el límite de 10 MB.');
      const datos = adjuntoMovil ? archivo : new FormData();
      if (!adjuntoMovil) {
        datos.append('archivo', archivo.file, archivo.name);
      }

      const respuesta = await solicitarPrivado('/archivos', { metodo: 'POST', datos, adjuntoMovil, tipoArchivo });
      if (!respuesta.archivo?.IDArchivo) {
        throw new Error('La API no confirmó el archivo. Actualiza el listado antes de volver a intentarlo.');
      }
      recargar();
      Alert.alert('Archivo agregado', 'El archivo se subió correctamente.');
    } catch (problema) {
      cambiarErrorArchivo(problema.message || 'No se pudo agregar el archivo.');
    } finally {
      subidaEnCurso.current = false;
      cambiarSubiendoArchivo(false);
    }
  }

  const encabezado = (
    <View style={styles.encabezado}>
      {Boolean(transaccionId) && <Text style={texto.subtitulo}>{'Venta #' + transaccionId}</Text>}
      <Tarjeta>
        <View style={styles.busqueda}><Search size={18} color={paleta.verde} /><Text style={texto.subtitulo}>Buscar</Text></View>
        <Campo etiqueta="Nombre, número o datos del registro" value={busqueda} onChangeText={cambiarBusqueda}
          placeholder="Escribe para filtrar" autoCorrect={false} />
      </Tarjeta>
      {clave === 'archivos' && Platform.OS !== 'web' && (
        <Text style={texto.normal}>Toca un archivo para abrirlo con el visor compatible del teléfono. En Android podrás elegir si hay varias aplicaciones disponibles.</Text>
      )}
      {administrador && clave === 'archivos' && (
        <>
          <Boton texto="Agregar archivo" ocupado={subiendoArchivo} onPress={agregarArchivo} />
          <Text style={texto.normal}>JPG, JPEG, PNG, WebP, GIF, PDF, DOC, DOCX, XLSX, PPTX, TXT y CSV. Hasta 10 MB.</Text>
          <Aviso error texto={errorArchivo} />
        </>
      )}
      {administrador && modulo.campos && !transaccionId && (
        <Boton texto="Nuevo registro" onPress={() => navigation.push('Formulario', { clave })} />
      )}
      {!modulo.sinInactivos && (
        <Boton secundario texto={inactivos ? 'Ver solo activos' : 'Incluir inactivos'} onPress={() => cambiarInactivos(!inactivos)} />
      )}
      {Array.isArray(datos) && <Text accessibilityLiveRegion="polite" style={texto.normal}>
        {visibles.length === 1 ? '1 registro' : visibles.length + ' registros'}
      </Text>}
      <Aviso error texto={error || (respuestaInvalida ? 'La API no devolvió un listado válido.' : '')} />
      {(error || respuestaInvalida) && <Boton secundario texto="Reintentar" onPress={recargar} />}
    </View>
  );

  return (
    <Pagina lista={{
      data: visibles,
      ListHeaderComponent: encabezado,
      ListEmptyComponent: cargando ? <ActivityIndicator color="#1C583E" /> : (
        !error && !respuestaInvalida ? (
          <View style={styles.vacio}>
            <Inbox size={26} color={paleta.verde} />
            <Text style={texto.subtitulo}>{busqueda.trim() ? 'No hay coincidencias' : 'Todavía no hay registros'}</Text>
            {Boolean(busqueda.trim()) && <Boton secundario texto="Limpiar búsqueda" onPress={() => cambiarBusqueda('')} />}
          </View>
        ) : null
      ),
      keyExtractor: (registro) => String(registro[modulo.id]),
      renderItem: ({ item }) => clave === 'archivos' && Platform.OS !== 'web' ? (
        <View style={{ gap: 8 }}>
          <Tarjeta etiqueta={'Abrir ' + nombreRegistro(modulo, item)} onPress={() => abrirArchivo(item)}>
            <Text style={texto.subtitulo}>{nombreRegistro(modulo, item)}</Text>
            {String(archivoAbriendo) === String(item.IDArchivo) && <Text style={texto.normal}>Preparando archivo…</Text>}
            {item.Activo === false && <Text style={texto.normal}>Inactivo</Text>}
            <Registro registro={item} campos={modulo.resumen ?? []} />
          </Tarjeta>
          <Boton secundario texto="Ver detalles del archivo" onPress={() => abrir(item)} />
        </View>
      ) : (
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

const styles = StyleSheet.create({
  encabezado: { gap: 10 },
  busqueda: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  vacio: { alignItems: 'center', gap: 10, paddingVertical: 22, paddingHorizontal: 12 },
});
