const API = "/produtos";

const formulario = document.getElementById("form-produto");
const lista = document.getElementById("lista-produtos");
const mensagem = document.getElementById("mensagem");
const areaFormulario = document.getElementById("area-formulario");
const tituloFormulario = document.getElementById("titulo-formulario");
const botaoSalvar = document.getElementById("botao-salvar");
const botaoCancelar = document.getElementById("botao-cancelar");
const botaoAbrir = document.getElementById("abrir-formulario");

let produtos = [];
let idEmEdicao = null;

// Mostra ou esconde o formulário.
botaoAbrir.addEventListener("click", () => {
  areaFormulario.hidden = !areaFormulario.hidden;
});

// Limpa o formulário e encerra o modo de edição.
function limparFormulario() {
  formulario.reset();
  idEmEdicao = null;
  tituloFormulario.textContent = "Adicionar produto";
  botaoSalvar.textContent = "Salvar";
  botaoCancelar.hidden = true;
}

// Busca os produtos na API.
async function carregarProdutos() {
  try {
    const resposta = await fetch(API);
    if (!resposta.ok) throw new Error("Erro ao carregar produtos.");

    produtos = await resposta.json();
    mostrarProdutos();
  } catch (erro) {
    lista.innerHTML = '<p class="empty">Não foi possível conectar ao servidor.</p>';
  }
}

// Mostra os produtos na tela.
function mostrarProdutos() {
  lista.innerHTML = "";

  if (produtos.length === 0) {
    lista.innerHTML = '<p class="empty">Nenhum produto cadastrado.</p>';
    return;
  }

  produtos.forEach(produto => {
    const linha = document.createElement("div");
    linha.className = "product-row";

    const nome = document.createElement("div");
    nome.className = "product-name";

    const icone = document.createElement("span");
    icone.className = "product-icon";
    icone.textContent = "📦";

    const textoNome = document.createElement("span");
    textoNome.textContent = produto.nome;
    nome.append(icone, textoNome);

    const categoria = document.createElement("span");
    categoria.textContent = produto.categoria;

    const quantidade = document.createElement("span");
    quantidade.className = "quantity";
    quantidade.textContent = produto.quantidade;

    const acoes = document.createElement("div");
    acoes.className = "actions";

    const editar = document.createElement("button");
    editar.className = "action-btn";
    editar.type = "button";
    editar.textContent = "✎";
    editar.title = "Editar";
    editar.addEventListener("click", () => iniciarEdicao(produto));

    const excluir = document.createElement("button");
    excluir.className = "action-btn delete";
    excluir.type = "button";
    excluir.textContent = "▤";
    excluir.title = "Excluir";
    excluir.addEventListener("click", () => excluirProduto(produto.id));

    acoes.append(editar, excluir);
    linha.append(nome, categoria, quantidade, acoes);
    lista.appendChild(linha);
  });
}

// Preenche o formulário com os dados do produto escolhido.
function iniciarEdicao(produto) {
  document.getElementById("nome").value = produto.nome;
  document.getElementById("categoria").value = produto.categoria;
  document.getElementById("quantidade").value = produto.quantidade;
  document.getElementById("preco").value = produto.preco;

  idEmEdicao = produto.id;
  tituloFormulario.textContent = "Editar produto";
  botaoSalvar.textContent = "Salvar alterações";
  botaoCancelar.hidden = false;
  areaFormulario.hidden = false;
  areaFormulario.scrollIntoView({ behavior: "smooth" });
}

// Cadastra um produto ou atualiza um produto existente.
formulario.addEventListener("submit", async evento => {
  evento.preventDefault();

  const produto = {
    nome: document.getElementById("nome").value.trim(),
    categoria: document.getElementById("categoria").value.trim(),
    quantidade: Number(document.getElementById("quantidade").value),
    preco: Number(document.getElementById("preco").value)
  };

  const editando = idEmEdicao !== null;
  const url = editando ? API + "/" + idEmEdicao : API;

  try {
    const resposta = await fetch(url, {
      method: editando ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(produto)
    });

    const dados = resposta.status === 204 ? null : await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados?.erro || "Não foi possível salvar.");
    }

    limparFormulario();
    areaFormulario.hidden = true;
    mensagem.textContent = editando
      ? "Produto atualizado com sucesso!"
      : "Produto cadastrado com sucesso!";

    await carregarProdutos();
  } catch (erro) {
    mensagem.textContent = erro.message;
  }
});

// Exclui um produto pelo ID.
async function excluirProduto(id) {
  if (!confirm("Deseja realmente excluir este produto?")) return;

  try {
    const resposta = await fetch(API + "/" + id, {
      method: "DELETE"
    });

    if (!resposta.ok) throw new Error("Não foi possível excluir o produto.");

    mensagem.textContent = "Produto excluído com sucesso!";
    await carregarProdutos();
  } catch (erro) {
    mensagem.textContent = erro.message;
  }
}

// Cancela a edição.
botaoCancelar.addEventListener("click", () => {
  limparFormulario();
  areaFormulario.hidden = true;
});

// Carrega a lista assim que a página abre.
carregarProdutos();