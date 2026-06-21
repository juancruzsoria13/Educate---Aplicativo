import jwt from 'jsonwebtoken';

/**
 * Middleware de autenticación
 * Decodifica el JWT del header Authorization y extrae la información del usuario
 * Adjunta la información del usuario a req.user para uso en las rutas
 */
export const authenticate = (req, res, next) => {
  try {
    // 1. Obtener el token del header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'Token de autenticación no proporcionado'
      });
    }

    // 2. Verificar que el formato sea "Bearer <token>"
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({
        success: false,
        message: 'Formato de token inválido. Debe ser: Bearer <token>'
      });
    }

    const token = parts[1];

    // 3. Verificar y decodificar el token
    const jwtSecret = process.env.JWT_SECRET || 'mi-clave-secreta-jwt';
    
    try {
      const decoded = jwt.verify(token, jwtSecret);
      
      // 4. Adjuntar la información del usuario al request
      req.user = {
        userId: decoded.userId,
        email: decoded.email,
        name: decoded.name,
        role: decoded.role
      };

      // 5. Continuar con el siguiente middleware o controlador
      next();
    } catch (error) {
      // El token es inválido o ha expirado
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token expirado. Por favor, inicia sesión nuevamente'
        });
      } else if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          message: 'Token inválido'
        });
      } else {
        return res.status(401).json({
          success: false,
          message: 'Error al verificar el token'
        });
      }
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error en el middleware de autenticación'
    });
  }
};

/**
 * Middleware de autorización
 * Verifica que el usuario tenga uno de los roles permitidos
 * Debe usarse después del middleware authenticate
 * 
 * @param {...string} allowedRoles - Roles permitidos para acceder a la ruta
 * @returns {Function} Middleware de Express
 */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      // Verificar que el middleware authenticate se haya ejecutado primero
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Usuario no autenticado'
        });
      }

      // Verificar que el usuario tenga uno de los roles permitidos
      const userRole = req.user.role;

      if (!allowedRoles.includes(userRole)) {
        return res.status(403).json({
          success: false,
          message: `Acceso denegado. Se requieren los siguientes roles: ${allowedRoles.join(', ')}`
        });
      }

      // Si el usuario tiene un rol permitido, continuar
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Error en el middleware de autorización'
      });
    }
  };
};

