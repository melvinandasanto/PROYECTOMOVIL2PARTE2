import React, { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Campo, texto } from './Controles';

export default function Selector({ etiqueta, opciones, valor, onChange, opcional, bloqueado }) {
  const [abierto, cambiarAbierto] = useState(false);
  const [buscar, cambiarBuscar] = useState('');
  const seleccion = opciones.find((opcion) => String(opcion.valor) === String(valor));
  const visibles = opciones.filter((opcion) => opcion.etiqueta.toLowerCase().includes(buscar.trim().toLowerCase()));

  function cerrar() {
    cambiarAbierto(false);
    cambiarBuscar('');
  }

  function elegir(opcion) {
    onChange(opcion);
    cerrar();
  }

  return (
    <View style={styles.caja}>
      <Text style={texto.subtitulo}>{etiqueta}</Text>
      <Pressable disabled={bloqueado} onPress={() => cambiarAbierto(true)} style={styles.seleccion}
        accessibilityRole="button" accessibilityState={{ expanded: abierto, disabled: Boolean(bloqueado) }}
        accessibilityLabel={etiqueta + ' · ' + (seleccion?.etiqueta || 'Seleccionar')}>
        <Text style={texto.normal}>{seleccion?.etiqueta || (valor ? 'Registro #' + valor : 'Seleccionar')}</Text>
      </Pressable>
      <Modal visible={abierto && !bloqueado} transparent animationType="slide" onRequestClose={cerrar}>
        <View style={styles.fondo}>
          <Pressable accessibilityRole="button" accessibilityLabel="Cerrar selector"
            style={StyleSheet.absoluteFill} onPress={cerrar} />
          <View style={styles.panel}>
            <Text style={texto.titulo}>{etiqueta}</Text>
            {opciones.length > 8 && (
              <Campo etiqueta={'Buscar ' + etiqueta.toLowerCase()} value={buscar} onChangeText={cambiarBuscar}
                autoCorrect={false} returnKeyType="search" />
            )}
            {opcional && (
              <Pressable style={styles.opcion} accessibilityRole="button" onPress={() => elegir('')}>
                <Text style={texto.normal}>Sin selección</Text>
              </Pressable>
            )}
            <FlatList
              data={visibles}
              keyExtractor={(opcion) => String(opcion.valor)}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={<Text style={styles.vacio}>No hay opciones disponibles.</Text>}
              renderItem={({ item }) => (
                <Pressable style={[styles.opcion, item === seleccion && styles.opcionSeleccionada]}
                  accessibilityRole="button" accessibilityState={{ selected: item === seleccion }}
                  onPress={() => elegir(String(item.valor))}>
                  <Text style={texto.normal}>{item.etiqueta}</Text>
                </Pressable>
              )}
            />
            <Pressable style={styles.cerrar} accessibilityRole="button" onPress={cerrar}>
              <Text style={[texto.normal, styles.textoCerrar]}>Cerrar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { gap: 5 },
  seleccion: { backgroundColor: '#F2F6F0', borderColor: '#B4C9BA', borderWidth: 1, borderRadius: 8, minHeight: 46, justifyContent: 'center', padding: 11 },
  fondo: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.45)', padding: 18 },
  panel: { width: '100%', maxWidth: 600, maxHeight: '85%', backgroundColor: '#F2F6F0', borderRadius: 16, padding: 18, gap: 12 },
  opcion: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12, borderBottomWidth: 1, borderColor: '#D7E4D9' },
  opcionSeleccionada: { backgroundColor: '#E3F0D9' },
  vacio: { color: '#405B4C', fontSize: 14, paddingVertical: 18, textAlign: 'center' },
  cerrar: { minHeight: 46, justifyContent: 'center', alignItems: 'center', backgroundColor: '#E5EEE3', borderRadius: 9 },
  textoCerrar: { color: '#23533C', fontWeight: '700' },
});
