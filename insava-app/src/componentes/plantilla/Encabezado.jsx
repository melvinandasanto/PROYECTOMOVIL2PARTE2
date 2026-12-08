import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Sprout } from 'lucide-react-native';
import { paleta } from '../Controles';

export default function Encabezado({ titulo, volver }) {
  return (
    <LinearGradient colors={[paleta.bosque, paleta.verde]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
      <SafeAreaView edges={['top', 'left', 'right']}>
        <View style={styles.contenido}>
          {volver ? (
            <Pressable onPress={volver} accessibilityRole="button" accessibilityLabel="Volver" style={styles.icono}>
              <ArrowLeft size={23} color="#fff" />
            </Pressable>
          ) : (
            <View style={styles.icono}><Sprout size={24} color="#D7F399" /></View>
          )}
          <View style={styles.textos}>
            <Text style={styles.marca}>INSAVA</Text>
            <Text accessibilityRole="header" style={styles.titulo}>{titulo}</Text>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  contenido: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 18, paddingVertical: 12 },
  icono: {
    width: 46, height: 46, borderRadius: 10, backgroundColor: '#ffffff18',
    alignItems: 'center', justifyContent: 'center',
  },
  textos: { flex: 1 },
  marca: { color: '#D7F399', fontSize: 11, letterSpacing: 2, fontWeight: '800' },
  titulo: { color: '#fff', fontWeight: '700', fontSize: 20 },
});
