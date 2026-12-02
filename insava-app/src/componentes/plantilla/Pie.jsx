import React from 'react';
import { StyleSheet, Text } from 'react-native';

export default function Pie() {
  return <Text style={styles.pie}>INSAVA · Gestión de semillas y operaciones</Text>;
}

const styles = StyleSheet.create({
  pie: { color: '#466154', textAlign: 'center', padding: 20, fontSize: 12 },
});
