// index.js
import connectDB, { closeDB } from './src/database.js';
import app from './src/app.js';

const PORT = process.env.PORT || 3000;

// Inicialização
async function main() {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Servidor rodando e escutando na porta HTTP http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Falha ao iniciar a aplicação:", error);
        process.exit(1);
    }
}

// Encerramento
process.on('SIGINT', async () => {
        await closeDB();
        console.log('\nConexão com o banco fechada e servidor Express encerrado.');
        process.exit(0);
});

main();
