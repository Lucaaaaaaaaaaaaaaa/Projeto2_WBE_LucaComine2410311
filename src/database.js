// src/database.js
import { MongoClient } from 'mongodb';
import { logError } from './logger.js';

const uri = "mongodb://127.0.0.1:27017";
const client = new MongoClient(uri);

let db;

// Conecta ao banco
async function connectDB() {
    if (db) return db;
    try {
        await client.connect();
        db = client.db('ecommerce_db');
        console.log("Conectado ao MongoDB com sucesso!");
        return db;
    } catch (error) {
        console.error("Não foi possível conectar ao MongoDB.", error);
        await logError(error);
        throw error;
    }
}

// Fecha a conexão
export async function closeDB() {
    return client.close();
}

export default connectDB;
