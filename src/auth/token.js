import jwt from "jsonwebtoken";

// sign access token
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
const ACCESS_TOKEN_EXPIRY = process.env.ACCESS_TOKEN_EXPIRY || "1h";
const REFRESH_TOKEN_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY || "15d";

// sign access token
export const signAccessToken = (payload) => {
    console.log("Signing access token with payload:", payload);
    return jwt.sign(payload, ACCESS_TOKEN_SECRET, {
        expiresIn: ACCESS_TOKEN_EXPIRY,
    });
};

// sign refresh token
export const signRefreshToken = (payload) => {
    console.log("Signing access token with payload:", payload);
    return jwt.sign(payload, REFRESH_TOKEN_SECRET, {
        expiresIn: REFRESH_TOKEN_EXPIRY,
    });
};

// verify access token
export const verifyAccessToken = (token) => {
    return new Promise((resolve, reject) => {
        jwt.verify(token, ACCESS_TOKEN_SECRET, (err, payload) => {
            if (err) {
                return reject(err);
            }
            resolve(payload);
        });
    });
};

// verify refresh token
export const verifyRefreshToken = (token) => {
    return new Promise((resolve, reject) => {
        jwt.verify(token, REFRESH_TOKEN_SECRET, (err, payload) => {
            if (err) {
                return reject(err);
            }
            resolve(payload);
        });
    });
};

// decode access token
export const decodeAccessToken = (token) => {
    return jwt.decode(token);
};

// decode refresh token
export const decodeRefreshToken = (token) => {
    return jwt.decode(token);
};
