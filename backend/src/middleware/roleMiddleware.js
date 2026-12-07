/**
 * Role-Based Access Control (RBAC) Middleware
 * @param  {...string} allowedRoles - List of authorized roles (e.g. 'SUPER_ADMIN', 'ADMIN', 'EDITOR', 'SUPPORT')
 */
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized. Please login.' });
    }

    // SUPER_ADMIN has access to everything
    if (req.user.role === 'SUPER_ADMIN') {
      return next();
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Forbidden. Role '${req.user.role}' is not authorized to access this resource.`,
      });
    }

    next();
  };
}

module.exports = { authorizeRoles };
