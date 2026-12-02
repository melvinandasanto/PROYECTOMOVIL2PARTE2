const argon2 = require('argon2');
const { Op } = require('sequelize');
const Usuario = require('../modelos/usuario');
const Rol = require('../modelos/rol');
const { enviarCorreo } = require('../configuraciones/correo');


const atributosSeguros = {
    exclude: ['ClaveHash', 'PinHash', 'PinExpiraEn', 'PinIntentos']
};


const incluirRol = [
    {
        model: Rol,
        attributes: ['IDRol', 'NombreRol']
    }
];


exports.listarUsuarios = async (req, res, next) => {
    try {
        const usuarios = await Usuario.findAll({
            where: { Activo: true },
            attributes: atributosSeguros,
            include: incluirRol,
            order: [['IDUsuario', 'ASC']]
        });

        res.json(usuarios);
    } catch (error) {
        next(error);
    }
};


exports.obtenerUsuarioPorId = async (req, res, next) => {
    try {
        const usuario = await Usuario.findOne({
            where: {
                IDUsuario: req.params.id,
                Activo: true
            },
            attributes: atributosSeguros,
            include: incluirRol
        });

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado.'
            });
        }

        res.json(usuario);
    } catch (error) {
        next(error);
    }
};


exports.crearUsuario = async (req, res, next) => {
    try {
        const {
            NumeroIdentidad,
            NombreUsuario,
            PrimerNombre,
            SegundoNombre,
            PrimerApellido,
            SegundoApellido,
            Correo,
            contrasena,
            IDRol
        } = req.body;

       
        if (
            !NumeroIdentidad ||
            !NombreUsuario ||
            !PrimerNombre ||
            !PrimerApellido ||
            !contrasena ||
            !IDRol
        ) {
            return res.status(400).json({
                mensaje: 'Identidad, nombre de usuario, primer nombre, primer apellido, contraseña y rol son obligatorios.'
            });
        }

    
        if (
            typeof NumeroIdentidad !== 'string' ||
            typeof NombreUsuario !== 'string' ||
            typeof PrimerNombre !== 'string' ||
            typeof PrimerApellido !== 'string' ||
            typeof contrasena !== 'string'
        ) {
            return res.status(400).json({
                mensaje: 'Los datos proporcionados no tienen un formato válido.'
            });
        }

        const identidad = NumeroIdentidad.trim();
        const nombreUsuario = NombreUsuario.trim();
        const primerNombre = PrimerNombre.trim();
        const primerApellido = PrimerApellido.trim();
        const correo = typeof Correo === 'string'
            ? Correo.trim().toLowerCase()
            : '';

        if (!identidad || !nombreUsuario || !primerNombre || !primerApellido) {
            return res.status(400).json({
                mensaje: 'La identidad, el nombre de usuario y los nombres obligatorios no pueden estar vacíos.'
            });
        }

        if (!/^[A-Za-z][A-Za-z0-9._-]{2,49}$/.test(nombreUsuario)) {
            return res.status(400).json({
                mensaje: 'El nombre de usuario debe tener entre 3 y 50 caracteres y comenzar con una letra; solo admite letras, números, punto, guion y guion bajo.'
            });
        }

        if (
            identidad.length > 15 ||
            primerNombre.length > 50 ||
            primerApellido.length > 50 ||
            (correo && correo.length > 150)
        ) {
            return res.status(400).json({
                mensaje: 'Uno o más campos superan la longitud permitida.'
            });
        }

        if (contrasena.length < 8) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 8 caracteres.'
            });
        }

       
        const rol = await Rol.findOne({
            where: {
                IDRol,
                Activo: true
            }
        });

        if (!rol) {
            return res.status(400).json({
                mensaje: 'El rol seleccionado no es válido.'
            });
        }

        
        const identidadExistente = await Usuario.findOne({
            where: { NumeroIdentidad: identidad }
        });

        if (identidadExistente) {
            return res.status(409).json({
                mensaje: 'Ya existe un usuario con ese número de identidad.'
            });
        }

        const nombreExistente = await Usuario.findOne({
            where: { NombreUsuario: nombreUsuario }
        });
        if (nombreExistente) {
            return res.status(409).json({
                mensaje: 'Ya existe un usuario con ese nombre de usuario.'
            });
        }

        
        if (correo) {
            const correoExistente = await Usuario.findOne({
                where: { Correo: correo }
            });

            if (correoExistente) {
                return res.status(409).json({
                    mensaje: 'Ya existe un usuario con ese correo electrónico.'
                });
            }
        }


        const ClaveHash = await argon2.hash(contrasena, { type: argon2.argon2id });

       
        const nuevoUsuario = await Usuario.create({
            NumeroIdentidad: identidad,
            NombreUsuario: nombreUsuario,
            PrimerNombre: primerNombre,
            SegundoNombre: SegundoNombre?.trim() || null,
            PrimerApellido: primerApellido,
            SegundoApellido: SegundoApellido?.trim() || null,
            Correo: correo || null,
            ClaveHash,
            IDRol,
            Activo: true
        });

        
        const usuarioCreado = await Usuario.findByPk(
            nuevoUsuario.IDUsuario,
            {
                attributes: atributosSeguros,
                include: incluirRol
            }
        );

        let aviso;
        if (correo) {
            try {
                await enviarCorreo(
                    correo,
                    'Cuenta creada en INSAVA',
                    `Hola ${primerNombre},\n\nTu cuenta de INSAVA fue creada. Si no reconoces este registro, contacta al administrador.\n\nNo compartas tu contraseña ni los PIN de recuperación.`
                );
            } catch (_) {
                aviso = 'La cuenta fue creada, pero no se pudo enviar el correo de aviso.';
            }
        }

        res.status(201).json({
            mensaje: 'Usuario creado correctamente.',
            usuario: usuarioCreado,
            ...(aviso ? { aviso } : {})
        });
    } catch (error) {
        next(error);
    }
};


