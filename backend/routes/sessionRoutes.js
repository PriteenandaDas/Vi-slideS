import express from "express";
import userAuth from "../middleware/userAuth.js";

import {
  createSession,
  joinSession,
  startSession,
  endSession,
  getTeacherSessions,
  getSessionByCode,
} from "../controller/sessionController.js";

const sessionRouter = express.Router();

//Create session (Teacher)
sessionRouter.post("/create", userAuth, createSession);

//Join session (Student)
sessionRouter.post("/join", userAuth, joinSession);

//Start session
sessionRouter.post("/start/:sessionId", userAuth, startSession);

//End session
sessionRouter.post("/end/:sessionId", userAuth, endSession);

//Get all sessions of teacher
sessionRouter.get("/teacher-sessions", userAuth, getTeacherSessions);

//Get session by code
sessionRouter.get("/sessions/:code", userAuth, getSessionByCode);

export default sessionRouter;
