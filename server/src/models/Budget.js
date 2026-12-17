import mongoose from 'mongoose';
import { CATEGORIAS } from '../constants.js';

// Limite mensal de gasto por categoria (o mesmo limite vale para todos os meses)
const budgetSchema = new mongoose.Schema(
  {
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    categoria: { type: String, enum: CATEGORIAS, required: true },
    limite: { type: Number, required: true, min: 0.01 },
  },
  { timestamps: true }
);

budgetSchema.index({ usuario: 1, categoria: 1 }, { unique: true });

export default mongoose.model('Budget', budgetSchema);
