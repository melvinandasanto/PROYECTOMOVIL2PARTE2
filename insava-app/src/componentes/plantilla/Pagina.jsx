import React from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Pie from './Pie';
import { paleta } from '../Controles';

export default function Pagina({ children, lista }) {
  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.base}>
      {lista ? (
        <FlatList
          {...lista}
          contentContainerStyle={styles.contenido}
          keyboardShouldPersistTaps="handled"
          ListFooterComponent={Pie}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.contenido}>{children}</View>
          <Pie />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  base: { flex: 1, backgroundColor: paleta.fondo },
  scroll: { flexGrow: 1, justifyContent: 'space-between' },
  contenido: { width: '100%', maxWidth: 640, alignSelf: 'center', padding: 18, gap: 14 },
});
