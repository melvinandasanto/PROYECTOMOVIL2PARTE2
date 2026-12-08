import React, { useRef, useState } from 'react';
import { Text } from 'react-native';
import Pagina from '../componentes/plantilla/Pagina';
import { Aviso, Boton, Campo, Tarjeta, texto } from '../componentes/Controles';
import { solicitar } from '../componentes/api';
import { validarCampo, validarIdentificador, validarPin } from '../componentes/modulos';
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
  const [campos, cambiarCampos] = useState({});
  const [terminado, cambiarTerminado] = useState(false);
  const [ocupado, cambiarOcupado] = useState('');
  const enviando = useRef(false);

  function actualizar(campo, cambiar) {
    return (valor) => {
      cambiar(valor);
      cambiarError('');
      cambiarCampos((actual) => ({ ...actual, [campo]: '', ...(campo === 'nuevaContrasena' ? { confirmacion: '' } : {}) }));
    };
  }

  async function enviar(accion) {
    if (enviando.current || terminado) return;
    const cuenta = identificador.trim();
    cambiarError('');
    cambiarAviso('');
    const invalidos = { usuario: privada ? '' : validarIdentificador(cuenta) };
    if (accion === 'clave') Object.assign(invalidos, {
      pin: validarPin(pin),
      nuevaContrasena: validarCampo({ tipo: 'clave' }, clave),
      confirmacion: !confirmacion ? 'Confirma la nueva contraseña.' : (clave !== confirmacion ? 'Las contraseñas no coinciden.' : ''),
    });
    cambiarCampos(invalidos);
    if (Object.values(invalidos).some(Boolean)) return;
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
      cambiarCampos(problema.campos ?? {});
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
            <Text accessibilityRole="header" style={texto.subtitulo}>Solicitar PIN</Text>
            {!privada && <Campo etiqueta="Usuario, correo o identidad" obligatorio error={campos.usuario} value={identificador}
              onChangeText={actualizar('usuario', cambiarIdentificador)} editable={!ocupado} autoCorrect={false} />}
            <Boton secundario texto="Enviar PIN por correo" onPress={() => enviar('pin')}
              ocupado={ocupado === 'pin'} deshabilitado={Boolean(ocupado)} />
          </Tarjeta>
          <Tarjeta>
            <Text accessibilityRole="header" style={texto.subtitulo}>Elegir contraseña</Text>
            <Campo etiqueta="PIN de seis dígitos" obligatorio error={campos.pin} value={pin}
              onChangeText={actualizar('pin', cambiarPin)}
              keyboardType="number-pad" editable={!ocupado} secureTextEntry />
            <Campo etiqueta="Nueva contraseña" obligatorio error={campos.nuevaContrasena} ayuda="Mínimo ocho caracteres"
              value={clave} onChangeText={actualizar('nuevaContrasena', cambiarClave)}
              secureTextEntry editable={!ocupado} autoComplete="new-password" />
            <Campo etiqueta="Confirmar contraseña" obligatorio error={campos.confirmacion} value={confirmacion}
              onChangeText={actualizar('confirmacion', cambiarConfirmacion)}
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
