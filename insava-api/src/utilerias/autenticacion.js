const obtenerTokenDeRequest = (req) => {
    const authorization = req.headers.authorization || '';
    return authorization.startsWith('Bearer ') ? authorization.slice(7) : null;
};

module.exports = { obtenerTokenDeRequest };
