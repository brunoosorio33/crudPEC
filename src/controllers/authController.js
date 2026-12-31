
import User from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

// Generar token JWT
const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET no está configurado.");
  }

  return jwt.sign(
    {
      id: user._id,
      role: user.role || "cliente",
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

// REGISTRO
const register = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    // Validar campos
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "El email y la contraseña son obligatorios.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "El formato del email no es válido.",
      });
    }

    // Validar contraseña
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "La contraseña debe tener al menos 8 caracteres.",
      });
    }

    // Comprobar si el usuario existe
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Este email ya está registrado.",
      });
    }

    // Encriptar contraseña
    const passwordHash = await bcrypt.hash(password, 12);

    // Generar identificador
    const userId = randomUUID();

    // Crear usuario
    const newUser = await User.create({
      _id: userId,
      id: userId,
      email: normalizedEmail,
      password_hash: passwordHash,
      fecha_registro: {
        date: new Date(),
      },
      active: true,
      role: "cliente",
    });

    // Generar token
    const token = generateToken(newUser);

    return res.status(201).json({
      success: true,
      message: "Cuenta creada correctamente.",
      token,
      user: {
        id: newUser._id,
        email: newUser.email,
        role: newUser.role,
      },
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Este email ya está registrado.",
      });
    }

    return next(error);
  }
};

// INICIO DE SESIÓN
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    // Validar campos
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "El email y la contraseña son obligatorios.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Buscar usuario activo
    const user = await User.findOne({
      email: normalizedEmail,
      active: true,
    }).select("+password_hash");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Email o contraseña incorrectos.",
      });
    }

    // Comprobar contraseña
    const passwordCorrect = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Email o contraseña incorrectos.",
      });
    }

    // Generar token
    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Inicio de sesión correcto.",
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role || "cliente",
      },
    });

  } catch (error) {
    return next(error);
  }
};

export { register, login };
