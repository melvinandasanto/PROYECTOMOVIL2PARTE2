import React, { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { Campo, Etiqueta, MensajeCampo, paleta, texto } from './Controles';

export default function Selector({ etiqueta, opciones, valor, onChange, opcional, bloqueado, obligatorio, error }) {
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
      <Etiqueta etiqueta={etiqueta} obligatorio={obligatorio} />
      <Pressable disabled={bloqueado} onPress={() => cambiarAbierto(true)} style={[styles.seleccion, error && styles.error]}
        accessibilityRole="button" accessibilityState={{ expanded: abierto, disabled: Boolean(bloqueado) }}
        accessibilityLabel={etiqueta + (obligatorio ? ', obligatorio' : '') + ' · ' + (seleccion?.etiqueta || 'Seleccionar')}
        accessibilityHint={error}>
        <Text style={[texto.normal, styles.valor]}>{seleccion?.etiqueta || (valor ? 'Registro #' + valor : 'Seleccionar')}</Text>
        <ChevronDown size={19} color={paleta.verde} />
      </Pressable>
      <MensajeCampo error={error} />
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
  seleccion: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: paleta.superficie,
    borderColor: '#ABBDB0', borderWidth: 1, borderRadius: 12, minHeight: 50, padding: 12 },
  valor: { flex: 1 },
  error: { borderColor: paleta.error, backgroundColor: paleta.fondoError },
  fondo: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.45)', padding: 18 },
  panel: { width: '100%', maxWidth: 600, maxHeight: '85%', backgroundColor: '#F2F6F0', borderRadius: 16, padding: 18, gap: 12 },
  opcion: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12, borderBottomWidth: 1, borderColor: '#D7E4D9' },
  opcionSeleccionada: { backgroundColor: '#E3F0D9' },
  vacio: { color: '#405B4C', fontSize: 14, paddingVertical: 18, textAlign: 'center' },
  cerrar: { minHeight: 46, justifyContent: 'center', alignItems: 'center', backgroundColor: '#E5EEE3', borderRadius: 9 },
  textoCerrar: { color: '#23533C', fontWeight: '700' },
});
