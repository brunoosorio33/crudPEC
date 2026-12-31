
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
    },

    id: {
      type: String,
      required: true,
    },

    nombre: {
      type: String,
      trim: true,
      default: "",
    },

    apellidos: {
      type: String,
      trim: true,
      default: "",
    },

    email: {
      type: String,
      required: [true, "El email es obligatorio"],
      unique: true,
      lowercase: true,
      trim: true,
    },

   password_hash: {
   type: String,
   required: [true, "La contraseña es obligatoria"],
   select: false,
    },

    telefono: {
      type: String,
      trim: true,
      default: "",
    },

    direccion_envio: {
      type: String,
      trim: true,
      default: "",
    },

    fecha_registro: {
      date: {
        type: Date,
        required: true,
        default: Date.now,
      },
    },

    active: {
      type: Boolean,
      default: true,
    },

    role: {
      type: String,
      default: "cliente",
    },
  },
  {
    id: false,
    versionKey: false,
    collection: "users",
  }
);

const User = mongoose.model("User", userSchema);

export default User;
