const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Catálogo inicial em memória. Os dados voltam ao padrão ao reiniciar o servidor.
let products = [
  {
    id: 1, name: "SportPro Racer", category: "Running", type: "Tênis Running",
    price: 399.99, oldPrice: 449.99, rating: 4.8, reviews: 1245,
    badge: "MAIS VENDIDO", color: "Preto / Branco", sizes: [38,39,40,41,42,43],
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
    description: "Tênis leve para corrida e treinos diários, com design esportivo e visual marcante."
  },
  {
    id: 2, name: "SportPro Court", category: "Casual", type: "Tênis Casual",
    price: 279.99, oldPrice: null, rating: 4.7, reviews: 892,
    badge: "", color: "Branco / Preto", sizes: [37,38,39,40,41,42,43],
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=85",
    description: "Estilo casual para acompanhar sua rotina com conforto e versatilidade."
  },
  {
    id: 3, name: "SportPro Flex", category: "Training", type: "Tênis Training",
    price: 329.99, oldPrice: 379.99, rating: 4.8, reviews: 723,
    badge: "OFERTA", color: "Preto / Verde", sizes: [38,39,40,41,42,43,44],
    image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=85",
    description: "Construção versátil para academia, exercícios funcionais e uso diário."
  },
  {
    id: 4, name: "SportPro Drive", category: "Running", type: "Tênis Esportivo",
    price: 349.99, oldPrice: null, rating: 4.7, reviews: 615,
    badge: "NOVO", color: "Vermelho", sizes: [38,39,40,41,42,43],
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
    description: "Visual esportivo com cores intensas para quem gosta de se destacar."
  },
  {
    id: 5, name: "SportPro Urban", category: "Casual", type: "Tênis Casual",
    price: 259.90, oldPrice: null, rating: 4.6, reviews: 431,
    badge: "", color: "Cinza", sizes: [37,38,39,40,41,42],
    image: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=85",
    description: "Um modelo urbano para combinar com diferentes estilos."
  },
  {
    id: 6, name: "SportPro Training Tee", category: "Roupas", type: "Camiseta esportiva",
    price: 89.90, oldPrice: 109.90, rating: 4.9, reviews: 286,
    badge: "OFERTA", color: "Preto", sizes: ["P","M","G","GG"],
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85",
    description: "Camiseta esportiva confortável para treinos e atividades do dia a dia."
  }
];
// Corrige URL de imagem do quarto produto caso o catálogo seja copiado/alterado.
products[3].image = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85";

app.get("/api/products", (req, res) => {
  const { q, category } = req.query;
  let result = [...products];
  if (q) {
    const term = String(q).toLowerCase();
    result = result.filter(p => `${p.name} ${p.type} ${p.category}`.toLowerCase().includes(term));
  }
  if (category && category !== "Todos") {
    result = result.filter(p => p.category.toLowerCase() === String(category).toLowerCase());
  }
  res.json(result);
});

app.get("/api/products/:id", (req, res) => {
  const product = products.find(p => p.id === Number(req.params.id));
  if (!product) return res.status(404).json({ message: "Produto não encontrado." });
  res.json(product);
});

app.post("/api/products", (req, res) => {
  const { name, category, type, price, image, description } = req.body;
  if (!name || !category || !type || !Number.isFinite(Number(price))) {
    return res.status(400).json({ message: "Informe nome, categoria, tipo e preço válido." });
  }
  const product = {
    id: products.length ? Math.max(...products.map(p => p.id)) + 1 : 1,
    name: String(name), category: String(category), type: String(type),
    price: Number(price), oldPrice: null, rating: 5, reviews: 0,
    badge: "NOVO", color: "Consultar", sizes: [38,39,40,41,42,43],
    image: image || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
    description: description || "Produto SportPro."
  };
  products.push(product);
  res.status(201).json(product);
});

app.put("/api/products/:id", (req, res) => {
  const index = products.findIndex(p => p.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Produto não encontrado." });
  products[index] = { ...products[index], ...req.body, id: products[index].id };
  res.json(products[index]);
});

app.delete("/api/products/:id", (req, res) => {
  const before = products.length;
  products = products.filter(p => p.id !== Number(req.params.id));
  if (products.length === before) return res.status(404).json({ message: "Produto não encontrado." });
  res.status(204).end();
});

app.get("/{*splat}", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`SportPro disponível em http://localhost:${PORT}`));
