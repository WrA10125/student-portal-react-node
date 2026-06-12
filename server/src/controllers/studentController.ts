import { Request, Response } from 'express';
import { Student } from '../models/Student';
import { encryptL2, decryptL2 } from '../utils/crypto';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'server_jwt_token_secret_key_1234567890';

/**
 * Register a new student
 * Route: POST /api/register
 */
export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, phone, dob, gender, address, course, password } = req.body;

    if (!name || !email || !phone || !dob || !gender || !address || !course || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Encrypt search-critical field (email) to check for duplicate
    const emailL2 = encryptL2(email);
    const existingStudent = await Student.findOne({ email: emailL2 });
    if (existingStudent) {
      return res.status(400).json({ error: 'Student with this email already exists' });
    }

    // Apply Level 2 encryption to all incoming Level 1 encrypted fields
    const newStudent = new Student({
      name: encryptL2(name),
      email: emailL2,
      phone: encryptL2(phone),
      dob: encryptL2(dob),
      gender: encryptL2(gender),
      address: encryptL2(address),
      course: encryptL2(course),
      password: encryptL2(password)
    });

    await newStudent.save();
    return res.status(201).json({ message: 'Student registered successfully' });
  } catch (error: any) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'Server error during registration' });
  }
};

/**
 * Login student
 * Route: POST /api/login
 */
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body; // Incoming credentials are Level 1 encrypted

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Encrypt input email to match the stored double-encrypted email
    const emailL2 = encryptL2(email);
    const student = await Student.findOne({ email: emailL2 });

    if (!student) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Decrypt password by one level (L2 -> L1) to compare with incoming L1 password
    const passwordL1 = decryptL2(student.password);
    if (passwordL1 !== password) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: student._id, email: email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Decrypt student info back to Level 1 to send to client
    return res.status(200).json({
      message: 'Login successful',
      token,
      student: {
        id: student._id,
        name: decryptL2(student.name),
        email: email, // this is already L1 encrypted
        phone: decryptL2(student.phone),
        dob: decryptL2(student.dob),
        gender: decryptL2(student.gender),
        address: decryptL2(student.address),
        course: decryptL2(student.course)
      }
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Server error during login' });
  }
};

/**
 * Get all students
 * Route: GET /api/students
 */
export const getAllStudents = async (req: Request, res: Response) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });

    // Decrypt all students by one level (L2 -> L1) before sending to client
    const decryptedStudents = students.map(student => ({
      id: student._id,
      name: decryptL2(student.name),
      email: decryptL2(student.email),
      phone: decryptL2(student.phone),
      dob: decryptL2(student.dob),
      gender: decryptL2(student.gender),
      address: decryptL2(student.address),
      course: decryptL2(student.course),
      createdAt: student.createdAt,
      updatedAt: student.updatedAt
    }));

    return res.status(200).json(decryptedStudents);
  } catch (error: any) {
    console.error('Fetch students error:', error);
    return res.status(500).json({ error: 'Server error fetching student data' });
  }
};

/**
 * Update student
 * Route: PUT /api/student/:id
 */
export const updateStudent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, email, phone, dob, gender, address, course, password } = req.body;

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // If updating email, check for duplicate
    if (email) {
      const emailL2 = encryptL2(email);
      if (emailL2 !== student.email) {
        const emailExists = await Student.findOne({ email: emailL2 });
        if (emailExists) {
          return res.status(400).json({ error: 'Email already in use by another student' });
        }
        student.email = emailL2;
      }
    }

    if (name) student.name = encryptL2(name);
    if (phone) student.phone = encryptL2(phone);
    if (dob) student.dob = encryptL2(dob);
    if (gender) student.gender = encryptL2(gender);
    if (address) student.address = encryptL2(address);
    if (course) student.course = encryptL2(course);
    if (password) student.password = encryptL2(password);

    await student.save();
    return res.status(200).json({ message: 'Student updated successfully' });
  } catch (error: any) {
    console.error('Update student error:', error);
    return res.status(500).json({ error: 'Server error updating student data' });
  }
};

/**
 * Delete student
 * Route: DELETE /api/student/:id
 */
export const deleteStudent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await Student.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Student not found' });
    }
    return res.status(200).json({ message: 'Student deleted successfully' });
  } catch (error: any) {
    console.error('Delete student error:', error);
    return res.status(500).json({ error: 'Server error deleting student' });
  }
};
