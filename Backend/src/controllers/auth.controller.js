const userModel = require("../models/user-model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.model");

const createToken = (user) => {
    if (!process.env.jwt_secret) {
        throw new Error("jwt_secret is not configured");
    }

    return jwt.sign(
        { id: user._id.toString() },
        process.env.jwt_secret,
        { expiresIn: "1d" }
    );
};

const setAuthCookie = (res, token) => {
    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    });
};

const toPublicUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email
});

/**
 * 
 * @route POST /auth/register
 * @desc Register a new user
 * @access Public
 */
async function registerController(req, res) {
    const name = req.body?.name ?? req.body?.username;
    const email = req.body?.email;
    const password = req.body?.password;

    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string" ||
        !name.trim() ||
        !email.trim() ||
        !password
    ) {
        return res.status(400).json({ message: "All fields are required" });
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const userExists = await userModel.findOne({
        $or: [{ name: normalizedName }, { email: normalizedEmail }]
    });
    if (userExists) {
        return res.status(409).json({ message: "Name or email already exists" });
    }

    const hash = await bcrypt.hash(password, 10);
    let user;
    try {
        user = await userModel.create({
            name: normalizedName,
            email: normalizedEmail,
            password: hash
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "Name or email already exists" });
        }
        throw error;
    }

    setAuthCookie(res, createToken(user));
    return res.status(201).json({
        message: "User registered successfully",
        user: toPublicUser(user)
    });
}

async function loginController(req, res) {
    const email = req.body?.email;
    const password = req.body?.password;
    if (typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await userModel.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
        return res.status(400).json({ message: "Invalid email or password" });
    }
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
        return res.status(400).json({ message: "Invalid email or password" });
    }

    setAuthCookie(res, createToken(user));
    return res.status(200).json({
        message: "Login successful",
        user: toPublicUser(user)
    });
}

async function logoutController(req, res) {
    const token = req.cookies?.token;
    if (token) {
        await tokenBlacklistModel.create({ token });
    }
    res.clearCookie("token");
    return res.status(200).json({ message: "Logout successful" });
}

async function getMeController(req, res) {
    const user = await userModel.findById(req.user.id);
    if (!user) {
        return res.status(401).json({ message: "User no longer exists" });
    }
    return res.status(200).json({
        message: "User details fetched successfully",
        user: toPublicUser(user)
    });
}

module.exports = { registerController, loginController, logoutController, getMeController }; 