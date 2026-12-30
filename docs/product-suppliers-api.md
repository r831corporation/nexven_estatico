# API autenticada de fornecedores em produtos

Este guia descreve como associar ou remover um fornecedor de um produto já
cadastrado no NEXVEN. Esta operação usa a API autenticada da aplicação e não o
token da API de produtos e preços (consulta e atualização).

## Autenticação e permissão

Envie a sessão autenticada da organização em cada chamada. O usuário precisa ter
permissão para alterar produtos. O produto e o fornecedor devem pertencer à
organização da sessão.

## Associar fornecedor ao produto

```http
PATCH /api/products/{productId}/supplier
Content-Type: application/json
```

Envie o ID do produto NEXVEN no caminho e o ID do fornecedor cadastrado no
NEXVEN no campo `supplierId`:

```json
{
  "supplierId": 123
}
```

Exemplo usando `curl` com a sessão da aplicação:

```bash
curl -X PATCH "https://SEU_DOMINIO/api/products/456/supplier" \
  -H "Content-Type: application/json" \
  -H "Cookie: SEU_COOKIE_DE_SESSAO" \
  -d '{"supplierId":123}'
```

Resposta de sucesso:

```json
{
  "updated": true,
  "productId": 456,
  "supplierId": 123
}
```

O fornecedor precisa estar ativo. O NEXVEN também atualiza o campo legado de
texto `supplier` do produto com o nome do cadastro associado.

No cadastro do produto, use somente o fornecedor cadastrado. O vínculo
`supplierId` é a fonte oficial usada pelo catálogo e pelos pedidos; o campo
textual legado é mantido apenas para compatibilidade com integrações antigas.

## Remover o vínculo

Envie `null` como `supplierId`:

```http
PATCH /api/products/456/supplier
Content-Type: application/json
```

```json
{
  "supplierId": null
}
```

Isso remove o vínculo e limpa o campo legado de fornecedor textual.

## Cadastrar fornecedor pela API

Fornecedores são registros do módulo `suppliers`. O código da fornecedora,
razão social, tipo e valor mínimo de compra/pedido são obrigatórios. O tipo
aceita `distributor` (empresa distribuidora) ou `represented` (empresa
representada).

```http
POST /api/modules/suppliers/records
Content-Type: application/json
```

```json
{
  "name": "Fornecedor Exemplo Ltda.",
  "code": "FORN-001",
  "supplierType": "distributor",
  "minimumOrderValue": 500.00,
  "status": "active"
}
```

O campo `minimumOrderValue` é expresso em reais. A resposta de criação contém
`recordId`; use esse valor como `supplierId` ao associar o cadastro a um produto.

## Busca paginada do catálogo da Força de Vendas

O catálogo autenticado permite filtrar pelos vínculos reais de fornecedor e
categoria, além de pesquisar nome, SKU, código de barras, marca, modelo e código
do fabricante:

```http
GET /api/sales-app/catalog/search?supplierId=123&category=Cadeiras&q=madeira&page=1&pageSize=60
```

`supplierId` é opcional e deve identificar um fornecedor ativo da organização.
`category` compara o nome da categoria associada ao produto, com compatibilidade
para os produtos que ainda possuem apenas a categoria textual. `q` aceita até
120 caracteres. `page` começa em 1 e `pageSize` aceita de 1 a 100 (padrão 60).

A resposta contém `products`, as categorias disponíveis para o fornecedor,
`total`, `page`, `pageSize` e `hasMore`. A listagem inclui apenas produtos ativos,
disponíveis no comércio e que não sejam variantes subordinadas.

## Link público de produto

Produtos ativos e disponíveis no comércio têm uma página pública que não exige
login:

```http
GET /api/public/catalog/products/{productId}
```

A resposta inclui apenas dados destinados à apresentação pública (nome, descrição,
categoria, fornecedor ativo, marca, modelo, unidade, preço de catálogo, dimensões
e imagens ativas). Custos, estoque, dados de clientes e campos internos não são
expostos. A página compartilhável correspondente é
`/catalogo/produto/{productId}`. Consultas públicas são limitadas a 120 por minuto
por origem.
