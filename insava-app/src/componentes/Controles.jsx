import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';

export function Tarjeta({ children, onPress, etiqueta }) {
  if (!onPress) return <View style={styles.tarjeta}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={etiqueta} onPress={onPress}
      style={({ pressed }) => [styles.tarjeta, styles.fila, pressed && styles.presionado]}
    >
      <View style={styles.flex}>{children}</View>
      <ChevronRight size={19} color="#477660" />
    </Pressable>
  );
}

export function Boton({ texto, onPress, secundario, ocupado, deshabilitado }) {
  const bloqueado = Boolean(ocupado || deshabilitado);
  return (
    <Pressable
      accessibilityRole="button" accessibilityState={{ disabled: bloqueado, busy: Boolean(ocupado) }}
      accessibilityLabel={texto} disabled={bloqueado} onPress={onPress}
      style={({ pressed }) => [
        styles.boton, secundario && styles.secundario, (pressed || bloqueado) && styles.presionado,
      ]}
    >
      {ocupado ? <ActivityIndicator color={secundario ? '#205842' : '#fff'} /> : (
        <Text style={[styles.textoBoton, secundario && styles.textoSecundario]}>{texto}</Text>
      )}
    </Pressable>
  );
}

export function Campo({ etiqueta, ...props }) {
  return (
    <View style={styles.campo}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <TextInput
        autoCapitalize="none" placeholderTextColor="#52695D" {...props}
        accessibilityLabel={etiqueta} style={styles.entrada}
      />
    </View>
  );
}

export function Aviso({ texto, error }) {
  if (!texto) return null;
  return <Text accessibilityLiveRegion="polite" style={[styles.aviso, error && styles.error]}>{texto}</Text>;
}

export const texto = StyleSheet.create({
  titulo: { color: '#173C2E', fontSize: 22, fontWeight: '800' },
  subtitulo: { color: '#173C2E', fontSize: 16, fontWeight: '700' },
  normal: { color: '#405B4C', fontSize: 14, lineHeight: 21 },
});

const styles = StyleSheet.create({
  tarjeta: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#D7E4D9', borderRadius: 13, padding: 15, gap: 10 },
  fila: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1, gap: 4 },
  boton: {
    backgroundColor: '#1C583E', borderRadius: 10, minHeight: 48,
    alignItems: 'center', justifyContent: 'center', padding: 12,
  },
  secundario: { backgroundColor: '#E5EEE3' },
  textoBoton: { color: '#fff', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  textoSecundario: { color: '#23533C' },
  presionado: { opacity: 0.62 },
  campo: { gap: 5 },
  etiqueta: { fontWeight: '700', color: '#234637', fontSize: 14 },
  entrada: { backgroundColor: '#fff', borderColor: '#B4C9BA', borderWidth: 1, borderRadius: 9, padding: 11, color: '#152D21', minHeight: 46, fontSize: 16 },
  aviso: { backgroundColor: '#E3F0D9', color: '#23482B', padding: 12, borderRadius: 8, lineHeight: 20 },
  error: { backgroundColor: '#FCE8E4', color: '#842C23' },
});
