import express from "express";
import { getSalaryFromAPI } from "../controllers/salaryController.js";

const router = express.Router();

router.get("/salary", getSalaryFromAPI);

export default router;
