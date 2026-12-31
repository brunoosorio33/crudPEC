
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import Product from "../models/Product.js";

const getAllProducts = async (req, res, next) => {
  try {
    const allowedFilters = {
      nombre: "string",
      descripcion: "string",
      origen: "string",
      tipo_tueste: "string",
      precio: "number",
      formato_gramos: "number",
      stock: "number",
      disponible: "boolean",
    };

    const filters = {};

    for (const [field, value] of Object.entries(req.query)) {
      if (field === "...path") continue;

      if (!allowedFilters[field]) {
        return res.status(400).json({
          success: false,
          message: `Filtro no válido: ${field}`,
        });
      }

      if (allowedFilters[field] === "string") {
        if (typeof value !== "string" || !value.trim()) {
          return res.status(400).json({
            success: false,
            message: `Valor no válido para ${field}`,
          });
        }

        filters[field] = {
          $regex: value.trim(),
          $options: "i",
        };
      }

      if (allowedFilters[field] === "number") {
        const number = Number(value);

        if (value === "" || !Number.isFinite(number)) {
          return res.status(400).json({
            success: false,
            message: `El campo ${field} debe ser un número`,
          });
        }

        filters[field] = number;
      }

      if (allowedFilters[field] === "boolean") {
        if (value !== "true" && value !== "false") {
          return res.status(400).json({
            success: false,
            message: `${field} debe ser true o false`,
          });
        }

        filters[field] = value === "true";
      }
    }

    const products = await Product.find(filters).sort({
      "fecha_creacion.date": -1,
    });

    return res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    return next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const product = await Product.collection.findOne({
      _id: req.params.id,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Producto no encontrado",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    return next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const allowedFields = [
      "nombre",
      "descripcion",
      "imagen",
      "precio",
      "origen",
      "tipo_tueste",
      "formato_gramos",
      "notas_cata",
      "stock",
      "disponible",
    ];

    const productData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        productData[field] = req.body[field];
      }
    }

    const identifier = randomUUID();

    const newProduct = await Product.create({
      ...productData,
      _id: identifier,
      id: identifier,
      fecha_creacion: {
        date: new Date(),
      },
    });

    return res.status(201).json({
      success: true,
      message: "Producto creado correctamente",
      data: newProduct,
    });
  } catch (error) {
    return next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const allowedFields = [
      "nombre",
      "descripcion",
      "imagen",
      "precio",
      "origen",
      "tipo_tueste",
      "formato_gramos",
      "notas_cata",
      "stock",
      "disponible",
    ];

    const updatedData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updatedData[field] = req.body[field];
      }
    }

    if (Object.keys(updatedData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No hay campos válidos para actualizar.",
      });
    }

    const updatedProduct = await Product.collection.findOneAndUpdate(
      { _id: req.params.id },
      { $set: updatedData },
      { returnDocument: "after" }
    );

    if (!updatedProduct) {
      return res.status(404).json({
        success: false,
        message: "Producto no encontrado",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Producto actualizado correctamente",
      data: updatedProduct,
    });
  } catch (error) {
    return next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const deletedProduct = await Product.collection.findOneAndDelete({
      _id: req.params.id,
    });

    if (!deletedProduct) {
      return res.status(404).json({
        success: false,
        message: "Producto no encontrado",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Producto eliminado correctamente",
      data: deletedProduct,
    });
  } catch (error) {
    return next(error);
  }
};

export {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
