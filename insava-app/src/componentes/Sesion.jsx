import { createContext, useContext } from 'react';

export const Sesion = createContext(null);

export function useSesion() {
  return useContext(Sesion);
}
