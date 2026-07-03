import mongoose from 'mongoose';
import dns from 'dns';

dns.setServers(['8.8.8.8', '8.8.4.4']);

export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smart-finance';
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log('✓ MongoDB conectado');
  } catch (err) {
    console.error('✗ Falha ao conectar no MongoDB:', err.message);
    console.error('  Verifique se o MongoDB está rodando ou configure MONGODB_URI no arquivo .env');
    // Não derruba o servidor: permite testar rotas que não dependem do banco
  }
}
