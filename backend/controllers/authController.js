const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const generateToken = (user) => {
    return jwt.sign(
        { id: user.id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );
};

const authController = {
    async register(req, res) {
        try {
            const { username, email, password } = req.body;

            // Validate inputs
            if (!username || !email || !password) {
                return res.status(400).json({ error: 'Username, email, and password are required.' });
            }

            if (username.length < 3 || username.length > 50) {
                return res.status(400).json({ error: 'Username must be between 3 and 50 characters.' });
            }

            if (password.length < 6) {
                return res.status(400).json({ error: 'Password must be at least 6 characters.' });
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                return res.status(400).json({ error: 'Invalid email format.' });
            }

            // Check duplicates
            const existingEmail = await userModel.findByEmail(email);
            if (existingEmail) {
                return res.status(409).json({ error: 'Email already registered.' });
            }

            const existingUsername = await userModel.findByUsername(username);
            if (existingUsername) {
                return res.status(409).json({ error: 'Username already taken.' });
            }

            // Hash password and create user
            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(password, salt);

            const user = await userModel.create(username, email, passwordHash);
            const token = generateToken(user);

            res.status(201).json({
                message: 'User registered successfully.',
                token,
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email
                }
            });
        } catch (error) {
            console.error('Register error:', error);
            res.status(500).json({ error: 'Internal server error.' });
        }
    },

    async login(req, res) {
        try {
            const { email, password } = req.body;

            // Validate inputs
            if (!email || !password) {
                return res.status(400).json({ error: 'Email and password are required.' });
            }

            // Find user
            const user = await userModel.findByEmail(email);
            if (!user) {
                return res.status(401).json({ error: 'Invalid email or password.' });
            }

            // Compare password
            const isMatch = await bcrypt.compare(password, user.password_hash);
            if (!isMatch) {
                return res.status(401).json({ error: 'Invalid email or password.' });
            }

            const token = generateToken(user);

            res.json({
                message: 'Login successful.',
                token,
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email
                }
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ error: 'Internal server error.' });
        }
    },

    async getMe(req, res) {
        try {
            const user = await userModel.getProfile(req.user.id, req.user.id);
            if (!user) {
                return res.status(404).json({ error: 'User not found.' });
            }
            res.json({ user });
        } catch (error) {
            console.error('GetMe error:', error);
            res.status(500).json({ error: 'Internal server error.' });
        }
    }
};

module.exports = authController;
