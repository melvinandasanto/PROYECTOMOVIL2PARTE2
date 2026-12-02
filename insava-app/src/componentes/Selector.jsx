import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Campo, texto } from './Controles';

export default function Selector({ etiqueta, opciones, valor, onChange, opcional, bloqueado }) {
  const [abierto, cambiarAbierto] = useState(false);
  const [buscar, cambiarBuscar] = useState('');
  const seleccion = opciones.find((opcion) => String(opcion.valor) === String(valor));
  const visibles = opciones.filter((opcion) => opcion.etiqueta.toLowerCase().includes(buscar.trim().toLowerCase()));

  function elegir(opcion) {
    onChange(opcion);
    cambiarAbierto(false);
    cambiarBuscar('');
  }

  return (
    <View style={styles.caja}>
      <Text style={texto.subtitulo}>{etiqueta}</Text>
      <Pressable disabled={bloqueado} onPress={() => cambiarAbierto(!abierto)} style={styles.opcion}
        accessibilityRole="button" accessibilityState={{ expanded: abierto, disabled: Boolean(bloqueado) }}
        accessibilityLabel={etiqueta + ' · ' + (seleccion?.etiqueta || 'Seleccionar')}>
        <Text style={texto.normal}>{seleccion?.etiqueta || (valor ? 'Registro #' + valor : 'Seleccionar')}</Text>
      </Pressable>
      {abierto && !bloqueado && (
        <>
          {opciones.length > 8 && <Campo etiqueta={'Buscar ' + etiqueta.toLowerCase()} value={buscar} onChangeText={cambiarBuscar} />}
          {opcional && <Pressable style={styles.opcion} accessibilityRole="button" onPress={() => elegir('')}>
            <Text style={texto.normal}>Sin selección</Text>
          </Pressable>}
          {visibles.slice(0, 8).map((opcion) => (
            <Pressable key={opcion.valor} style={styles.opcion} accessibilityRole="button"
              accessibilityState={{ selected: opcion === seleccion }} onPress={() => elegir(String(opcion.valor))}>
              <Text style={texto.normal}>{opcion.etiqueta}</Text>
            </Pressable>
          ))}
          {!visibles.length && <Text style={texto.normal}>No hay opciones disponibles.</Text>}
          {visibles.length > 8 && <Text style={texto.normal}>Usa el buscador para ver otras opciones.</Text>}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { gap: 5 },
  opcion: { backgroundColor: '#F2F6F0', borderColor: '#B4C9BA', borderWidth: 1, borderRadius: 8, minHeight: 44, justifyContent: 'center', padding: 9 },
});
