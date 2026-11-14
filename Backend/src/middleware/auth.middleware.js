const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.model");

async function authUser(req, res, next) {
    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({ message: "Token not found" });
    }

    const blacklistedToken = await tokenBlacklistModel.findOne({ token });
    if (blacklistedToken) {
        return res.status(401).json({ message: "Token is blacklisted" });
    }

    try {
        req.user = jwt.verify(token, process.env.jwt_secret);
    } catch {
        return res.status(401).json({ message: "Invalid token" });
    }

    return next();
}
module.exports = { authUser };