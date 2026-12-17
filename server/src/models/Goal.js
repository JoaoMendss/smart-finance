import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema(
  {
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    nome: { type: String, required: true, trim: true, maxlength: 60 },
    icone: { type: String, default: 'alvo' },
    valorAlvo: { type: Number, required: true, min: 0.01 },
    valorAtual: { type: Number, default: 0, min: 0 },
    prazo: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model('Goal', goalSchema);
