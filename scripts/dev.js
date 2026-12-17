import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../', import.meta.url));
process.chdir(raiz);

if (!existsSync('server/node_modules/dotenv') || !existsSync('client/node_modules/vite')) {
  console.error('Instale as dependências com npm ci --prefix server e npm ci --prefix client.');
  process.exit(1);
}

if (!existsSync('server/.env')) {
  const exemplo = readFileSync('server/.env.example', 'utf8');
  const segredo = randomBytes(48).toString('hex');
  writeFileSync('server/.env', exemplo.replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${segredo}`), { flag: 'wx' });
}

await import('../server/src/config/env.js');

const processos = [];
function executar(programa, argumentos, cwd = raiz) {
  const filho = spawn(programa, argumentos, { cwd, stdio: 'inherit', windowsHide: true });
  processos.push(filho);
  filho.on('error', (erro) => {
    console.error(erro.message);
    encerrar(1);
  });
  filho.on('exit', (codigo) => encerrar(codigo ?? 0));
}

let encerrando = false;
function encerrar(codigo) {
  if (encerrando) return;
  encerrando = true;
  process.exitCode = codigo;
  for (const filho of processos) {
    if (filho.exitCode === null && filho.signalCode === null) filho.kill();
  }
}
process.on('SIGINT', () => encerrar(0));
process.on('SIGTERM', () => encerrar(0));

const mongoLocal = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smart-finance';
if (existsSync('.local/mongod.exe') && /^mongodb:\/\/(127\.0\.0\.1|localhost):27017\//.test(mongoLocal)) {
  const ativo = await new Promise((resolve) => {
    const socket = connect(27017, '127.0.0.1');
    socket.once('connect', () => { socket.destroy(); resolve(true); });
    socket.once('error', () => resolve(false));
  });
  if (!ativo) {
    mkdirSync('.local/data', { recursive: true });
    executar(fileURLToPath(new URL('../.local/mongod.exe', import.meta.url)), [
      '--dbpath', '.local/data', '--bind_ip', '127.0.0.1', '--port', '27017',
      '--logpath', '.local/mongod.log', '--logappend',
    ]);
  }
}

executar(process.execPath, ['src/index.js'], new URL('../server/', import.meta.url));
executar(process.execPath, ['node_modules/vite/bin/vite.js', '--strictPort'], new URL('../client/', import.meta.url));
