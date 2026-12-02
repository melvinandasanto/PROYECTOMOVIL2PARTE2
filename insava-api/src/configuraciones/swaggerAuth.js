(function () {
    'use strict';

    const crearSwaggerUi = window.SwaggerUIBundle;
    if (typeof crearSwaggerUi !== 'function') return;

    function validarBearer() {
        let consultando = false;

        return {
            statePlugins: {
                auth: {
                    wrapActions: {
                        authorizeWithPersistOption: (autorizar, sistema) => async (datos) => {
                            const credencial = datos && datos.bearerAuth;
                            if (!credencial || consultando) return;

                            sistema.errActions.clearBy(
                                error => error.get('authId') === 'bearerAuth'
                            );

                            const token = typeof credencial.value === 'string'
                                ? credencial.value.trim() : '';
                            const error = mensaje => sistema.errActions.newAuthErr({
                                authId: 'bearerAuth',
                                source: 'auth',
                                level: 'error',
                                message: mensaje
                            });

                            if (!token || /^Bearer\s+/i.test(token)) {
                                error('Introduce solo el token JWT, sin la palabra Bearer.');
                                return;
                            }

                            consultando = true;
                            try {
                                const respuesta = await fetch('/api/v1/autenticacion/perfil', {
                                    method: 'GET',
                                    headers: { Authorization: 'Bearer ' + token },
                                    cache: 'no-store'
                                });

                                if (!respuesta.ok) {
                                    error(respuesta.status === 401
                                        ? 'Token inválido, vencido o sesión cerrada. Inicia sesión nuevamente.'
                                        : 'No se pudo validar el token (HTTP ' + respuesta.status + ').');
                                    return;
                                }

                                autorizar({
                                    ...datos,
                                    bearerAuth: { ...credencial, value: token }
                                });
                            } catch (_) {
                                error('No se pudo conectar con el servidor para validar el token.');
                            } finally {
                                consultando = false;
                            }
                        }
                    }
                }
            }
        };
    }

    function crearSwaggerConValidacion(opciones) {
        return crearSwaggerUi({
            ...opciones,
            plugins: [...(opciones.plugins || []), validarBearer]
        });
    }

    Object.assign(crearSwaggerConValidacion, crearSwaggerUi);
    window.SwaggerUIBundle = crearSwaggerConValidacion;
}());
