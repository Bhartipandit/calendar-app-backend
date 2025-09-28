import express from "express";
import path from "path";
import fs from "fs";
const router = express.Router();
// GET /holidays/:state
router.get("/:state", (req, res) => {
    const { state } = req.params;
    if (!state) {
        return res.status(400).json({ error: "State code required" });
    }
    try {
        const filePath = path.join(process.cwd(), "data", `${state}.json`);
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: "No data found for state" });
        }
        const fileData = fs.readFileSync(filePath, "utf-8");
        const holidays = JSON.parse(fileData);
        res.status(200).json(holidays);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});
export default router;
