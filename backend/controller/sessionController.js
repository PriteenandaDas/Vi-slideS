import sessionModel from "../models/sessionModel.js";

//Generate unique code
const generateUniqueCode = async () => {
  let code;
  let exists = true;

  while (exists) {
    code = Math.floor(100000 + Math.random() * 900000).toString();
    const session = await sessionModel.findOne({ code });
    if (!session) exists = false;
  }

  return code;
};

//Create Session (Teacher)
export const createSession = async (req, res) => {
  try {
    const { id, role } = req.user;
    const { topic, description } = req.body;

    if (role !== "teacher") {
      return res.json({ success: false, message: "Only teachers can create sessions" });
    }

    if (!topic) {
      return res.json({ success: false, message: "Topic is required" });
    }

    const code = await generateUniqueCode();

    const session = new sessionModel({
      teacherId: id,
      code,
      topic,
      description,
      status: "waiting",
    });

    await session.save();

    return res.json({
      success: true,
      message: "Session created",
      session,
    });

  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

//Join Session (Student)
export const joinSession = async (req, res) => {
  try {
    const { role } = req.user;
    const { code } = req.body;

    if (role !== "student") {
      return res.json({ success: false, message: "Only students can join" });
    }

    if (!code) {
      return res.json({ success: false, message: "Session code required" });
    }

    const session = await sessionModel.findOne({ code });

    if (!session) {
      return res.json({ success: false, message: "Invalid session code" });
    }

    if (session.status === "ended") {
      return res.json({ success: false, message: "Session has ended" });
    }

    return res.json({
      success: true,
      message: "Joined successfully",
      session,
    });

  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

//Start Session
export const startSession = async (req, res) => {
  try {
    const { id, role } = req.user;
    const { sessionId } = req.params;

    if (role !== "teacher") {
      return res.json({ success: false, message: "Only teachers allowed" });
    }

    const session = await sessionModel.findById(sessionId);

    if (!session) {
      return res.json({ success: false, message: "Session not found" });
    }

    if (session.teacherId.toString() !== id) {
      return res.json({ success: false, message: "Unauthorized" });
    }

    session.status = "active";
    await session.save();

    return res.json({
      success: true,
      message: "Session started",
      session,
    });

  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

//End Session
export const endSession = async (req, res) => {
  try {
    const { id, role } = req.user;
    const { sessionId } = req.params;

    if (role !== "teacher") {
      return res.json({ success: false, message: "Only teachers allowed" });
    }

    const session = await sessionModel.findById(sessionId);

    if (!session) {
      return res.json({ success: false, message: "Session not found" });
    }

    if (session.teacherId.toString() !== id) {
      return res.json({ success: false, message: "Unauthorized" });
    }

    session.status = "ended";
    await session.save();

    return res.json({
      success: true,
      message: "Session ended",
      session,
    });

  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

//Get Teacher Sessions
export const getTeacherSessions = async (req, res) => {
  try {
    const { id, role } = req.user;

    if (role !== "teacher") {
      return res.json({ success: false, message: "Access denied" });
    }

    const sessions = await sessionModel.find({ teacherId: id });

    return res.json({
      success: true,
      sessions,
    });

  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

//Get Session by Code
export const getSessionByCode = async (req, res) => {
  try {
    const { code } = req.params;

    const session = await sessionModel.findOne({ code });

    if (!session) {
      return res.json({ success: false, message: "Session not found" });
    }

    return res.json({
      success: true,
      session,
    });

  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};