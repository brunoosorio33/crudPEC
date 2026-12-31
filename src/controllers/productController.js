
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import Product from "../models/Product.js";

// Busca productos tanto por _id String como por _id ObjectId.
const buildIdQuery = (id) => {
  const conditions = [
    { _id: id },
    { id: id },
  ];

  if (/^[a-fA-F0-9]{24}$/.test(id)) {
    conditions.push({
      _id: new mongoose.Types.ObjectId(id),
    });
  }

  return { $or: conditions };
};

// LISTAR PRODUCTOS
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

    const products = await Product.collection
      .find(filters)
      .sort({ fecha_creacion: -1 })
      .toArray();

    return res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    return next(error);
  }
};

// OBTENER UN PRODUCTO
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.collection.findOne(
      buildIdQuery(req.params.id)
    );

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

// CREAR PRODUCTO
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

    const newProduct = await Product.collection.insertOne({
      ...productData,
      id: randomUUID(),
      imagen: productData.imagen || "",
      notas_cata: productData.notas_cata || [],
      disponible: productData.disponible ?? true,
      fecha_creacion: new Date(),
    });

    const createdProduct = await Product.collection.findOne({
      _id: newProduct.insertedId,
    });

    return res.status(201).json({
      success: true,
      message: "Producto creado correctamente",
      data: createdProduct,
    });
  } catch (error) {
    return next(error);
  }
};

// ACTUALIZAR PRODUCTO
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

    const query = buildIdQuery(req.params.id);

    const result = await Product.collection.updateOne(
      query,
      { $set: updatedData }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Producto no encontrado",
      });
    }

    const updatedProduct = await Product.collection.findOne(query);

    return res.status(200).json({
      success: true,
      message: "Producto actualizado correctamente",
      data: updatedProduct,
    });
  } catch (error) {
    return next(error);
  }
};

// ELIMINAR PRODUCTO
const deleteProduct = async (req, res, next) => {
  try {
    const query = buildIdQuery(req.params.id);

    const deletedProduct = await Product.collection.findOne(query);

    if (!deletedProduct) {
      return res.status(404).json({
        success: false,
        message: "Producto no encontrado",
      });
    }

    await Product.collection.deleteOne(query);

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
