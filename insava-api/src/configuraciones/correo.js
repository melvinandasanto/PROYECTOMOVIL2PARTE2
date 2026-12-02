const nodeMailer = require('nodemailer');
const { PROVIDER_CORREO, USUARIO_CORREO, CONTRASENA_CORREO } = process.env;

if (!PROVIDER_CORREO || !USUARIO_CORREO || !CONTRASENA_CORREO) {
  throw new Error('Faltan variables de entorno para la configuración del correo electrónico');
}

const transporter = nodeMailer.createTransport({
  host: PROVIDER_CORREO,
  secure: true,
  port: 465,
  auth: {
    user: USUARIO_CORREO,
    pass: CONTRASENA_CORREO,
  },
});

const enviarCorreo = async (destinatario, asunto, mensaje) => {
  
  try {
    const mailOptions = {
      from: USUARIO_CORREO,
      to: destinatario,
      subject: asunto,
      text: mensaje,
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Error al enviar el correo:', error.code || error.name);
    throw error;
  }
};

module.exports = { enviarCorreo };
