import React from 'react';
import { Text } from 'react-native';
import Pagina from '../componentes/plantilla/Pagina';
import { Tarjeta, texto } from '../componentes/Controles';
import { grupos, modulos } from '../componentes/modulos';
import { useSesion } from '../componentes/Sesion';

export default function Inicio({ navigation }) {
  const { usuario, administrador } = useSesion();

  return (
    <Pagina>
      <Tarjeta onPress={() => navigation.navigate('Perfil')} etiqueta="Mi cuenta">
        <Text style={texto.titulo}>{usuario.nombre || usuario.usuario || 'Mi cuenta'}</Text>
        <Text style={texto.normal}>{usuario.rol ? usuario.rol + ' · ' : ''}Mi cuenta</Text>
      </Tarjeta>
      {grupos.map(({ titulo, claves }) => {
        const visibles = claves.filter((clave) => administrador || !modulos[clave].soloAdministrador);
        if (!visibles.length) return null;
        return (
          <React.Fragment key={titulo}>
            <Text accessibilityRole="header" style={texto.subtitulo}>{titulo}</Text>
            {visibles.map((clave) => (
              <Tarjeta key={clave} etiqueta={modulos[clave].titulo}
                onPress={() => navigation.push('Registros', { clave, titulo: modulos[clave].titulo })}>
                <Text style={texto.subtitulo}>{modulos[clave].titulo}</Text>
              </Tarjeta>
            ))}
          </React.Fragment>
        );
      })}
    </Pagina>
  );
}
