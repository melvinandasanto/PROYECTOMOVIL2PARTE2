const multer = require('multer');

// Tipos de archivos permitidos
const tiposPermitidos = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'application/pdf'
];

// Guardar temporalmente los archivos en memoria
const storage = multer.memoryStorage();

// Validar el tipo de archivo declarado
const fileFilter = (req, file, cb) => {
    if (tiposPermitidos.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Solo se permiten imágenes JPG, JPEG, PNG y archivos PDF'));
    }
};

// Configuración de Multer
const subirArchivo = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

module.exports = subirArchivo;
