import mongoose from 'mongoose';
import dns from 'dns';

dns.setServers(['8.8.8.8', '8.8.4.4']);

// Cacheia a conexão entre invocações serverless
let conectando = false;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) return; // já conectado
  if (conectando) return;                            // conexão em andamento

  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smart-finance';
  conectando = true;
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log('✓ MongoDB conectado');
  } catch (err) {
    console.error('✗ Falha ao conectar no MongoDB:', err.message);
  } finally {
    conectando = false;
  }
}
