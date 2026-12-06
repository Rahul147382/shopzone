
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import axios from "axios";
import User from "../models/User.js";

const router = express.Router();

// BREVO EMAIL FUNCTION
async function sendBrevoEmail(to, subject, htmlContent, textContent) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "ShopZone";

  if (!apiKey || !senderEmail) {
    throw new Error("Brevo API Key or sender email missing in .env");
  }

  const response = await axios.post(
    "https://api.brevo.com/v3/smtp/email",
    {
      sender: {
        name: senderName,
        email: senderEmail,
      },
      to: [{ email: to }],
      subject,
      htmlContent,
      textContent,
    },
    {
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    }
  );

  return response.data;
}

// SIGNUP
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please fill all fields",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Signup successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Signup error:", error.message);

    res.status(500).json({
      message: "Signup failed",
    });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Enter email and password",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    res.status(500).json({
      message: "Login failed",
    });
  }
});

// FORGOT PASSWORD - SEND OTP
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Enter your registered email",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(404).json({
        message: "Email is not registered",
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    const otpHash = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    user.resetOtpHash = otpHash;
    user.resetOtpExpires = new Date(
      Date.now() + 10 * 60 * 1000
    );

    await user.save();

    const htmlContent = `
      <div style="font-family:Arial,sans-serif;padding:25px;color:#222">
        <h2 style="color:#2563eb">ShopZone Password Reset</h2>
        <p>Hello ${user.name},</p>
        <p>Your password reset OTP is:</p>
        <h1 style="letter-spacing:8px;color:#2563eb">${otp}</h1>
        <p>This OTP will expire in 10 minutes.</p>
        <p>If you did not request this, please ignore this email.</p>
        <hr />
        <p style="color:#777">ShopZone Account Security</p>
      </div>
    `;

    const textContent = `
ShopZone Password Reset

Hello ${user.name},

Your password reset OTP is: ${otp}

This OTP will expire in 10 minutes.

If you did not request this, ignore this email.
    `;

    try {
      const emailResult = await sendBrevoEmail(
        user.email,
        "ShopZone Password Reset OTP",
        htmlContent,
        textContent
      );

      console.log("Brevo email sent:", emailResult.messageId);

      res.json({
        message: "OTP sent successfully to your email",
      });
    } catch (emailError) {
      user.resetOtpHash = null;
      user.resetOtpExpires = null;
      await user.save();

      console.error(
        "Brevo email error:",
        emailError.response?.data || emailError.message
      );

      res.status(500).json({
        message:
          emailError.response?.data?.message ||
          "Unable to send OTP. Check Brevo API Key and verified sender.",
      });
    }
  } catch (error) {
    console.error("Forgot password error:", error.message);

    res.status(500).json({
      message: "Forgot password request failed",
    });
  }
});

// RESET PASSWORD
router.post("/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        message: "Please fill all fields",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user || !user.resetOtpHash || !user.resetOtpExpires) {
      return res.status(400).json({
        message: "OTP not found. Request a new OTP.",
      });
    }

    if (user.resetOtpExpires.getTime() < Date.now()) {
      user.resetOtpHash = null;
      user.resetOtpExpires = null;

      await user.save();

      return res.status(400).json({
        message: "OTP expired. Request a new OTP.",
      });
    }

    const enteredOtpHash = crypto
      .createHash("sha256")
      .update(String(otp).trim())
      .digest("hex");

    if (enteredOtpHash !== user.resetOtpHash) {
      return res.status(400).json({
        message: "Incorrect OTP",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);

    user.resetOtpHash = null;
    user.resetOtpExpires = null;

    await user.save();

    res.json({
      message: "Password reset successful. Please login.",
    });
  } catch (error) {
    console.error("Reset password error:", error.message);

    res.status(500).json({
      message: "Password reset failed",
    });
  }
});

export default router;
