import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { CheckCircle2, ChevronRight, CircleAlert } from 'lucide-react-native';

export const paleta = {
  fondo: '#F4F6F0', superficie: '#FFFFFF', texto: '#172F25', secundario: '#536459',
  verde: '#22583E', bosque: '#122E23', hoja: '#DEEDCB', borde: '#D8E2D9',
  entrada: '#FFFFFF', error: '#9C342B', fondoError: '#FFF0EC',
};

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

export function Boton({ texto, onPress, secundario, ocupado, deshabilitado, peligro }) {
  const bloqueado = Boolean(ocupado || deshabilitado);
  return (
    <Pressable
      accessibilityRole="button" accessibilityState={{ disabled: bloqueado, busy: Boolean(ocupado) }}
      accessibilityLabel={texto} disabled={bloqueado} onPress={onPress}
      style={({ pressed }) => [
        styles.boton, secundario && styles.secundario, peligro && styles.botonPeligro,
        (pressed || bloqueado) && styles.presionado,
      ]}
    >
      {ocupado ? <ActivityIndicator color={secundario ? '#205842' : '#fff'} /> : (
        <Text style={[styles.textoBoton, secundario && styles.textoSecundario, peligro && styles.textoPeligro]}>{texto}</Text>
      )}
    </Pressable>
  );
}

export function Etiqueta({ etiqueta, obligatorio }) {
  return <Text style={styles.etiqueta}>{etiqueta}{obligatorio && <Text style={styles.asterisco}>{' *'}</Text>}</Text>;
}

export function MensajeCampo({ error, ayuda }) {
  if (!error && !ayuda) return null;
  return <Text accessibilityLiveRegion={error ? 'polite' : 'none'} style={[styles.ayuda, error && styles.textoPeligro]}>
    {error || ayuda}
  </Text>;
}

export function Campo({ etiqueta, obligatorio, error, ayuda, accion = null, ...props }) {
  return (
    <View style={styles.campo}>
      <Etiqueta etiqueta={etiqueta} obligatorio={obligatorio} />
      <View style={accion && styles.entradaFila}>
        <TextInput
          autoCapitalize="none" placeholderTextColor={paleta.secundario} {...props}
          accessibilityLabel={etiqueta + (obligatorio ? ', obligatorio' : '')}
          accessibilityHint={error || ayuda} style={[styles.entrada, accion && styles.entradaFlexible, error && styles.entradaError]}
        />
        {accion}
      </View>
      <MensajeCampo error={error} ayuda={ayuda} />
    </View>
  );
}

export function Aviso({ texto, error }) {
  if (!texto) return null;
  const Icono = error ? CircleAlert : CheckCircle2;
  return (
    <View style={[styles.aviso, error && styles.error]}>
      <Icono size={19} color={error ? paleta.error : paleta.verde} />
      <Text accessibilityLiveRegion="polite" style={[styles.mensaje, error && styles.textoPeligro]}>{texto}</Text>
    </View>
  );
}

export const texto = StyleSheet.create({
  titulo: { color: paleta.texto, fontSize: 25, fontWeight: '800', letterSpacing: -0.5 },
  subtitulo: { color: paleta.texto, fontSize: 16, fontWeight: '700' },
  normal: { color: paleta.secundario, fontSize: 14, lineHeight: 21 },
});

const styles = StyleSheet.create({
  tarjeta: { backgroundColor: paleta.superficie, borderWidth: 1, borderColor: paleta.borde, borderRadius: 18, padding: 16, gap: 14 },
  fila: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1, gap: 4 },
  boton: {
    backgroundColor: paleta.verde, borderRadius: 12, minHeight: 50,
    alignItems: 'center', justifyContent: 'center', padding: 12,
  },
  secundario: { backgroundColor: '#E5EEE3' },
  botonPeligro: { backgroundColor: paleta.fondoError },
  textoBoton: { color: '#fff', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  textoSecundario: { color: '#23533C' },
  presionado: { opacity: 0.62 },
  campo: { gap: 5 },
  etiqueta: { fontWeight: '700', color: paleta.texto, fontSize: 14 },
  asterisco: { color: paleta.error },
  entrada: { backgroundColor: paleta.entrada, borderColor: '#ABBDB0', borderWidth: 1, borderRadius: 12, padding: 12, color: paleta.texto, minHeight: 50, fontSize: 16 },
  entradaFila: { flexDirection: 'row', alignItems: 'stretch', gap: 6 },
  entradaFlexible: { flex: 1 },
  entradaError: { borderColor: paleta.error, backgroundColor: paleta.fondoError },
  ayuda: { color: paleta.secundario, fontSize: 13, lineHeight: 18 },
  aviso: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: paleta.hoja, padding: 12, borderRadius: 12 },
  mensaje: { color: paleta.texto, lineHeight: 20, flex: 1 },
  error: { backgroundColor: paleta.fondoError },
  textoPeligro: { color: paleta.error },
});
