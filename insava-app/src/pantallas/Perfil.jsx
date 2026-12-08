import React, { useRef, useState } from 'react';
import { Text } from 'react-native';
import Pagina from '../componentes/plantilla/Pagina';
import { Aviso, Boton, Tarjeta, texto } from '../componentes/Controles';
import { nombrePersona } from '../componentes/modulos';
import { useSesion } from '../componentes/Sesion';
import useConsulta from '../componentes/useConsulta';

export default function Perfil({ navigation }) {
  const { usuario, solicitarPrivado, salir } = useSesion();
  const { datos, error, recargar } = useConsulta('/autenticacion/perfil');
  const perfil = datos?.usuario;
  const [errorCierre, cambiarErrorCierre] = useState('');
  const [ocupado, cambiarOcupado] = useState(false);
  const cerrando = useRef(false);

  async function cerrar() {
    if (cerrando.current) return;
    cerrando.current = true;
    cambiarErrorCierre('');
    cambiarOcupado(true);
    try {
      await solicitarPrivado('/autenticacion/cerrar-sesion', { metodo: 'POST' });
      salir('Sesión cerrada.');
    } catch (problema) {
      if (problema.estado === 404) salir('Sesión cerrada.');
      else cambiarErrorCierre(problema.message);
    } finally {
      cambiarOcupado(false);
      cerrando.current = false;
    }
  }

  return (
    <Pagina>
      <Tarjeta>
        <Text style={texto.titulo}>{(perfil && nombrePersona(perfil)) || usuario.nombre || 'Mi cuenta'}</Text>
        {Boolean(perfil?.NombreUsuario || usuario.usuario) && <Text style={texto.normal}>{perfil?.NombreUsuario || usuario.usuario}</Text>}
        {Boolean(perfil?.Correo || usuario.correo) && <Text style={texto.normal}>{perfil?.Correo || usuario.correo}</Text>}
        {Boolean(perfil?.rol || usuario.rol) && <Text style={texto.normal}>{perfil?.rol || usuario.rol}</Text>}
      </Tarjeta>
      <Aviso error texto={error} />
      {!!error && <Boton secundario texto="Actualizar perfil" onPress={recargar} />}
      <Boton secundario texto="Cambiar contraseña" deshabilitado={ocupado} onPress={() => navigation.navigate('CambiarClave')} />
      <Boton texto="Cerrar sesión" ocupado={ocupado} onPress={cerrar} />
      <Aviso texto={errorCierre} error />
      {!!errorCierre && <Boton secundario texto="Salir de este dispositivo" onPress={() => salir('La sesión se cerró en este dispositivo. El servidor no confirmó el cierre.')} />}
    </Pagina>
  );
}
