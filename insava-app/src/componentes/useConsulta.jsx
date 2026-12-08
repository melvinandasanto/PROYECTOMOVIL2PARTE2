import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useSesion } from './Sesion';

const cargaInicial = { datos: null, error: '', cargando: true };

export default function useConsulta(ruta) {
  const { solicitarPrivado } = useSesion();
  const [consulta, cambiarConsulta] = useState(null);
  const [intento, cambiarIntento] = useState(0);

  const recargar = useCallback(() => cambiarIntento((valor) => valor + 1), []);

  useFocusEffect(useCallback(() => {
    const controlador = new AbortController();
    cambiarConsulta({ ...cargaInicial, ruta, intento });
    solicitarPrivado(ruta, { signal: controlador.signal })
      .then((datos) => {
        if (!controlador.signal.aborted) cambiarConsulta({ ruta, intento, datos, error: '', cargando: false });
      })
      .catch((error) => {
        if (!controlador.signal.aborted) cambiarConsulta({ ruta, intento, datos: null, error: error.message, cargando: false });
      });
    return () => controlador.abort();
  }, [ruta, solicitarPrivado, intento]));

  const resultado = consulta?.ruta === ruta && consulta.intento === intento ? consulta : cargaInicial;
  return { datos: resultado.datos, error: resultado.error, cargando: resultado.cargando, recargar };
}