exports.actualizarUsuario = async (req, res, next) => {
    try {
        const usuario = await Usuario.findOne({
            where: {
                IDUsuario: req.params.id,
                Activo: true
            }
        });

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado.'
            });
        }

        const {
            NumeroIdentidad,
            NombreUsuario,
            PrimerNombre,
            SegundoNombre,
            PrimerApellido,
            SegundoApellido,
            Correo,
            contrasena,
            IDRol
        } = req.body;

        const datos = {};

        
        const camposObligatorios = [
            'NumeroIdentidad',
            'NombreUsuario',
            'PrimerNombre',
            'PrimerApellido'
        ];

        const camposOpcionales = [
            'SegundoNombre',
            'SegundoApellido',
            'Correo'
        ];


        for (const campo of camposObligatorios) {
            if (req.body[campo] !== undefined) {
                if (
                    typeof req.body[campo] !== 'string' ||
                    !req.body[campo].trim()
                ) {
                    return res.status(400).json({
                        mensaje: `El campo ${campo} no puede estar vacío.`
                    });
                }

                datos[campo] = req.body[campo].trim();
            }
        }

        for (const campo of camposOpcionales) {
            if (req.body[campo] !== undefined) {
                if (
                    req.body[campo] !== null &&
                    typeof req.body[campo] !== 'string'
                ) {
                    return res.status(400).json({
                        mensaje: `El campo ${campo} no tiene un formato válido.`
                    });
                }

                datos[campo] = req.body[campo]
                    ? req.body[campo].trim() || null
                    : null;
            }
        }

        if (datos.Correo) {
            datos.Correo = datos.Correo.toLowerCase();
        }

       
        const longitudes = {
            NumeroIdentidad: 15,
            NombreUsuario: 50,
            PrimerNombre: 50,
            SegundoNombre: 50,
            PrimerApellido: 50,
            SegundoApellido: 50,
            Correo: 150
        };

        for (const campo of Object.keys(longitudes)) {
            if (
                datos[campo] &&
                datos[campo].length > longitudes[campo]
            ) {
                return res.status(400).json({
                    mensaje: `El campo ${campo} supera la longitud permitida.`
                });
            }
        }

        if (datos.NombreUsuario && !/^[A-Za-z][A-Za-z0-9._-]{2,49}$/.test(datos.NombreUsuario)) {
            return res.status(400).json({ mensaje: 'Nombre de usuario inválido.' });
        }

       
        const condicionesDuplicados = [];

        if (datos.NumeroIdentidad) {
            condicionesDuplicados.push({
                NumeroIdentidad: datos.NumeroIdentidad
            });
        }

        if (datos.NombreUsuario) {
            condicionesDuplicados.push({ NombreUsuario: datos.NombreUsuario });
        }

        if (datos.Correo) {
            condicionesDuplicados.push({
                Correo: datos.Correo
            });
        }

        if (condicionesDuplicados.length > 0) {
            const duplicado = await Usuario.findOne({
                where: {
                    IDUsuario: {
                        [Op.ne]: usuario.IDUsuario
                    },
                    [Op.or]: condicionesDuplicados
                }
            });

            if (duplicado) {
                return res.status(409).json({
                    mensaje: 'La identidad, el nombre de usuario o el correo ya pertenecen a otro usuario.'
                });
            }
        }

   
        if (IDRol !== undefined) {
            const rol = await Rol.findOne({
                where: {
                    IDRol,
                    Activo: true
                }
            });

            if (!rol) {
                return res.status(400).json({
                    mensaje: 'El rol seleccionado no es válido.'
                });
            }

            
            const rolAdministrador = await Rol.findOne({
                where: { NombreRol: 'Administrador' }
            });

            if (
                usuario.IDRol === rolAdministrador?.IDRol &&
                rol.IDRol !== rolAdministrador.IDRol
            ) {
                const cantidadAdministradores = await Usuario.count({
                    where: {
                        IDRol: rolAdministrador.IDRol,
                        Activo: true
                    }
                });

                if (cantidadAdministradores <= 1) {
                    return res.status(409).json({
                        mensaje: 'No se puede cambiar el rol del último administrador activo.'
                    });
                }
            }

            datos.IDRol = IDRol;
        }

       
        if (contrasena !== undefined) {
            if (
                typeof contrasena !== 'string' ||
                contrasena.length < 8
            ) {
                return res.status(400).json({
                    mensaje: 'La contraseña debe tener al menos 8 caracteres.'
                });
            }

            datos.ClaveHash = await argon2.hash(contrasena, { type: argon2.argon2id });
        }

       
        await usuario.update(datos);

        
        const usuarioActualizado = await Usuario.findByPk(
            usuario.IDUsuario,
            {
                attributes: atributosSeguros,
                include: incluirRol
            }
        );

        res.json({
            mensaje: 'Usuario actualizado correctamente.',
            usuario: usuarioActualizado
        });
    } catch (error) {
        next(error);
    }
};


exports.eliminarUsuario = async (req, res, next) => {
    try {
        const usuario = await Usuario.findOne({
            where: {
                IDUsuario: req.params.id,
                Activo: true
            }
        });

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado.'
            });
        }

        // Evitar que el administrador desactive su propia cuenta.
        if (
            String(usuario.IDUsuario) ===
            String(req.user.IDUsuario)
        ) {
            return res.status(403).json({
                mensaje: 'No puede desactivar su propia cuenta.'
            });
        }

        // Proteger al último administrador activo.
        const rolAdministrador = await Rol.findOne({
            where: { NombreRol: 'Administrador' }
        });

        if (
            rolAdministrador &&
            usuario.IDRol === rolAdministrador.IDRol
        ) {
            const cantidadAdministradores = await Usuario.count({
                where: {
                    IDRol: rolAdministrador.IDRol,
                    Activo: true
                }
            });

            if (cantidadAdministradores <= 1) {
                return res.status(409).json({
                    mensaje: 'No se puede desactivar al último administrador activo.'
                });
            }
        }

  
        await usuario.update({ Activo: false });

        res.json({
            mensaje: 'Usuario desactivado correctamente.'
        });
    } catch (error) {
        next(error);
    }
};
