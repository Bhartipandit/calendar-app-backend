import express from "express";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import fetch from "node-fetch"; // ✅ now works with ESM
import dotenv from "dotenv";
import session from "express-session";
dotenv.config();
const router = express.Router();
// Configure session middleware
router.use(session({
    secret: process.env.SESSION_SECRET || "secret",
    resave: false,
    saveUninitialized: false,
}));
// Initialize passport
router.use(passport.initialize());
router.use(passport.session());
// Serialize user into session
passport.serializeUser((user, done) => {
    done(null, user);
});
passport.deserializeUser((obj, done) => {
    done(null, obj);
});
// Google OAuth strategy
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "/auth/google/callback",
    scope: [
        "openid",
        "email",
        "profile",
        "https://www.googleapis.com/auth/calendar.readonly",
        "https://www.googleapis.com/auth/calendar.events",
    ],
    // Remove accessType & prompt from here
    passReqToCallback: false,
}, async (accessToken, refreshToken, profile, done) => {
    const user = {
        profile,
        accessToken,
        refreshToken,
        accessTokenExpires: Date.now() + 3600 * 1000,
    };
    return done(null, user);
}));
// Routes
router.get("/google", passport.authenticate("google", {
    accessType: "offline", // specify here
    prompt: "consent", // specify here
}));
router.get("/google/callback", passport.authenticate("google", { failureRedirect: "/auth/failure" }), (req, res) => {
    // Successful login
    res.redirect("/dashboard");
});
// Refresh access token function
async function refreshAccessToken(refreshToken) {
    const url = "https://oauth2.googleapis.com/token";
    const params = new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        grant_type: "refresh_token",
        refresh_token: refreshToken,
    });
    const response = await fetch(url, { method: "POST", body: params });
    // Type assertion
    const data = (await response.json());
    if (!response.ok)
        throw data;
    return {
        accessToken: data.access_token,
        accessTokenExpires: Date.now() + data.expires_in * 1000,
        refreshToken: data.refresh_token ?? refreshToken,
    };
}
export { refreshAccessToken };
export default router;
