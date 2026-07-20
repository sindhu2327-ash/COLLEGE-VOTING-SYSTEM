import jwt from "jsonwebtoken";

/**
 * Signs a JWT embedding the user's id and role.
 * Role is what `authorize()` middleware checks against.
 */
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

export default generateToken;
