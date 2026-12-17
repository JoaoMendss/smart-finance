import mongoose from 'mongoose';
import dns from 'node:dns';

// Cacheia a conexão entre invocações serverless
let conexao;

export async function connectDB() {
  if (conexao) return conexao;
  if (mongoose.connection.readyState === 1) return;
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smart-finance';
  if (process.env.MONGODB_DNS_SERVERS && uri.startsWith('mongodb+srv://')) {
    dns.setServers(process.env.MONGODB_DNS_SERVERS.split(',').map((s) => s.trim()));
  }
  conexao = mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
    .then(() => Promise.all(Object.values(mongoose.models).map((model) => model.init())))
    .finally(() => { conexao = undefined; });
  return conexao;
}
