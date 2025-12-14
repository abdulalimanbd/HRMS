const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// লগিন ফাংশন
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // ১. ইমেইল এবং পাসওয়ার্ড আছে কি না চেক করা
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and Password are required' });
    }

    // ২. ডাটাবেসে ইউজার খোঁজা
    const user = await db('users').where({ email }).first();

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // ৩. পাসওয়ার্ড সঠিক কি না যাচাই করা
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // ৪. যদি ইউজার অ্যাক্টিভ না থাকে
    if (!user.is_active) {
      return res.status(403).json({ message: 'Your account is disabled' });
    }

    // ৫. টোকেন তৈরি করা (JWT)
    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    // ৬. রেসপন্স পাঠানো (পাসওয়ার্ড ছাড়া)
    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during login' });
  }
};