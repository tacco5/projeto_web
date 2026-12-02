# Estoque Esportivo — API REST

**Estudante:** Fernando  
**Tema:** Controle de estoque de produtos esportivos

## Descrição

Aplicação simples para cadastrar, listar, editar e excluir produtos de uma pequena loja esportiva.

Cada produto possui:
- `id`: identificador gerado pela API;
- `nome`: nome do produto;
- `categoria`: categoria do produto;
- `quantidade`: quantidade disponível no estoque (numérico);
- `preco`: preço do produto (numérico).

Os dados ficam em um array na memória e são reiniciados quando o servidor é desligado.

## Como executar

1. Instale o Node.js.
2. Abra o terminal dentro da pasta do projeto.
3. Instale as dependências:

```bash
npm install
```

4. Inicie o servidor:

```bash
node index.js
```

5. Acesse no navegador:

`http://localhost:3000`

## Rotas da API

| Método | Rota | Ação |
|---|---|---|
| GET | `/produtos` | Lista os produtos |
| GET | `/produtos/:id` | Busca um produto pelo ID |
| POST | `/produtos` | Cadastra um produto |
| PUT | `/produtos/:id` | Atualiza um produto |
| DELETE | `/produtos/:id` | Exclui um produto |

## Testes com curl

Execute os comandos com o servidor ligado.

### 1. GET — listar produtos

```bash
curl -i -X GET http://localhost:3000/produtos
```

### 2. GET — buscar produto pelo ID

```bash
curl -i -X GET http://localhost:3000/produtos/1
```

### 3. POST — cadastrar produto

```bash
curl -i -X POST http://localhost:3000/produtos -H "Content-Type: application/json" -d "{\"nome\":\"Tênis de corrida\",\"categoria\":\"Calçados\",\"quantidade\":8,\"preco\":199.90}"
```

### 4. PUT — atualizar produto

```bash
curl -i -X PUT http://localhost:3000/produtos/1 -H "Content-Type: application/json" -d "{\"nome\":\"Bola de futebol\",\"categoria\":\"Bolas\",\"quantidade\":12,\"preco\":99.90}"
```

### 5. DELETE — excluir produto

```bash
curl -i -X DELETE http://localhost:3000/produtos/1
```

## Tecnologias

- Node.js e Express
- HTML5 semântico
- CSS3 com Flexbox, Grid e media query
- JavaScript puro e Fetch API
