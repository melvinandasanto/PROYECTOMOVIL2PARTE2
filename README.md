# INSAVA

- [insava-app](./insava-app) es el frontend móvil con Expo y Axios.
- [insava-api](./insava-api) es el backend con Express. La API maneja MySQL, los permisos y el envío de correos.

`Archivo.zip` y `Archivo 2.zip` son dos versiones del frontend de Elecciones. La segunda incorpora Axios y el login. El backend de este proyecto se tomó de `Insava api.zip`, el archivo de INSAVA compartido anteriormente.

## Iniciar el proyecto en Windows

1. Abre PowerShell en `insava-api` y ejecuta `npm.cmd ci`. Si ya tienes el backend original configurado en este equipo, puedes reutilizar su configuración sin copiarla a la app:

   ```powershell
   node --env-file="C:\Users\Geovany\Desktop\todo\PROYECTOMOVIL2\.env" src/app.js
   ```

   Si el entorno del servidor ya define las variables de MySQL, JWT y correo, usa `npm.cmd start`. Si la API anterior está usando el mismo puerto, detenla desde su terminal con `Ctrl+C` antes de arrancar esta copia. Comprueba que Swagger abre en `http://localhost:3000/api-docs` y muestra `POST /api/v1/autenticacion/perfil/enviar-pin`. Para ver los requisitos del servidor, consulta el [manual de la API](./insava-api/MANUAL_TECNICO_SWAGGER.txt).

2. Conecta el teléfono y la PC a la misma red Wi-Fi. En otra terminal, abre `insava-app`, ejecuta `npm.cmd ci` si faltan dependencias y arranca con `npx expo start`. Escanea el QR desde Expo Go. Axios usa `http://192.168.0.111:3000` desde [src/componentes/api.jsx](./insava-app/src/componentes/api.jsx). Si cambia la IPv4 de la PC, obtén la nueva con `ipconfig` y actualiza `BASE_URL`.
3. Abre `http://192.168.0.111:3000/api-docs/` en el navegador del teléfono para comprobar la conexión antes del login. Si usas USB con `localhost`, cambia `BASE_URL` a `http://localhost:3000` y redirige el puerto con ADB. En PowerShell ejecuta:

   ```powershell
   $adb = Join-Path $env:LOCALAPPDATA 'Android\Sdk\platform-tools\adb.exe'
   & $adb devices
   & $adb reverse tcp:3000 tcp:3000
   & $adb reverse --list
   ```

   ADB debe mostrar el dispositivo como `device` y listar `tcp:3000 tcp:3000`. Comprueba que abre `http://localhost:3000/api-docs/` en Android. [Guía de React Native para conectar el dispositivo](https://reactnative.dev/docs/running-on-device#method-1-using-adb-reverse-recommended).

## Token y correo

El código del frontend usa `.jsx` en `src/componentes`, `src/navegacion` y `src/pantallas`. El `index.js` de la raíz registra la app en Expo, igual que en los dos ZIP de clase.

`Login.jsx` acepta usuario, correo o identidad y captura el `token` de la API. El frontend lo guarda en memoria como `accessToken` y lo envía con Axios en cada solicitud privada como `Authorization: Bearer <token>`. Las solicitudes públicas de login y recuperación se envían sin ese encabezado.

Desde **Mi cuenta → Cambiar contraseña**, el botón **Enviar PIN por correo** usa `POST /api/v1/autenticacion/perfil/enviar-pin`. La API obtiene el destinatario de la cuenta autenticada. Desde la pantalla de acceso se mantiene la opción de recuperar el acceso con el identificador de la cuenta.

Se comprobó desde la PC que Axios alcanza INSAVA API por la IPv4 de la red Wi-Fi. Las pruebas de inicio de sesión, permisos, listados de los 17 módulos y escrituras representativas usaron una base MySQL temporal y correo simulado. Expo generó los paquetes JavaScript para Android e iOS sin bytecode. ESLint terminó sin errores y con dos advertencias existentes sobre dependencias de hooks. La comprobación de tipos del cliente HTTP pasó. La ejecución en dispositivo y la entrega SMTP real quedan pendientes.
