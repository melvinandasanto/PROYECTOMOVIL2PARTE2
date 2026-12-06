import React, { useCallback, useMemo, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Encabezado from '../componentes/plantilla/Encabezado';
import Login from '../pantallas/Login';
import Recuperacion from '../pantallas/Recuperacion';
import Inicio from '../pantallas/Inicio';
import Perfil from '../pantallas/Perfil';
import Registros from '../pantallas/Registros';
import Detalle from '../pantallas/Detalle';
import Formulario from '../pantallas/Formulario';
import { Sesion } from '../componentes/Sesion';
import { ErrorApi, solicitar, solicitarBinario } from '../componentes/api';

const Stack = createNativeStackNavigator();

export default function Navegacion() {
  const [{ sesion, aviso }, cambiarAcceso] = useState({ sesion: null, aviso: '' });

  const iniciar = useCallback((accessToken, usuario) => {
    cambiarAcceso({ sesion: { accessToken, usuario }, aviso: '' });
  }, []);

  const salir = useCallback((mensaje, accessToken) => {
    cambiarAcceso((actual) => accessToken && actual.sesion?.accessToken !== accessToken
      ? actual : { sesion: null, aviso: mensaje || '' });
  }, []);

  const solicitarPrivado = useCallback(async (ruta, opciones) => {
    if (!sesion) throw new ErrorApi('Inicia sesión para continuar.', 401);
    try {
      return await solicitar(ruta, { ...opciones, accessToken: sesion.accessToken });
    } catch (error) {
      if (error.estado === 401 && !opciones?.signal?.aborted) {
        salir('La sesión ya no está activa. Vuelve a ingresar.', sesion.accessToken);
      }
      throw error;
    }
  }, [sesion, salir]);

  const descargarPrivado = useCallback(async (ruta) => {
    if (!sesion) throw new ErrorApi('Inicia sesión para continuar.', 401);
    try {
      return await solicitarBinario(ruta, { accessToken: sesion.accessToken });
    } catch (error) {
      if (error.estado === 401) {
        salir('La sesión ya no está activa. Vuelve a ingresar.', sesion.accessToken);
      }
      throw error;
    }
  }, [sesion, salir]);

  const valor = useMemo(() => ({
    aviso, iniciar, salir, solicitarPrivado, descargarPrivado, usuario: sesion?.usuario,
    administrador: sesion?.usuario.rol === 'Administrador',
  }), [aviso, iniciar, salir, solicitarPrivado, descargarPrivado, sesion]);

  return (
    <Sesion.Provider value={valor}>
      <Stack.Navigator screenOptions={{
        header: ({ navigation, options, back }) => (
          <Encabezado titulo={options.title} volver={back ? () => navigation.goBack() : undefined} />
        ),
      }}>
        {sesion ? (
          <Stack.Group navigationKey="privada">
            <Stack.Screen name="Inicio" component={Inicio} options={{ title: 'Panel de trabajo' }} />
            <Stack.Screen name="Perfil" component={Perfil} options={{ title: 'Mi cuenta' }} />
            <Stack.Screen name="CambiarClave" component={Recuperacion} options={{ title: 'Cambiar contraseña' }} />
            <Stack.Screen name="Registros" component={Registros} options={({ route }) => ({ title: route.params.titulo })} />
            <Stack.Screen name="Detalle" component={Detalle} options={{ title: 'Datos del registro' }} />
            <Stack.Screen name="Formulario" component={Formulario} options={({ route }) => ({ title: route.params.id ? 'Editar registro' : 'Nuevo registro' })} />
          </Stack.Group>
        ) : (
          <Stack.Group navigationKey="publica">
            <Stack.Screen name="Login" component={Login} options={{ title: 'Iniciar sesión' }} />
            <Stack.Screen name="Recuperacion" component={Recuperacion} options={{ title: 'Recuperar contraseña' }} />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </Sesion.Provider>
  );
}
