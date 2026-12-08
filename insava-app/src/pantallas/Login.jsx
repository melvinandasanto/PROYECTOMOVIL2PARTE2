import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { KeyRound, Sprout } from 'lucide-react-native';
import Pagina from '../componentes/plantilla/Pagina';
import { Aviso, Boton, Campo, Tarjeta, paleta, texto } from '../componentes/Controles';
import { ErrorApi, solicitar, urlApi } from '../componentes/api';
import { validarIdentificador, validarPin } from '../componentes/modulos';
import { useSesion } from '../componentes/Sesion';

export default function Login({ navigation }) {
  const { aviso, iniciar } = useSesion();
  const [usuario, cambiarUsuario] = useState('');
  const [clave, cambiarClave] = useState('');
  const [modoPin, cambiarModo] = useState(false);
  const [mostrarClave, cambiarMostrarClave] = useState(false);
  const [error, cambiarError] = useState('');
  const [campos, cambiarCampos] = useState({});
  const [ocupado, cambiarOcupado] = useState(false);
  const enviando = useRef(false);
  const configurada = Boolean(urlApi());

  async function entrar() {
    if (enviando.current) return;
    cambiarMostrarClave(false);
    cambiarError('');
    const cuentaError = validarIdentificador(usuario);
    const claveError = modoPin ? validarPin(clave) : (!clave.trim() ? 'Ingresa tu contraseña.' : '');
    cambiarCampos({ usuario: cuentaError, clave: claveError });
    if (cuentaError || claveError) return;
    enviando.current = true;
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
      cambiarCampos({ usuario: problema.campos?.usuario, clave: problema.campos?.[modoPin ? 'pin' : 'contrasena'] });
      cambiarError(problema.estado === 401 ? 'No pudimos iniciar sesión. Revisa tu usuario y ' +
        (modoPin ? 'que el PIN siga vigente.' : 'contraseña.') : problema.message);
    } finally {
      enviando.current = false;
      cambiarOcupado(false);
    }
  }

  return (
    <Pagina>
      <LinearGradient colors={[paleta.bosque, paleta.verde]} style={styles.cabecera}>
        <View style={styles.sello}><Sprout size={28} color={paleta.bosque} /></View>
        <Text accessibilityRole="header" style={styles.titulo}>Gestión de semillas</Text>
        <Text style={styles.descripcion}>Ventas, inventario y maquilas en un solo lugar.</Text>
      </LinearGradient>
      <Aviso texto={aviso} />
      {!configurada && <Aviso error texto="La conexión aún no está configurada. Revisa las instrucciones del proyecto para iniciar INSAVA." />}
      <Tarjeta>
        <View style={styles.fila}><KeyRound size={20} color={paleta.verde} />
          <Text accessibilityRole="header" style={texto.subtitulo}>{modoPin ? 'Acceso con PIN' : 'Acceso a tu cuenta'}</Text>
        </View>
        <Campo etiqueta="Usuario, correo o identidad" obligatorio error={campos.usuario} value={usuario}
          onChangeText={(valor) => { cambiarUsuario(valor); cambiarCampos((actual) => ({ ...actual, usuario: '' })); cambiarError(''); }}
          onBlur={() => { if (usuario) cambiarCampos((actual) => ({ ...actual, usuario: validarIdentificador(usuario) })); }}
          editable={!ocupado} autoComplete="username" autoCorrect={false} />
        <Campo key={modoPin ? 'pin' : 'contrasena'} etiqueta={modoPin ? 'PIN de seis dígitos' : 'Contraseña'}
          obligatorio error={campos.clave} value={clave}
          onChangeText={(valor) => { cambiarClave(valor); cambiarCampos((actual) => ({ ...actual, clave: '' })); cambiarError(''); }}
          editable={!ocupado} secureTextEntry={modoPin || !mostrarClave} keyboardType={modoPin ? 'number-pad' : 'default'}
          autoCorrect={false} spellCheck={false}
          accion={modoPin ? null : (
            <Pressable accessibilityRole="button" accessibilityLabel={mostrarClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              disabled={ocupado} onPress={() => cambiarMostrarClave((visible) => !visible)} style={styles.accionClave}>
              <Text style={styles.textoAccionClave}>{mostrarClave ? 'Ocultar' : 'Mostrar'}</Text>
            </Pressable>
          )}
          autoComplete={modoPin ? 'one-time-code' : 'current-password'} returnKeyType="go" onSubmitEditing={configurada ? entrar : undefined} />
        <Aviso error texto={error} />
        <Boton texto="Ingresar" onPress={entrar} ocupado={ocupado} deshabilitado={!configurada} />
      </Tarjeta>
      <Boton secundario texto={modoPin ? 'Usar contraseña' : 'Usar PIN'} deshabilitado={ocupado}
        onPress={() => { cambiarModo(!modoPin); cambiarClave(''); cambiarMostrarClave(false); cambiarError(''); cambiarCampos({}); }} />
      <Boton secundario texto="Recuperar contraseña o solicitar PIN" deshabilitado={ocupado || !configurada}
        onPress={() => {
          cambiarMostrarClave(false);
          navigation.navigate('Recuperacion', { identificador: usuario.trim() });
        }} />
    </Pagina>
  );
}

const styles = StyleSheet.create({
  cabecera: { padding: 24, borderRadius: 22, gap: 10 },
  sello: { width: 48, height: 48, borderRadius: 14, backgroundColor: paleta.hoja, alignItems: 'center', justifyContent: 'center' },
  titulo: { color: '#FFFFFF', fontWeight: '800', fontSize: 29, letterSpacing: -0.8 },
  descripcion: { color: '#DFEADC', fontSize: 15, lineHeight: 22 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  accionClave: { minHeight: 48, paddingHorizontal: 10, justifyContent: 'center', borderRadius: 12, backgroundColor: '#E5EEE3' },
  textoAccionClave: { color: paleta.verde, fontWeight: '700' },
});
