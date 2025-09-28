import express from "express";
import cors from "cors";
import session from "express-session";
import passport from "passport";
import holidaysRouter from "./routes/holidays.js";
import notesRouter from "./routes/notes.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use(session({ secret: "keyboard cat", resave: false, saveUninitialized: true }));
app.use(passport.initialize());
app.use(passport.session());

app.use("/holidays", holidaysRouter);
app.use("/notes", notesRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
