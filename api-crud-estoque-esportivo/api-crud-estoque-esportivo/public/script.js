const API = "/produtos";

const formulario = document.getElementById("form-produto");
const lista = document.getElementById("lista-produtos");
const mensagem = document.getElementById("mensagem");
const tituloFormulario = document.getElementById("titulo-formulario");
const botaoSalvar = document.getElementById("botao-salvar");
const botaoCancelar = document.getElementById("botao-cancelar");

let idEmEdicao = null;

function mostrarMensagem(texto) {
  mensagem.textContent = texto;
}

function limparFormulario() {
  formulario.reset();
  idEmEdicao = null;
  tituloFormulario.textContent = "Cadastrar produto";
  botaoSalvar.textContent = "Cadastrar";
  botaoCancelar.hidden = true;
}

// GET: busca os produtos e mostra na página.
async function carregarProdutos() {
  try {
    const resposta = await fetch(API);

    if (!resposta.ok) {
      throw new Error("Não foi possível carregar os produtos.");
    }

    const produtos = await resposta.json();
    lista.textContent = "";

    if (produtos.length === 0) {
      const aviso = document.createElement("p");
      aviso.textContent = "Nenhum produto cadastrado.";
      lista.appendChild(aviso);
      return;
    }

    produtos.forEach(produto => {
      const item = document.createElement("article");
      item.className = "produto";

      const nome = document.createElement("h3");
      nome.textContent = produto.nome;

      const categoria = document.createElement("p");
      categoria.textContent = `Categoria: ${produto.categoria}`;

      const quantidade = document.createElement("p");
      quantidade.textContent = `Quantidade: ${produto.quantidade}`;

      const preco = document.createElement("p");
      preco.textContent = `Preço: ${Number(produto.preco).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
      })}`;

      const editar = document.createElement("button");
      editar.textContent = "Editar";
      editar.addEventListener("click", () => iniciarEdicao(produto));

      const excluir = document.createElement("button");
      excluir.textContent = "Excluir";
      excluir.className = "excluir";
      excluir.addEventListener("click", () => excluirProduto(produto.id));

      item.append(nome, categoria, quantidade, preco, editar, excluir);
      lista.appendChild(item);
    });
  } catch (erro) {
    mostrarMensagem(erro.message);
  }
}

// Coloca os dados do produto no formulário para edição.
function iniciarEdicao(produto) {
  document.getElementById("nome").value = produto.nome;
  document.getElementById("categoria").value = produto.categoria;
  document.getElementById("quantidade").value = produto.quantidade;
  document.getElementById("preco").value = produto.preco;

  idEmEdicao = produto.id;
  tituloFormulario.textContent = "Editar produto";
  botaoSalvar.textContent = "Salvar alterações";
  botaoCancelar.hidden = false;
  mostrarMensagem("");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// POST cadastra e PUT atualiza.
formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const produto = {
    nome: document.getElementById("nome").value.trim(),
    categoria: document.getElementById("categoria").value.trim(),
    quantidade: Number(document.getElementById("quantidade").value),
    preco: Number(document.getElementById("preco").value)
  };

  const editando = idEmEdicao !== null;
  const url = editando ? `${API}/${idEmEdicao}` : API;
  const metodo = editando ? "PUT" : "POST";

  try {
    const resposta = await fetch(url, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(produto)
    });

    const dados = resposta.status === 204 ? null : await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados?.erro || "Não foi possível salvar o produto.");
    }

    mostrarMensagem(editando ? "Produto atualizado!" : "Produto cadastrado!");
    limparFormulario();
    await carregarProdutos();
  } catch (erro) {
    mostrarMensagem(erro.message);
  }
});

// DELETE: exclui depois de pedir confirmação.
async function excluirProduto(id) {
  if (!confirm("Deseja realmente excluir este produto?")) {
    return;
  }

  try {
    const resposta = await fetch(`${API}/${id}`, {
      method: "DELETE"
    });

    if (!resposta.ok) {
      const dados = await resposta.json();
      throw new Error(dados.erro || "Não foi possível excluir o produto.");
    }

    mostrarMensagem("Produto excluído!");
    await carregarProdutos();
  } catch (erro) {
    mostrarMensagem(erro.message);
  }
}

botaoCancelar.addEventListener("click", limparFormulario);

// Carrega a lista quando a página abre.
carregarProdutos();
