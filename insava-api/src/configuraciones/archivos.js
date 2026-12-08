const multer = require('multer');
const { LIMITE_ARCHIVO } = require('../utilerias/formatosArchivo');

module.exports = multer({
    storage: multer.memoryStorage(),
    defParamCharset: 'utf8',
    limits: { fileSize: LIMITE_ARCHIVO + 1, files: 1, fields: 1, fieldSize: 1024 }
});
