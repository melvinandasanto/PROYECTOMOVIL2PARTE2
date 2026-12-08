import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeftRight, ArrowUpRight, Boxes, ClipboardList, CreditCard, Files, Leaf, Package,
  Receipt, ShieldCheck, ShoppingCart, Sprout, Truck, UserCog, UserRound, Users,
} from 'lucide-react-native';
import Pagina from '../componentes/plantilla/Pagina';
import { paleta, texto } from '../componentes/Controles';
import { grupos, modulos } from '../componentes/modulos';
import { useSesion } from '../componentes/Sesion';

const iconos = {
  ventas: ShoppingCart, movimientos: Boxes, maquilas: Sprout, gastos: Receipt,
  productos: Package, clientes: Users, proveedores: Truck, archivos: Files, roles: ShieldCheck,
  pagos: CreditCard, tiposMovimiento: ArrowLeftRight, origenes: Leaf, usuarios: UserCog,
  auditoria: ClipboardList,
};

export default function Inicio({ navigation }) {
  const { usuario, administrador } = useSesion();
  const { width, fontScale } = useWindowDimensions();
  const unaColumna = width < 340 || fontScale > 1.3;

  return (
    <Pagina>
      <LinearGradient colors={[paleta.bosque, '#28634A']} style={styles.perfil}>
        <View style={styles.identidad}>
          <Text style={styles.nombre}>{usuario.nombre || usuario.usuario || 'Mi cuenta'}</Text>
          {Boolean(usuario.rol) && <Text style={styles.rol}>{usuario.rol}</Text>}
        </View>
        <Pressable onPress={() => navigation.navigate('Perfil')} accessibilityRole="button"
          accessibilityLabel="Mi cuenta" style={({ pressed }) => [styles.cuenta, pressed && styles.presionado]}>
          <UserRound size={21} color={paleta.bosque} />
          <Text style={styles.cuentaTexto}>Mi cuenta</Text>
        </Pressable>
      </LinearGradient>
      {grupos.map(({ titulo, claves }) => {
        const visibles = claves.filter((clave) => administrador || !modulos[clave].soloAdministrador);
        if (!visibles.length) return null;
        return (
          <View style={styles.seccion} key={titulo}>
            <Text accessibilityRole="header" style={texto.subtitulo}>{titulo}</Text>
            <View style={styles.cuadricula}>
              {visibles.map((clave) => {
                const Icono = iconos[clave] ?? Package;
                const nombre = modulos[clave].titulo;
                return (
                  <Pressable key={clave} accessibilityRole="button" accessibilityLabel={nombre}
                    onPress={() => navigation.push('Registros', { clave, titulo: nombre })}
                    style={({ pressed }) => [styles.modulo, unaColumna && styles.ancho, pressed && styles.presionado]}>
                    <View style={styles.moduloFila}>
                      <View style={styles.icono}><Icono size={21} color={paleta.verde} /></View>
                      <ArrowUpRight size={16} color={paleta.secundario} />
                    </View>
                    <Text style={styles.moduloNombre}>{nombre}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      })}
    </Pagina>
  );
}

const styles = StyleSheet.create({
  perfil: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16, borderRadius: 20, padding: 18 },
  identidad: { flexGrow: 1, flexShrink: 1, gap: 4 },
  nombre: { color: '#FFFFFF', fontSize: 22, letterSpacing: -0.4, fontWeight: '800' },
  rol: { color: '#DFEADC', fontSize: 14 },
  cuenta: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: 11, padding: 10, backgroundColor: paleta.hoja },
  cuentaTexto: { color: paleta.bosque, fontWeight: '700' },
  seccion: { gap: 10, marginTop: 6 },
  cuadricula: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  modulo: { flexBasis: '47%', flexGrow: 1, minHeight: 101, gap: 9, borderRadius: 16, borderWidth: 1,
    borderColor: paleta.borde, backgroundColor: paleta.superficie, padding: 12 },
  ancho: { flexBasis: '100%' },
  moduloFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  icono: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#E8F1E1', alignItems: 'center', justifyContent: 'center' },
  moduloNombre: { color: paleta.texto, fontWeight: '700', lineHeight: 19 },
  presionado: { opacity: 0.65 },
});
