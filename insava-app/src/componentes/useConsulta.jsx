import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useSesion } from './Sesion';

export default function useConsulta(ruta) {
  const { solicitarPrivado } = useSesion();
  const [consulta, cambiarConsulta] = useState({ datos: null, error: '', cargando: true });
  const [intento, cambiarIntento] = useState(0);

  const recargar = useCallback(() => cambiarIntento((valor) => valor + 1), []);

  useFocusEffect(useCallback(() => {
    const controlador = new AbortController();
    cambiarConsulta({ datos: null, error: '', cargando: true });
    solicitarPrivado(ruta, { signal: controlador.signal })
      .then((datos) => {
        if (!controlador.signal.aborted) cambiarConsulta({ datos, error: '', cargando: false });
      })
      .catch((error) => {
        if (!controlador.signal.aborted) cambiarConsulta({ datos: null, error: error.message, cargando: false });
      });
    return () => controlador.abort();
  }, [ruta, solicitarPrivado, intento]));

  return { ...consulta, recargar };
}
