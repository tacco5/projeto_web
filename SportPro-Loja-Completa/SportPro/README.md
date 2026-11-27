# SportPro — Loja virtual

Projeto demonstrativo de loja esportiva com visual dark + azul.

## Requisitos
- Node.js instalado (versão LTS recomendada)
- VS Code (opcional)

## Como executar
1. Extraia a pasta `SportPro`.
2. Abra a pasta no VS Code.
3. Abra o terminal dentro da pasta `SportPro`.
4. Execute:

```bash
npm install
npm start
```

5. Acesse `http://localhost:3000`.

Durante o desenvolvimento, pode usar `npm run dev` para reiniciar o servidor quando o `server.js` mudar.

## Funcionalidades
- Catálogo servido pela API REST (`GET /api/products`)
- Busca e filtro por categoria
- Ordenação por preço
- Detalhes do produto e seleção de tamanho
- Carrinho com quantidade e remoção, persistido no navegador via localStorage
- Layout responsivo para desktop e celular
- Rotas de API para cadastrar, editar e excluir produtos:
  - `POST /api/products`
  - `PUT /api/products/:id`
  - `DELETE /api/products/:id`

## Observações importantes
- Os produtos ficam em memória no servidor. Ao reiniciar o Node, alterações feitas por POST/PUT/DELETE são perdidas.
- As imagens do catálogo são carregadas de URLs externas, então é necessário estar conectado à internet.
- O botão de checkout é demonstrativo; não existe cobrança real nem integração com gateway de pagamento.
- O visualizador do modal tem controles de rotação demonstrativos. Para um 360° fotográfico real, é necessário cadastrar uma sequência de imagens do mesmo produto (por exemplo, 24 ou 36 ângulos) ou importar um modelo 3D GLB/GLTF com Three.js.
- As imagens e marcas são apenas referências demonstrativas. Substitua por imagens próprias/licenciadas antes de publicar comercialmente.
