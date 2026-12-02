import React, { useRef, useState } from 'react';
import { Text } from 'react-native';
import Pagina from '../componentes/plantilla/Pagina';
import { Aviso, Boton, Campo, Tarjeta, texto } from '../componentes/Controles';
import { ErrorApi, solicitar, urlApi } from '../componentes/api';
import { useSesion } from '../componentes/Sesion';

export default function Login({ navigation }) {
  const { aviso, iniciar } = useSesion();
  const [usuario, cambiarUsuario] = useState('');
  const [clave, cambiarClave] = useState('');
  const [modoPin, cambiarModo] = useState(false);
  const [error, cambiarError] = useState('');
  const [ocupado, cambiarOcupado] = useState(false);
  const enviando = useRef(false);
  const configurada = Boolean(urlApi());

  async function entrar() {
    if (enviando.current) return;
    if (!usuario.trim() || !clave || (modoPin && !/^\d{6}$/.test(clave))) {
      cambiarError(modoPin ? 'Escribe tu usuario y un PIN de seis dígitos.' : 'Escribe tu usuario y contraseña.');
      return;
    }
    enviando.current = true;
    cambiarError('');
    cambiarOcupado(true);
    try {
      const datos = { usuario: usuario.trim(), [modoPin ? 'pin' : 'contrasena']: clave };
      const { token: accessToken, usuario: datosUsuario } = await solicitar('/autenticacion/iniciar-sesion', {
        metodo: 'POST', datos,
      });
      if (typeof accessToken !== 'string' || !accessToken || !datosUsuario?.id) {
        throw new ErrorApi('La respuesta de inicio de sesión está incompleta.');
      }
      iniciar(accessToken, datosUsuario);
    } catch (problema) {
      cambiarError(problema.message);
    } finally {
      enviando.current = false;
      cambiarOcupado(false);
    }
  }

  return (
    <Pagina>
      <Text style={texto.titulo}>Gestión de semillas</Text>
      <Text style={texto.normal}>Accede a ventas, inventario y servicios de maquila.</Text>
      <Aviso texto={aviso} />
      {!configurada && <Aviso error texto="La conexión aún no está configurada. Revisa las instrucciones del proyecto para iniciar INSAVA." />}
      <Tarjeta>
        <Campo etiqueta="Usuario, correo o identidad" value={usuario} onChangeText={cambiarUsuario}
          editable={!ocupado} autoComplete="username" maxLength={150} />
        <Campo etiqueta={modoPin ? 'PIN de seis dígitos' : 'Contraseña'} value={clave} onChangeText={cambiarClave}
          editable={!ocupado} secureTextEntry keyboardType={modoPin ? 'number-pad' : 'default'}
          autoComplete={modoPin ? 'one-time-code' : 'current-password'} maxLength={modoPin ? 6 : undefined} />
        <Aviso error texto={error} />
        <Boton texto="Ingresar" onPress={entrar} ocupado={ocupado} deshabilitado={!configurada} />
      </Tarjeta>
      <Boton secundario texto={modoPin ? 'Usar contraseña' : 'Usar PIN'} deshabilitado={ocupado}
        onPress={() => { cambiarModo(!modoPin); cambiarClave(''); cambiarError(''); }} />
      <Boton secundario texto="Recuperar contraseña o solicitar PIN" deshabilitado={ocupado || !configurada}
        onPress={() => navigation.navigate('Recuperacion', { identificador: usuario.trim() })} />
    </Pagina>
  );
}
