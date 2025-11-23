import express from 'express';
import { engine } from 'express-handlebars';
import { pool } from './db.js';
import bodyParser from 'body-parser';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use(express.static(path.join(__dirname, 'public')));

app.engine('handlebars', engine({ defaultLayout: 'main' }));
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

app.get('/', async (req, res) => {
    const [games] = await pool.query("SELECT * FROM games");
    res.render('games', { games });
});

app.get('/add', (req, res) => {
    res.render('addGame');
});

app.post('/add', async (req, res) => {
    const { nome, genero, preco } = req.body;
    await pool.query(
        "INSERT INTO games (nome, genero, preco) VALUES (?, ?, ?)",
        [nome, genero, preco]
    );
    res.redirect('/');
});

app.get('/edit/:id', async (req, res) => {
    const { id } = req.params;
    const [[game]] = await pool.query("SELECT * FROM games WHERE id = ?", [id]);
    res.render('editGame', { game });
});

app.post('/edit/:id', async (req, res) => {
    const { id } = req.params;
    const { nome, genero, preco } = req.body;

    await pool.query(
        "UPDATE games SET nome = ?, genero = ?, preco = ? WHERE id = ?",
        [nome, genero, preco, id]
    );

    res.redirect('/');
});

app.get('/delete/:id', async (req, res) => {
    const { id } = req.params;
    await pool.query("DELETE FROM games WHERE id = ?", [id]);
    res.redirect('/');
});

app.post("/toggle-jogado/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const [game] = await pool.query("SELECT jogado FROM games WHERE id = ?", [id]);

        if (game.length === 0) {
            return res.send("Jogo não encontrado");
        }
        const novoValor = game[0].jogado === 1 ? 0 : 1;
        await pool.query("UPDATE games SET jogado = ? WHERE id = ?", [novoValor, id]);
        res.redirect("/");
    } catch (err) {
        console.log(err);
        res.send("Erro ao alterar status de jogado");
    }
});

app.get('/search', async (req, res) => {
  const { nome } = req.query;

  const sql = "SELECT * FROM games WHERE nome LIKE ?";
  const params = [`%${nome || ''}%`];

  const [games] = await pool.query(sql, params);
  res.render('games', { games, nome });
});

app.listen(3000, () => console.log("Servidor rodando em http://localhost:3000"));