import { body, validationResult } from "express-validator";

// Runs after any validator chain; returns 400 with details if validation failed
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

export const adminLoginRules = [
  body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

export const studentLoginRules = [
  body("usn").trim().notEmpty().withMessage("USN / Student ID is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

export const studentCreateRules = [
  body("usn").trim().notEmpty().withMessage("USN is required"),
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required").normalizeEmail(),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  body("department").trim().notEmpty().withMessage("Department is required"),
  body("yearSemester").trim().notEmpty().withMessage("Year/Semester is required"),
];

export const candidateCreateRules = [
  body("election").isMongoId().withMessage("Valid election ID is required"),
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("department").trim().notEmpty().withMessage("Department is required"),
  body("yearSemester").trim().notEmpty().withMessage("Year/Semester is required"),
  body("position").trim().notEmpty().withMessage("Position is required"),
  body("manifesto").trim().notEmpty().withMessage("Manifesto is required")
    .isLength({ max: 3000 }).withMessage("Manifesto must be under 3000 characters"),
  body("contactEmail").optional({ checkFalsy: true }).isEmail().withMessage("Invalid contact email"),
];

export const electionCreateRules = [
  body("title").trim().notEmpty().withMessage("Election title is required"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("startDate").isISO8601().withMessage("Valid start date is required"),
  body("endDate").isISO8601().withMessage("Valid end date is required"),
];

export const voteRules = [
  body("electionId").isMongoId().withMessage("Valid election ID is required"),
  body("candidateId").isMongoId().withMessage("Valid candidate ID is required"),
];

export const changePasswordRules = [
  body("currentPassword").notEmpty().withMessage("Current password is required"),
  body("newPassword").isLength({ min: 6 }).withMessage("New password must be at least 6 characters"),
];
