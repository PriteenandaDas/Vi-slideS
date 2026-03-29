import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import userModel from "../models/userModel.js";
import transporter from "../config/nodemailer.js";

export const register = async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password || !role) {
    return res.json({ success: false, message: "Missing Details. " });
  }
  if (!["student", "teacher"].includes(role)) {
    return res.json({ success: false, message: "Invalid role" });
  }
  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

  if (!passwordRegex.test(password)) {
    return res.json({
      success: false,
      message:
        "Password must contain uppercase, lowercase, number, special character and be at least 6 characters long",
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    return res.json({
      success: false,
      message: "Invalid email format",
    });
  }

  try {
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.json({ success: false, message: "User already exists." });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new userModel({ name, email, password: hashedPassword, role });
    await user.save();

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      {
        expiresIn: "2h",
      },
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 2 * 60 * 60 * 1000,
    });

    let message = "";

    if (user.role === "teacher") {
      message = `Hello ${name},

Welcome to Vi-SlideS! Your teacher account is ready.

You can now create sessions, guide discussions, and shape learning through student-driven questions.

Best,
The Vi-SlideS Team`;
    } else {
      message = `Hello ${name},

Welcome to Vi-SlideS! Your account is ready.

You can now join sessions, ask questions, and actively shape your learning experience.

Best,
The Vi-SlideS Team`;
    }
    const sendWelcomeEmail = {
      from: process.env.SENDER_EMAIL,
      to: email,
      subject: "Welcome to Vi-SlideS",
      text: message,
    };

    await transporter.sendMail(sendWelcomeEmail);

    return res.json({
      success: true,
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.json({
      success: false,
      message: "Email and password are required",
    });
  }
  try {
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.json({ success: false, message: "Invalid Email." });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.json({ success: false, message: "Invalid Password." });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      {
        expiresIn: "2h",
      },
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 2 * 60 * 60 * 1000,
    });

    return res.json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
    });
    return res.json({ success: true, message: "Logged Out" });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

export const sendVerifyOtp = async (req, res) => {
  const { id } = req.user;

  if (!id) {
    return res.json({ success: false, message: "Missing Details. " });
  }

  try {
    const user = await userModel.findById(id);

    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }

    if (user.isAccountVerified) {
      return res.json({ success: false, message: "Account already Verified." });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    user.verifyOtp = otp;
    user.verifyOtpExpireAt = Date.now() + 5 * 60 * 1000;

    await user.save();

    const sendVerifyEmailOtp = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Verify Your Email - Vi-SlideS",
      text: `Hello ${user.name},

Thank you for registering with Vi-SlideS! To verify your email address, please use the following One-Time Password (OTP):

Your OTP: ${otp}

This code will expire in 5 minutes. Enter it in the website to complete your verification.

If you did not sign up, please ignore this message.

Best,
The Vi-SlideS Team`,
    };

    await transporter.sendMail(sendVerifyEmailOtp);

    return res.json({
      success: true,
      message: "Verification OTP sent on Email",
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const verifyEmail = async (req, res) => {
  const { id } = req.user;
  const { otp } = req.body;
  if (!id || !otp) {
    return res.json({ success: false, message: "Missing Details. " });
  }
  try {
    const user = await userModel.findById(id);
    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }
    if (user.verifyOtp === "" || user.verifyOtp !== otp.toString()) {
      return res.json({ success: false, message: "Invalid Otp" });
    }
    if (user.verifyOtpExpireAt < Date.now()) {
      user.verifyOtp = "";
      user.verifyOtpExpireAt = 0;
      await user.save();
      return res.json({ success: false, message: "OTP Expired" });
    }

    user.isAccountVerified = true;
    user.verifyOtp = "";
    user.verifyOtpExpireAt = 0;

    await user.save();

    return res.json({ success: true, message: "Email Verified Successfully" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const isAuthenticated = async (req, res) => {
  try {
    return res.json({
      success: true,
      message: "User has been successfully verified.",
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const sendResetOtp = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.json({ success: false, message: "Email is required" });
  }

  try {
    const user = await userModel.findOne({ email });

    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    user.resetOtp = otp;
    user.resetOtpExpiresAt = Date.now() + 5 * 60 * 1000;

    await user.save();

    const sendResetPasswordOtp = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Reset Your Password – Vi-SlideS",
      text: `Hello ${user.name},

We received a request to reset your password for Vi-SlideS. To proceed, please use the following One-Time Password (OTP):

Your OTP: ${otp}

This code will expire in 5 minutes. Enter it in the reset form to set a new password.

If you did not request a password reset, please ignore this email.

Best,
The Vi-SlideS Team`,
    };

    await transporter.sendMail(sendResetPasswordOtp);

    return res.json({
      success: true,
      message: "Reset Password OTP sent on Email",
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;
  if (!email || !otp || !newPassword) {
    return res.json({
      success: false,
      message: "Email,otp and new password are required",
    });
  }
  try {
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }
    if (user.resetOtp === "" || user.resetOtp !== otp.toString()) {
      return res.json({ success: false, message: "Invalid Otp" });
    }
    if (user.resetOtpExpiresAt < Date.now()) {
      user.resetOtp = "";
      user.resetOtpExpiresAt = 0;
      await user.save();
      return res.json({ success: false, message: "Otp Expired" });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.resetOtp = "";
    user.resetOtpExpiresAt = 0;

    await user.save();

    return res.json({
      success: true,
      message: "Password has been reset successfully",
    });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

export const getProfile = async (req, res) => {
  try {
    const userId = req.user.id; // comes from auth middleware

    const user = await userModel
      .findById(userId)
      .select(
        "-password -verifyOtp -resetOtp -verifyOtpExpireAt -resetOtpExpiresAt",
      );

    if (!user) {
      return res.json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      user,
    });
  } catch (err) {
    res.json({
      success: false,
      message: err.message,
    });
  }
};
