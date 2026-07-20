import Student from "../models/Student.js";
import asyncHandler from "../middleware/asyncHandler.js";

// @desc    Get all students (paginated + searchable)
// @route   GET /api/students
// @access  Private/Admin
export const getStudents = asyncHandler(async (req, res) => {
  const { search = "", department = "", page = 1, limit = 20 } = req.query;

  const query = {};
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { usn: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }
  if (department) query.department = department;

  const skip = (Number(page) - 1) * Number(limit);
  const [students, total] = await Promise.all([
    Student.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Student.countDocuments(query),
  ]);

  res.json({
    success: true,
    count: students.length,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    students,
  });
});

// @desc    Get single student
// @route   GET /api/students/:id
// @access  Private/Admin
export const getStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) return res.status(404).json({ success: false, message: "Student not found" });
  res.json({ success: true, student });
});

// @desc    Register a new eligible student
// @route   POST /api/students
// @access  Private/Admin
export const createStudent = asyncHandler(async (req, res) => {
  const { usn, name, email, password, department, yearSemester, phone } = req.body;

  const exists = await Student.findOne({ $or: [{ usn: usn.toUpperCase() }, { email }] });
  if (exists) {
    return res.status(400).json({ success: false, message: "Student with this USN or email already exists" });
  }

  const student = await Student.create({
    usn: usn.toUpperCase(),
    name,
    email,
    password,
    department,
    yearSemester,
    phone,
  });

  res.status(201).json({ success: true, student });
});

// @desc    Bulk register students
// @route   POST /api/students/bulk
// @access  Private/Admin
export const bulkCreateStudents = asyncHandler(async (req, res) => {
  const { students } = req.body; // array of { usn, name, email, password, department, yearSemester }
  if (!Array.isArray(students) || students.length === 0) {
    return res.status(400).json({ success: false, message: "Provide a non-empty array of students" });
  }

  const results = { created: 0, skipped: [], errors: [] };

  for (const s of students) {
    try {
      const exists = await Student.findOne({
        $or: [{ usn: (s.usn || "").toUpperCase() }, { email: s.email }],
      });
      if (exists) {
        results.skipped.push(s.usn);
        continue;
      }
      await Student.create({ ...s, usn: (s.usn || "").toUpperCase() });
      results.created += 1;
    } catch (err) {
      results.errors.push({ usn: s.usn, error: err.message });
    }
  }

  res.status(201).json({ success: true, ...results });
});

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private/Admin
export const updateStudent = asyncHandler(async (req, res) => {
  const { password, ...rest } = req.body;
  const student = await Student.findById(req.params.id);
  if (!student) return res.status(404).json({ success: false, message: "Student not found" });

  Object.assign(student, rest);
  if (password) student.password = password;
  await student.save();

  res.json({ success: true, student });
});

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Private/Admin
export const deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) return res.status(404).json({ success: false, message: "Student not found" });
  res.json({ success: true, message: "Student removed" });
});

// @desc    Toggle student active status
// @route   PATCH /api/students/:id/toggle-active
// @access  Private/Admin
export const toggleStudentActive = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) return res.status(404).json({ success: false, message: "Student not found" });
  student.isActive = !student.isActive;
  await student.save();
  res.json({ success: true, student });
});
