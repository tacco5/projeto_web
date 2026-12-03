const API = "/produtos";

const formulario = document.getElementById("form-produto");
const lista = document.getElementById("lista-produtos");
const mensagem = document.getElementById("mensagem");
const tituloFormulario = document.getElementById("titulo-formulario");
const botaoSalvar = document.getElementById("botao-salvar");
const botaoCancelar = document.getElementById("botao-cancelar");
const buscaProduto = document.getElementById("buscaProduto");
const filtroCategoria = document.getElementById("filtroCategoria");

let produtosCache = [];
let idEmEdicao = null;

const formatarMoeda = valor => Number(valor).toLocaleString("pt-BR", {
  style: "currency",
  currency: "BRL"
});

function mostrarMensagem(texto, tipo = "success") {
  mensagem.textContent = texto;
  mensagem.dataset.type = tipo;
}

function limparFormulario() {
  formulario.reset();
  idEmEdicao = null;
  tituloFormulario.textContent = "Cadastrar produto";
  botaoSalvar.innerHTML = 'Cadastrar produto <span>→</span>';
  botaoCancelar.hidden = true;
}

function atualizarResumo(produtos) {
  const unidades = produtos.reduce((soma, item) => soma + Number(item.quantidade), 0);
  const valor = produtos.reduce((soma, item) => soma + Number(item.quantidade) * Number(item.preco), 0);
  const baixo = produtos.filter(item => Number(item.quantidade) <= 5).length;

  document.getElementById("totalProdutos").textContent = produtos.length;
  document.getElementById("totalUnidades").textContent = unidades.toLocaleString("pt-BR");
  document.getElementById("valorEstoque").textContent = formatarMoeda(valor);
  document.getElementById("estoqueBaixo").textContent = baixo;
  document.getElementById("contadorProdutos").textContent =
    produtos.length === 1 ? "Exibindo 1 produto" : `Exibindo ${produtos.length} produtos`;
}

function atualizarCategorias(produtos) {
  const selecionada = filtroCategoria.value;
  const categorias = [...new Set(produtos.map(item => item.categoria).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, "pt-BR"));

  filtroCategoria.innerHTML = '<option value="">Todas as categorias</option>';
  categorias.forEach(categoria => {
    const option = document.createElement("option");
    option.value = categoria;
    option.textContent = categoria;
    filtroCategoria.appendChild(option);
  });

  if (categorias.includes(selecionada)) filtroCategoria.value = selecionada;
}

function criarCelula(conteudo, classe = "") {
  const celula = document.createElement("div");
  if (classe) celula.className = classe;
  if (conteudo instanceof Node) celula.appendChild(conteudo);
  else celula.textContent = conteudo;
  return celula;
}

function renderizarProdutos() {
  const termo = buscaProduto.value.trim().toLocaleLowerCase("pt-BR");
  const categoriaSelecionada = filtroCategoria.value;
  const filtrados = produtosCache.filter(produto => {
    const correspondeNome = produto.nome.toLocaleLowerCase("pt-BR").includes(termo);
    const correspondeCategoria = !categoriaSelecionada || produto.categoria === categoriaSelecionada;
    return correspondeNome && correspondeCategoria;
  });

  lista.replaceChildren();

  if (filtrados.length === 0) {
    const vazio = document.createElement("div");
    vazio.className = "empty-state";
    vazio.textContent = produtosCache.length
      ? "Nenhum produto corresponde aos filtros selecionados."
      : "Nenhum produto cadastrado. Use o formulário para adicionar o primeiro item.";
    lista.appendChild(vazio);
    return;
  }

  filtrados.forEach(produto => {
    const linha = document.createElement("article");
    linha.className = "product-row";

    const nomeWrap = document.createElement("div");
    nomeWrap.className = "product-name";
    const avatar = document.createElement("span");
    avatar.className = "product-avatar";
    avatar.textContent = produto.nome.trim().charAt(0) || "P";
    const nomeInfo = document.createElement("div");
    const nome = document.createElement("strong");
    nome.textContent = produto.nome;
    const codigo = document.createElement("small");
    codigo.textContent = `Código #${produto.id}`;
    nomeInfo.append(nome, codigo);
    nomeWrap.append(avatar, nomeInfo);

    const categoria = document.createElement("span");
    categoria.className = "category-pill";
    categoria.textContent = produto.categoria;

    const quantidade = Number(produto.quantidade);
    const qtd = document.createElement("strong");
    qtd.textContent = quantidade.toLocaleString("pt-BR");

    const preco = document.createElement("strong");
    preco.textContent = formatarMoeda(produto.preco);

    const status = document.createElement("span");
    status.className = "stock-status " + (quantidade === 0 ? "out" : quantidade <= 5 ? "low" : "ok");
    status.textContent = quantidade === 0 ? "Sem estoque" : quantidade <= 5 ? "Estoque baixo" : "Disponível";

    const acoes = document.createElement("div");
    acoes.className = "row-actions";
    const editar = document.createElement("button");
    editar.type = "button";
    editar.className = "action-btn";
    editar.title = "Editar produto";
    editar.setAttribute("aria-label", `Editar ${produto.nome}`);
    editar.textContent = "✎";
    editar.addEventListener("click", () => iniciarEdicao(produto));
    const excluir = document.createElement("button");
    excluir.type = "button";
    excluir.className = "action-btn delete";
    excluir.title = "Excluir produto";
    excluir.setAttribute("aria-label", `Excluir ${produto.nome}`);
    excluir.textContent = "×";
    excluir.addEventListener("click", () => excluirProduto(produto.id));
    acoes.append(editar, excluir);

    linha.append(
      criarCelula(nomeWrap), criarCelula(categoria), criarCelula(qtd),
      criarCelula(preco), criarCelula(status), criarCelula(acoes)
    );
    lista.appendChild(linha);
  });
}

