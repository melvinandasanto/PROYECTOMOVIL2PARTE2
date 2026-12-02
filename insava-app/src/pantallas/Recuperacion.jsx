import React, { useRef, useState } from 'react';
import { Text } from 'react-native';
import Pagina from '../componentes/plantilla/Pagina';
import { Aviso, Boton, Campo, Tarjeta, texto } from '../componentes/Controles';
import { solicitar } from '../componentes/api';
import { useSesion } from '../componentes/Sesion';

export default function Recuperacion({ navigation, route }) {
  const { solicitarPrivado, salir } = useSesion();
  const privada = route.name === 'CambiarClave';
  const [identificador, cambiarIdentificador] = useState(route.params?.identificador ?? '');
  const [pin, cambiarPin] = useState('');
  const [clave, cambiarClave] = useState('');
  const [confirmacion, cambiarConfirmacion] = useState('');
  const [aviso, cambiarAviso] = useState('');
  const [error, cambiarError] = useState('');
  const [terminado, cambiarTerminado] = useState(false);
  const [ocupado, cambiarOcupado] = useState('');
  const enviando = useRef(false);

  async function enviar(accion) {
    if (enviando.current || terminado) return;
    const cuenta = identificador.trim();
    cambiarError('');
    cambiarAviso('');
    if (!privada && !cuenta) {
      cambiarError('Escribe el usuario o correo de la cuenta.');
      return;
    }
    if (accion === 'clave' && (!/^\d{6}$/.test(pin) || clave.length < 8 || clave !== confirmacion)) {
      cambiarError('Ingresa el PIN de seis dígitos y confirma una contraseña de al menos ocho caracteres.');
      return;
    }
    enviando.current = true;
    cambiarOcupado(accion);
    try {
      if (accion === 'pin') {
        const resultado = privada
          ? await solicitarPrivado('/autenticacion/perfil/enviar-pin', { metodo: 'POST' })
          : await solicitar('/autenticacion/enviar-pin', { metodo: 'POST', datos: { usuario: cuenta } });
        cambiarAviso(resultado.mensaje);
      } else {
        const datos = { pin, nuevaContrasena: clave };
        const resultado = privada
          ? await solicitarPrivado('/autenticacion/contrasena', { metodo: 'PUT', datos })
          : await solicitar('/autenticacion/recuperar', { metodo: 'POST', datos: { ...datos, usuario: cuenta } });
        const mensaje = [resultado.mensaje, resultado.aviso].filter(Boolean).join(' · ');
        if (privada) {
          salir(mensaje + ' Vuelve a iniciar sesión.');
        } else {
          cambiarPin('');
          cambiarClave('');
          cambiarConfirmacion('');
          cambiarAviso(mensaje);
          cambiarTerminado(true);
        }
      }
    } catch (problema) {
      cambiarError(problema.message);
    } finally {
      enviando.current = false;
      cambiarOcupado('');
    }
  }

  return (
    <Pagina>
      <Text style={texto.normal}>Solicita un PIN para el correo asociado a tu cuenta. Si ya tienes uno vigente, puedes usarlo aquí.</Text>
      {!terminado && (
        <>
          <Tarjeta>
            {!privada && <Campo etiqueta="Usuario, correo o identidad" value={identificador}
              onChangeText={cambiarIdentificador} editable={!ocupado} maxLength={150} />}
            <Boton secundario texto="Enviar PIN por correo" onPress={() => enviar('pin')}
              ocupado={ocupado === 'pin'} deshabilitado={Boolean(ocupado)} />
          </Tarjeta>
          <Tarjeta>
            <Campo etiqueta="PIN de seis dígitos" value={pin} onChangeText={cambiarPin}
              keyboardType="number-pad" maxLength={6} editable={!ocupado} secureTextEntry />
            <Campo etiqueta="Nueva contraseña" value={clave} onChangeText={cambiarClave}
              secureTextEntry editable={!ocupado} autoComplete="new-password" />
            <Campo etiqueta="Confirmar contraseña" value={confirmacion} onChangeText={cambiarConfirmacion}
              secureTextEntry editable={!ocupado} autoComplete="new-password" />
            <Boton texto="Guardar contraseña" onPress={() => enviar('clave')}
              ocupado={ocupado === 'clave'} deshabilitado={Boolean(ocupado)} />
          </Tarjeta>
        </>
      )}
      <Aviso texto={aviso} />
      <Aviso texto={error} error />
      {terminado && <Boton texto="Volver a iniciar sesión" onPress={() => navigation.goBack()} />}
    </Pagina>
  );
}
