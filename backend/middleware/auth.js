import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import Student from "../models/Student.js";

/**
 * Verifies the JWT from the Authorization header and attaches the
 * authenticated user + role to req.user. Does not care which role —
 * use `authorize()` after this to restrict by role.
 */
export const protect = async (req, res, next) => {
  try {
    let token;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: "Not authorized, no token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    let user;
    if (decoded.role === "admin" || decoded.role === "superadmin") {
      user = await Admin.findById(decoded.id);
    } else if (decoded.role === "student") {
      user = await Student.findById(decoded.id);
      if (user && !user.isActive) {
        return res.status(403).json({ success: false, message: "Your account has been deactivated" });
      }
    }

    if (!user) {
      return res.status(401).json({ success: false, message: "User no longer exists" });
    }

    req.user = user;
    req.role = decoded.role;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Not authorized, invalid or expired token" });
  }
};

/**
 * Restricts access to specific roles. Use after `protect`.
 * Example: authorize("admin", "superadmin")
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.role}' is not permitted to perform this action`,
      });
    }
    next();
  };
};
