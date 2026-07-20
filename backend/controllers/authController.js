import Admin from "../models/Admin.js";
import Student from "../models/Student.js";
import generateToken from "../utils/generateToken.js";
import asyncHandler from "../middleware/asyncHandler.js";

// @desc    Admin login
// @route   POST /api/auth/admin/login
// @access  Public
export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const admin = await Admin.findOne({ email }).select("+password");
  if (!admin || !(await admin.comparePassword(password))) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }

  admin.lastLogin = new Date();
  await admin.save();

  const token = generateToken(admin._id, admin.role);

  res.json({
    success: true,
    token,
    user: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  });
});

// @desc    Student login
// @route   POST /api/auth/student/login
// @access  Public
export const studentLogin = asyncHandler(async (req, res) => {
  const { usn, password } = req.body;

  const student = await Student.findOne({ usn: usn.toUpperCase() }).select("+password");
  if (!student || !(await student.comparePassword(password))) {
    return res.status(401).json({ success: false, message: "Invalid USN or password" });
  }

  if (!student.isActive) {
    return res.status(403).json({ success: false, message: "Your account has been deactivated. Contact admin." });
  }

  student.lastLogin = new Date();
  await student.save();

  const token = generateToken(student._id, "student");

  res.json({
    success: true,
    token,
    user: {
      id: student._id,
      name: student.name,
      usn: student.usn,
      email: student.email,
      department: student.department,
      yearSemester: student.yearSemester,
      role: "student",
      mustChangePassword: student.mustChangePassword,
    },
  });
});

// @desc    Get currently logged in user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user, role: req.role });
});

// @desc    Change password (admin or student)
// @route   PUT /api/auth/change-password
// @access  Private
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const Model = req.role === "student" ? Student : Admin;

  const user = await Model.findById(req.user._id).select("+password");
  if (!(await user.comparePassword(currentPassword))) {
    return res.status(401).json({ success: false, message: "Current password is incorrect" });
  }

  user.password = newPassword;
  if (req.role === "student") user.mustChangePassword = false;
  await user.save();

  res.json({ success: true, message: "Password updated successfully" });
});
