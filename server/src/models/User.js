import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    nome: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    senhaHash: { type: String }, // ausente quando a conta foi criada via Google
    googleId: { type: String },
    avatar: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
