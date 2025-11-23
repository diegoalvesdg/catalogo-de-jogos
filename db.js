import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
host: 'localhost',
user: 'root',
password: '',
database: 'crud_games'
});

try {
const conn = await pool.getConnection();
console.log("MySQL conectado com sucesso!");
conn.release();
} catch (err) {
console.error("Erro ao conectar ao MySQL:", err);
}