async function carregarProdutos() {
  lista.innerHTML = '<div class="loading-state">Atualizando estoque...</div>';
  try {
    const resposta = await fetch(API);
    if (!resposta.ok) throw new Error("Não foi possível carregar os produtos.");
    produtosCache = await resposta.json();
    atualizarResumo(produtosCache);
    atualizarCategorias(produtosCache);
    renderizarProdutos();
  } catch (erro) {
    lista.innerHTML = '<div class="empty-state">Não foi possível conectar à API. Verifique se o servidor está em execução.</div>';
    mostrarMensagem(erro.message, "error");
  }
}

function iniciarEdicao(produto) {
  document.getElementById("nome").value = produto.nome;
  document.getElementById("categoria").value = produto.categoria;
  document.getElementById("quantidade").value = produto.quantidade;
  document.getElementById("preco").value = produto.preco;

  idEmEdicao = produto.id;
  tituloFormulario.textContent = "Editar produto";
  botaoSalvar.innerHTML = 'Salvar alterações <span>→</span>';
  botaoCancelar.hidden = false;
  mostrarMensagem(`Editando: ${produto.nome}`);
  document.getElementById("cadastro").scrollIntoView({ behavior: "smooth", block: "center" });
}

formulario.addEventListener("submit", async evento => {
  evento.preventDefault();
  if (!formulario.reportValidity()) return;

  const produto = {
    nome: document.getElementById("nome").value.trim(),
    categoria: document.getElementById("categoria").value.trim(),
    quantidade: Number(document.getElementById("quantidade").value),
    preco: Number(document.getElementById("preco").value)
  };

  if (!produto.nome || !produto.categoria || produto.quantidade < 0 || produto.preco < 0) {
    mostrarMensagem("Confira os campos antes de salvar.", "error");
    return;
  }

  const editando = idEmEdicao !== null;
  const url = editando ? `${API}/${idEmEdicao}` : API;

  try {
    const resposta = await fetch(url, {
      method: editando ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(produto)
    });
    const dados = resposta.status === 204 ? null : await resposta.json();
    if (!resposta.ok) throw new Error(dados?.erro || "Não foi possível salvar o produto.");

    limparFormulario();
    await carregarProdutos();
    mostrarMensagem(editando ? "Produto atualizado com sucesso!" : "Produto cadastrado com sucesso!");
  } catch (erro) {
    mostrarMensagem(erro.message, "error");
  }
});

async function excluirProduto(id) {
  const produto = produtosCache.find(item => item.id === id);
  if (!confirm(`Deseja realmente excluir "${produto?.nome || "este produto"}"?`)) return;

  try {
    const resposta = await fetch(`${API}/${id}`, { method: "DELETE" });
    if (!resposta.ok) {
      const dados = await resposta.json();
      throw new Error(dados.erro || "Não foi possível excluir o produto.");
    }
    await carregarProdutos();
    mostrarMensagem("Produto excluído com sucesso!");
  } catch (erro) {
    mostrarMensagem(erro.message, "error");
  }
}

buscaProduto.addEventListener("input", renderizarProdutos);
filtroCategoria.addEventListener("change", renderizarProdutos);
botaoCancelar.addEventListener("click", () => {
  limparFormulario();
  mostrarMensagem("Edição cancelada.");
});

document.getElementById("currentDate").textContent = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit", month: "short", year: "numeric"
}).format(new Date());

carregarProdutos();
