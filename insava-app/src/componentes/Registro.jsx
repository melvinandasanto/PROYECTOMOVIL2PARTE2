import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { valorRegistro } from './modulos';
import { texto } from './Controles';

export default function Registro({ registro, campos }) {
  return campos.map(([clave, etiqueta]) => {
    const valor = valorRegistro(registro, clave);
    if (valor === null) return null;
    return (
      <View style={styles.fila} key={clave}>
        <Text style={[texto.normal, styles.etiqueta]}>{etiqueta}</Text>
        <Text style={[texto.normal, styles.valor]}>{valor}</Text>
      </View>
    );
  });
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  etiqueta: { fontWeight: '700' },
  valor: { flexShrink: 1 },
});
