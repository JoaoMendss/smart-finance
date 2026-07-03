import mongoose from 'mongoose';

// Uma conversa por usuário com o assistente de IA
const chatSchema = new mongoose.Schema(
  {
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    mensagens: [
      {
        papel: { type: String, enum: ['usuario', 'assistente'], required: true },
        conteudo: { type: String, required: true },
        em: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Chat', chatSchema);
