
const readline = require('readline');
const argon2 = require('argon2');

const db = require('../configuraciones/db');
const { identidadValida, correoGmailValido } = require('../configuraciones/validarSolicitud');
const Usuario = require('../modelos/usuario');
const Rol = require('../modelos/rol');

const interfaz = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function preguntar(mensaje) {
    return new Promise((resolve) => {
        interfaz.question(mensaje, (respuesta) => {
            resolve(respuesta.trim());
        });
    });
}

async function crearAdministrador() {
    try {
        await db.authenticate();
        console.log('\nConexión a MySQL establecida correctamente.');

    
        const rolExistente = await Rol.findOne({ where: { NombreRol: 'Administrador' } });
        const administradorExistente = rolExistente
            ? await Usuario.findOne({ where: { IDRol: rolExistente.IDRol } })
            : null;

        if (administradorExistente) {
            console.log('\nYa existe una cuenta con el rol Administrador.');
            console.log('No se creó ningún usuario adicional.');
            return;
        }

    
        const rolAdministrador = await Rol.findOne({
            where: {
                NombreRol: 'Administrador',
                Activo: true
            }
        });

        if (!rolAdministrador) {
            console.log('\nNo se encontró el rol Administrador.');
            console.log('Inicia la API una vez para ejecutar la inicialización de catálogos y vuelve a intentarlo.');
            return;
        }

        console.log('\n=== CREAR ADMINISTRADOR INICIAL ===\n');

        const NumeroIdentidad = await preguntar('Número de identidad (13 dígitos): ');
        if (!identidadValida(NumeroIdentidad)) {
            console.log('\nEscribe los 13 dígitos de la identidad hondureña, sin espacios ni guiones.');
            return;
        }
        const NombreUsuario = await preguntar('Nombre de usuario (único): ');
        const PrimerNombre = await preguntar('Primer nombre: ');
        const SegundoNombre = await preguntar('Segundo nombre (opcional): ');
        const PrimerApellido = await preguntar('Primer apellido: ');
        const SegundoApellido = await preguntar('Segundo apellido (opcional): ');
        const Correo = (await preguntar('Correo electrónico (@gmail.com): ')).toLowerCase();
        if (!correoGmailValido(Correo)) {
            console.log('\nEscribe una dirección válida que termine en @gmail.com y tenga hasta 150 caracteres.');
            return;
        }

        const contrasena = await preguntar('Contraseña: ');
        const confirmarContrasena = await preguntar('Confirmar contraseña: ');

        if (!NombreUsuario || !PrimerNombre || !PrimerApellido) {
            console.log('\nEl nombre de usuario, el primer nombre y el primer apellido son obligatorios.');
            return;
        }

        if (!/^[A-Za-z][A-Za-z0-9._-]{2,49}$/.test(NombreUsuario)) {
            console.log('\nNombre de usuario inválido: usa entre 3 y 50 caracteres, comenzando con una letra.');
            return;
        }

        if (contrasena.length < 8) {
            console.log('\nLa contraseña debe tener al menos 8 caracteres.');
            return;
        }

        if (contrasena !== confirmarContrasena) {
            console.log('\nLas contraseñas no coinciden.');
            return;
        }

        
        const usuarioExistente = await Usuario.findOne({
            where: { NumeroIdentidad }
        });

        if (usuarioExistente) {
            console.log('\nYa existe un usuario con ese número de identidad.');
            return;
        }

        if (await Usuario.findOne({ where: { NombreUsuario } })) {
            console.log('\nYa existe un usuario con ese nombre de usuario.');
            return;
        }

        
        const correoExistente = await Usuario.findOne({
            where: { Correo }
        });

        if (correoExistente) {
            console.log('\nYa existe un usuario con ese correo electrónico.');
            return;
        }

        
        const ClaveHash = await argon2.hash(contrasena, { type: argon2.argon2id });

        
        await Usuario.create({
            NumeroIdentidad,
            NombreUsuario,
            PrimerNombre,
            SegundoNombre: SegundoNombre || null,
            PrimerApellido,
            SegundoApellido: SegundoApellido || null,
            Correo,
            ClaveHash,
            IDRol: rolAdministrador.IDRol,
            Activo: true
        });

        console.log('\n¡Administrador creado correctamente!');
        console.log('Ya puedes utilizar esta cuenta para iniciar sesión.');

    } catch (error) {
        console.error('\nError al crear el administrador:', error.message);
    } finally {
        interfaz.close();
        await db.close();
    }
}

crearAdministrador();
