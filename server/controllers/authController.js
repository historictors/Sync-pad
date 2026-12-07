const crypto = require('crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Document = require('../models/Document');
const Invite = require('../models/Invite');
const User = require('../models/User');
const { sendMail } = require('../config/mailer');
const { createNotification } = require('./notificationController');

function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function buildOtpEmailHtml(name, otp) {
  return `
    <div style="font-family: Arial, sans-serif; background: #FFFBEA; padding: 24px; color: #000000;">
      <div style="max-width: 480px; margin: 0 auto; background: #FFFFFF; border: 3px solid #000000; border-radius: 4px; padding: 24px; box-shadow: 6px 6px 0 #000000;">
        <div style="display: inline-block; background: #FFDE59; border: 3px solid #000000; padding: 6px 14px; font-weight: bold; margin-bottom: 16px;">
          SYNCPAD
        </div>
        <h2 style="margin: 0 0 12px; text-transform: uppercase;">Verify Your Email</h2>
        <p style="margin: 0 0 16px;">Hi ${name || 'there'}, use this 6-digit code to verify your SyncPad account:</p>
        <div style="background: #F7F0E1; border: 3px solid #000000; padding: 14px; text-align: center; font-family: monospace; font-size: 28px; font-weight: bold; letter-spacing: 8px; margin-bottom: 16px;">
          ${otp}
        </div>
        <p style="margin: 0; font-size: 13px; color: #333027;">This code expires in 10 minutes.</p>
      </div>
    </div>
  `;
}

async function generateAndSendOtp(user) {
  const otp = String(crypto.randomInt(100000, 1000000));
  user.otpHash = await bcrypt.hash(otp, 10);
  user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
  user.otpAttempts = 0;
  user.otpSentAt = new Date();
  await user.save();

  await sendMail({
    to: user.email,
    subject: 'Verify your SyncPad email',
    html: buildOtpEmailHtml(user.name, otp),
  });
}

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    let user = await User.findOne({ email: normalizedEmail }).select(
      '+otpHash +otpExpires +otpAttempts +otpSentAt'
    );

    if (user && user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered',
      });
    }

    if (user && !user.isVerified) {
      user.name = name;
      user.password = password;
    } else {
      user = new User({
        name,
        email: normalizedEmail,
        password,
        isVerified: false,
      });
    }

    await generateAndSendOtp(user);

    res.status(201).json({
      success: true,
      message: 'Verification code sent to your email',
      data: {
        email: user.email,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function verifyOtp(req, res, next) {
  try {
    const { email, otp } = req.body;
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanOtp = typeof otp === 'string' ? otp.trim() : String(otp || '').trim();

    if (!normalizedEmail || !cleanOtp) {
      return res.status(400).json({
        success: false,
        message: 'Email and verification code are required',
      });
    }

    const user = await User.findOne({ email: normalizedEmail }).select(
      '+otpHash +otpExpires +otpAttempts +otpSentAt'
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found for this email',
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email is already verified',
      });
    }

    if (user.otpAttempts >= 5) {
      return res.status(400).json({
        success: false,
        message: 'Too many attempts. Request a new code',
      });
    }

    if (!user.otpHash || !user.otpExpires) {
      return res.status(400).json({
        success: false,
        message: 'No verification code found. Request a new code',
      });
    }

    if (Date.now() > new Date(user.otpExpires).getTime()) {
      return res.status(400).json({
        success: false,
        message: 'Verification code expired. Request a new code',
      });
    }

    const isMatch = await bcrypt.compare(cleanOtp, user.otpHash);
    if (!isMatch) {
      user.otpAttempts += 1;
      await user.save();

      if (user.otpAttempts >= 5) {
        return res.status(400).json({
          success: false,
          message: 'Too many attempts. Request a new code',
        });
      }

      const attemptsLeft = 5 - user.otpAttempts;
      return res.status(400).json({
        success: false,
        message: `Wrong code. ${attemptsLeft} ${attemptsLeft === 1 ? 'attempt' : 'attempts'} left`,
      });
    }

    user.isVerified = true;
    user.otpHash = undefined;
    user.otpExpires = undefined;
    user.otpAttempts = 0;
    user.otpSentAt = undefined;
    await user.save();

    const pendingInvites = await Invite.find({ email: user.email });
    for (const invite of pendingInvites) {
      const doc = await Document.findById(invite.document);
      if (!doc || doc.owner.toString() === user._id.toString()) continue;
      const existing = doc.collaborators.find(
        (c) => c.user.toString() === user._id.toString()
      );
      const roleLabel = invite.role === 'editor' ? 'Editor' : 'Viewer';
      if (existing) {
        if (existing.role === 'viewer' && invite.role === 'editor') {
          existing.role = 'editor';
          await doc.save();
          await createNotification(
            doc.owner,
            'joined',
            `${user.name} joined '${doc.title}' as ${roleLabel}`,
            doc._id
          );
        }
      } else {
        doc.collaborators.push({ user: user._id, role: invite.role });
        await doc.save();
        await createNotification(
          doc.owner,
          'joined',
          `${user.name} joined '${doc.title}' as ${roleLabel}`,
          doc._id
        );
      }
    }
    if (pendingInvites.length > 0) {
      await Invite.deleteMany({ email: user.email });
    }

    const token = signToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Email verified successfully',
      data: {
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

async function resendOtp(req, res, next) {
  try {
    const normalizedEmail =
      typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';

    if (!normalizedEmail) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      });
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+otpSentAt');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found for this email',
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email is already verified',
      });
    }

    if (user.otpSentAt) {
      const elapsedSec = Math.floor((Date.now() - new Date(user.otpSentAt).getTime()) / 1000);
      if (elapsedSec < 60) {
        const waitSec = 60 - elapsedSec;
        return res.status(429).json({
          success: false,
          message: `Please wait ${waitSec} seconds`,
        });
      }
    }

    await generateAndSendOtp(user);

    res.status(200).json({
      success: true,
      message: 'Verification code sent',
      data: {
        email: user.email,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        code: 'EMAIL_NOT_VERIFIED',
        message: 'Please verify your email',
      });
    }

    const token = signToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

function getMe(req, res) {
  res.status(200).json({
    success: true,
    message: 'User profile fetched',
    data: {
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
      },
    },
  });
}

module.exports = { register, verifyOtp, resendOtp, login, getMe };
