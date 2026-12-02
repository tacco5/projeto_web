const express = require("express");
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static("public"));

// Produtos iniciais guardados em memória.
let produtos = [
  { id: 1, nome: "Bola de futebol", categoria: "Bolas", quantidade: 10, preco: 89.90 },
  { id: 2, nome: "Camiseta esportiva", categoria: "Roupas", quantidade: 15, preco: 59.90 },
  { id: 3, nome: "Garrafa de água", categoria: "Acessórios", quantidade: 20, preco: 24.90 }
];

let proximoId = 4;

// Confere se os campos obrigatórios foram informados.
function validarProduto(dados) {
  if (
    !dados.nome ||
    !dados.categoria ||
    dados.quantidade === undefined ||
    dados.preco === undefined ||
    !Number.isFinite(Number(dados.quantidade)) ||
    !Number.isFinite(Number(dados.preco)) ||
    Number(dados.quantidade) < 0 ||
    Number(dados.preco) < 0
  ) {
    return "Informe nome, categoria, quantidade e preço com valores válidos.";
  }

  return null;
}

// GET: listar todos os produtos.
app.get("/produtos", (req, res) => {
  res.status(200).json(produtos);
});

// GET: buscar um produto pelo ID.
app.get("/produtos/:id", (req, res) => {
  const produto = produtos.find(item => item.id === Number(req.params.id));

  if (!produto) {
    return res.status(404).json({ erro: "Produto não encontrado." });
  }

  res.status(200).json(produto);
});

// POST: cadastrar um produto.
app.post("/produtos", (req, res) => {
  const erro = validarProduto(req.body);

  if (erro) {
    return res.status(400).json({ erro });
  }

  const novoProduto = {
    id: proximoId++,
    nome: req.body.nome,
    categoria: req.body.categoria,
    quantidade: Number(req.body.quantidade),
    preco: Number(req.body.preco)
  };

  produtos.push(novoProduto);
  res.status(201).json(novoProduto);
});

// PUT: atualizar um produto.
app.put("/produtos/:id", (req, res) => {
  const produto = produtos.find(item => item.id === Number(req.params.id));

  if (!produto) {
    return res.status(404).json({ erro: "Produto não encontrado." });
  }

  const erro = validarProduto(req.body);

  if (erro) {
    return res.status(400).json({ erro });
  }

  produto.nome = req.body.nome;
  produto.categoria = req.body.categoria;
  produto.quantidade = Number(req.body.quantidade);
  produto.preco = Number(req.body.preco);

  res.status(200).json(produto);
});

// DELETE: excluir um produto.
app.delete("/produtos/:id", (req, res) => {
  const indice = produtos.findIndex(item => item.id === Number(req.params.id));

  if (indice === -1) {
    return res.status(404).json({ erro: "Produto não encontrado." });
  }

  produtos.splice(indice, 1);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
