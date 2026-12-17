import mongoose from 'mongoose';
import { CATEGORIAS } from '../constants.js';

const transactionSchema = new mongoose.Schema(
  {
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tipo: { type: String, enum: ['receita', 'despesa'], required: true },
    descricao: { type: String, required: true, trim: true, maxlength: 120 },
    categoria: { type: String, enum: CATEGORIAS, required: true },
    valor: { type: Number, required: true, min: 0.01 },
    data: { type: Date, required: true, default: Date.now },
    recorrente: { type: Boolean, default: false }, // repete todo mês (lançada automaticamente)
    diaRecorrencia: Number,
    ultimoMesRecorrente: Number,
    origemRecorrente: mongoose.Schema.Types.ObjectId,
    mesRecorrente: Number,
  },
  { timestamps: true }
);

transactionSchema.index({ usuario: 1, data: -1 });
transactionSchema.index(
  { origemRecorrente: 1, mesRecorrente: 1 },
  { unique: true, partialFilterExpression: { mesRecorrente: { $exists: true } } },
);

export default mongoose.model('Transaction', transactionSchema);
