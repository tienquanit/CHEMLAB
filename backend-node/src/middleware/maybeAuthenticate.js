const jwt = require('jsonwebtoken');
const prisma = require('../prisma');

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-me-in-production';

const maybeAuthenticate = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            return next();
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await prisma.user.findUnique({
            where: { id: decoded.id }
        });

        if (user) {
            req.user = user;
            req.token = token;
        }
        next();
    } catch (error) {
        // If token is invalid, just proceed as guest
        next();
    }
};

module.exports = maybeAuthenticate;
