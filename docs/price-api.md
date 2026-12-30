# API de produtos e preços do NEXVEN

Esta API permite que um sistema externo consulte o catálogo de uma organização
com todos os dados persistidos dos produtos e atualize o preço de venda. A
consulta inclui custo, estoque, preços promocionais e de atacado, dados fiscais,
informações internas, campos personalizados e imagens. A API não cria produtos
nem altera esses outros campos.

## 1. Gerar e proteger o token

1. Entre no painel NEXVEN com uma conta administradora.
2. Abra **Sistemas → API de preços** e escolha **Gerar token**.
3. Copie e guarde o token no gerenciador de segredos do sistema que fará a
   integração. O valor completo aparece uma única vez.

O NEXVEN armazena somente o hash SHA-256 do token. **Gerar outro token revoga o
anterior imediatamente**; use **Revogar token** para bloquear o acesso sem
substituí-lo. Cada token está associado a uma organização e não pode consultar
ou alterar dados de outra.

Envie o token em todas as chamadas:

```http
Authorization: Bearer nxv_price_SEU_TOKEN
```

Use HTTPS fora de ambientes locais. Não inclua o token em código distribuído,
aplicativos de navegador, URLs, logs ou repositórios.

## 2. Endereço base

```text
https://SEU_DOMINIO/api/public/v1
```

Os exemplos abaixo usam `https://SEU_DOMINIO`. Substitua pelo endereço HTTPS da
instalação NEXVEN.

## 3. Consultar produtos

```http
GET /api/public/v1/products?limit=100&after_id=0
Authorization: Bearer SEU_TOKEN
```

Parâmetros opcionais:

| Parâmetro | Padrão | Limites | Descrição |
| --- | ---: | ---: | --- |
| `limit` | 100 | 1–500 | Quantidade máxima por página |
| `after_id` | 0 | Inteiro não negativo | Retorna IDs maiores que este cursor |

Exemplo:

```bash
curl "https://SEU_DOMINIO/api/public/v1/products?limit=100&after_id=0" \
  -H "Authorization: Bearer SEU_TOKEN"
```

Resposta:

```json
{
  "products": [
    {
      "id": 123,
      "organization_id": 7,
      "sku": "SKU-001",
      "barcode": "789000000001",
      "name": "Produto de exemplo",
      "description": "Descrição completa",
      "category": "Vestuário",
      "category_id": 5,
      "subcategory_id": 8,
      "collection_id": 2,
      "brand": "Marca exemplo",
      "model": "Modelo M",
      "manufacturer_code": "FAB-001",
      "supplier": "Fornecedor exemplo",
      "ncm": "61091000",
      "cest": "2806100",
      "tax_origin": "0",
      "warranty_days": 90,
      "location": "A-01-02",
      "unit": "un",
      "price": 49.9,
      "price_cents": 4990,
      "cost_cents": 2200,
      "wholesale_price_cents": 3990,
      "promotional_price_cents": 4590,
      "stock": 12,
      "minimum_stock": 2,
      "business_unit_id": 1,
      "images_json": "[{\"url\":\"https://cdn.example.com/produto.jpg\",\"name\":\"Frente\",\"status\":\"active\"}]",
      "images": [
        {
          "url": "https://cdn.example.com/produto.jpg",
          "name": "Frente",
          "status": "active"
        }
      ],
      "dimensions_json": "{\"height\":10,\"width\":20,\"weight\":0.2}",
      "dimensions": {
        "height": 10,
        "width": 20,
        "weight": 0.2
      },
      "additional_json": "{}",
      "additional": {},
      "classes_json": "[]",
      "classes": [],
      "structure_json": "[]",
      "structure": [],
      "production_json": "{}",
      "production": {},
      "custom_fields_json": "{}",
      "custom_fields": {},
      "parent_product_id": null,
      "variant_attributes_json": "{}",
      "variant_attributes": {},
      "commerce_available": 1,
      "sales_app_available": 1,
      "featured": 0,
      "use_multiplication_factor": 0,
      "multiplication_factor": 1,
      "external_provider": null,
      "external_id": null,
      "status": "active",
      "created_at": "2026-10-20T14:00:00.000Z",
      "updated_at": "2026-10-23T18:42:00.000Z"
    }
  ],
  "pagination": {
    "limit": 100,
    "after_id": 0,
    "next_after_id": 123,
    "has_more": true
  }
}
```

Os produtos são ordenados por ID crescente. Enquanto `has_more` for `true`,
envie `pagination.next_after_id` como `after_id` para consultar a próxima página.
A listagem inclui produtos ativos e inativos e retorna todos os campos
persistidos do produto: identificação e conta, SKU/código de barras, descrição,
categorias, unidade, todos os preços/custos, estoque, dimensões, marca/modelo/
fornecedor, dados fiscais, disponibilidade, destaques, fator de multiplicação,
vínculos de variante, integração externa e datas. Isso inclui todos os campos
atuais da tabela `products`; colunas futuras também poderão aparecer
automaticamente na resposta. Os campos terminados em `_json` preservam o
conteúdo armazenado; também são disponibilizados como valores JSON estruturados
nos campos `images`, `additional`, `classes`, `structure`, `production`,
`custom_fields`, `dimensions` e `variant_attributes`. Os links de imagem estão
em `images[].url`; imagens enviadas como arquivo podem estar em data URL.

Esta rota, acessada por token da organização, inclui o custo (`cost_cents`) e
informações internas. O endpoint autenticado do sistema `GET /api/products`
aplica permissões do usuário: o custo só é incluído para perfis autorizados e
perfis vendedores veem somente produtos ativos e disponíveis no catálogo. Cada
token da API de produtos e preços só consulta produtos da organização à qual
está associado. Mantenha-o em
segredo e consuma a API somente por integrações confiáveis via HTTPS.

## 4. Consultar tabelas de preço

```http
GET /api/public/v1/price-tables
Authorization: Bearer SEU_TOKEN
```

```http
GET /api/public/v1/price-tables/{id}
Authorization: Bearer SEU_TOKEN
```

A primeira rota lista as tabelas ativas da organização com a conta comercial,
o canal, a estratégia, os campos aceitos, o modo Flex e as versões atual e de
rascunho. A segunda rota retorna o mesmo registro para um `id` específico.

Resposta resumida:

```json
{
  "price_tables": [
    {
      "id": 456,
      "name": "Revenda principal",
      "code": "REV-001",
      "channel": "revenda",
      "strategy": "resale_r831",
      "accepts_updates": true,
      "price_fields": {
        "required": ["vitrine", "target", "war"],
        "optional": []
      },
      "flex_mode": "settlement",
      "flex_mode_configured": true,
      "published_version": 3,
      "draft_version": 4,
      "has_draft": true
    }
  ]
}
```

Antes de enviar preços para uma tabela, consulte este endpoint. Tabelas com
`accepts_updates: false` não podem receber atualizações pela API de preços.
`flex_mode` mostra o modo Flex configurado (`settlement` ou `price_discount`)
ou `null` quando a tabela não usa Flex; `flex_mode_configured` é `true`
apenas para tabelas do canal `revenda` com modo válido. A configuração do Flex
é opcional e não é exigida para gravar preços — ela só é necessária quando um
pedido tenta usar saldo Flex nessa tabela.

### 4.1 Consultar os itens de uma tabela de preço

```http
GET /api/public/v1/price-tables/{id}/items?limit=1000&after_id=0&version=latest
Authorization: Bearer SEU_TOKEN
```

Retorna os produtos ativos elegíveis para a conta comercial da tabela —
produtos da empresa e produtos com vínculo adicional ativo para ela.
Produtos sem empresa comercial não são elegíveis e não aparecem no resultado.
Use esta rota para sincronizar ou auditar o conteúdo da tabela antes/depois
de enviar atualizações. Produtos vinculados por empresa adicional aceitam
atualização de preço nesta tabela sem alterar a empresa principal do produto.

Parâmetros opcionais:

| Parâmetro | Padrão | Limites | Descrição |
| --- | ---: | ---: | --- |
| `limit` | 500 | 1–1000 | Quantidade máxima de itens por página. A API consome até **1000 itens por página**; use `limit=1000` para reduzir o número de chamadas em catálogos grandes. |
| `after_id` | 0 | Inteiro não negativo | Retorna produtos com ID maiores que este cursor |
| `version` | `latest` | `latest`, `draft`, `published` | Versão cujos preços serão retornados. `latest` usa o rascunho quando existir e, caso contrário, a versão publicada. `draft` ou `published` retornam 404 quando a tabela não possui versão naquele estado. |

Exemplo:

```bash
curl "https://SEU_DOMINIO/api/public/v1/price-tables/456/items?limit=1000&after_id=0&version=published" \
  -H "Authorization: Bearer SEU_TOKEN"
```

Resposta:

```json
{
  "price_table": {
    "id": 456,
    "name": "Revenda principal",
    "code": "REV-001",
    "channel": "revenda",
    "strategy": "resale_r831",
    "accepts_updates": true,
    "price_fields": { "required": ["vitrine", "target", "war"], "optional": [] },
    "flex_mode": "settlement",
    "flex_mode_configured": true,
    "published_version": 3,
    "draft_version": 4,
    "has_draft": true
  },
  "version": {
    "id": 9001,
    "version": 4,
    "status": "draft",
    "source": "price-api",
    "import_complete": true,
    "created_at": "2026-11-20T10:00:00.000Z",
    "published_at": null
  },
  "items": [
    {
      "productId": 123,
      "sku": "SKU-001",
      "name": "Produto de exemplo",
      "base_price_cents": 4990,
      "prices": { "vitrineCents": 12000, "targetCents": 11000, "warCents": 10000 },
      "source": "price-api",
      "updated_at": "2026-11-20T10:00:00.000Z"
    }
  ],
  "pagination": {
    "limit": 1000,
    "after_id": 0,
    "next_after_id": 123,
    "has_more": true
  }
}
```

Os itens são ordenados por `productId` crescente e incluem todos os produtos
ativos da conta comercial vinculada à tabela (produtos sem conta comercial
específica também aparecem). Enquanto `has_more` for `true`, envie
`pagination.next_after_id` como `after_id` para consultar a próxima página — a
API processa até 1000 itens por página.

Em cada item:

- `prices` contém os campos gravados na versão, em centavos, conforme a
  estratégia da tabela. Para revenda (`resale_r831`): `vitrineCents`,
  `targetCents` e `warCents`. Para representação (`representation`):
  `vitrineCents` (opcional), `retailCents` (obrigatório),
  `distributionCents` e `distributionThresholdCents` (informados juntos).
  Itens legados sem versão podem retornar `{ "priceCents": ... }`.
- `prices` é `null` quando o produto ainda não tem preço registrado naquela
  versão; `source` e `updated_at` também são `null` nesse caso.
- `base_price_cents` é o preço de venda base do produto em centavos.
- `version` no nível raiz indica qual versão está sendo lida (`status`
  `draft` ou `published`); quando a tabela ainda não possui nenhuma versão,
  `version` é `null` e `prices` reflete apenas dados legados (ou `null`).

### 4.2 Pré-requisito: a tabela precisa de uma versão

O endpoint de itens só retorna `prices` preenchidos quando a tabela possui
uma versão (`draft` ou `published`). Tabelas antigas que nunca passaram pelo
editor versionado — inclusive tabelas de **representação** — podem ter
`published_version`/`draft_version` iguais a `null` em
`GET /price-tables/{id}`; nesse caso `GET .../items` responde `200` com
`version: null` e `prices` nulo/legado, e `version=published` ou
`version=draft` responde `404`.

Para popular a tabela, grave os preços pela API — o primeiro
`POST /products/prices` com `priceTableId` já cria o rascunho da versão 1 —
ou pelo editor "Gerenciar preços" no painel. A publicação não é automática.
Um administrador pode publicar no painel ou habilitar `prices-publish` para o
token na tela **Sistemas → API de preços**. Após isso, a integração publica a
versão exata retornada pelo POST usando o mesmo token.

Campos aceitos por canal ao gravar via API (em reais; `retail` é obrigatório
para representação, assim como `vitrine`/`target`/`war` para revenda):

| Canal | `strategy` | Campos de `prices` |
| --- | --- | --- |
| `revenda` | `resale_r831` | `vitrine`, `target`, `war` (obrigatórios, V ≥ A ≥ G > 0) |
| `representacao` | `representation` | `vitrine` (opcional), `retail` (obrigatório > 0), `distribution` + `distributionThreshold` (juntos, distribuição ≤ varejo) |

O token `nxv_price_` é único por organização e vale para todos os canais da
conta. `prices-publish` é um escopo adicional, desabilitado por padrão e
compartilhado pelos canais. A rota `GET /price-tables/{id}` retorna apenas os
metadados da tabela — os itens são consultados exclusivamente por
`GET /price-tables/{id}/items`.

### 4.3 Verificar permissão e publicar

Antes de criar o rascunho, a integração pode consultar:

```http
GET /api/public/v1/price-tables/456/publish-permission
Authorization: Bearer SEU_TOKEN
```

```json
{ "table_id": 456, "allowed": true }
```

Se `allowed` for `false`, peça a um administrador que habilite a permissão no
painel (**Sistemas → API de preços → "Habilitar publicação"**). A permissão
fica gravada no token no servidor: recarregar a página não a remove e ela
permanece ativa até ser desabilitada manualmente ou o token ser rotacionado
(`POST /api/integrations/price-api/token` gera um novo token com o escopo
desabilitado e revoga o anterior). Após `POST /products/prices`, use o
`table_id` e `version_id` da resposta:

```http
POST /api/public/v1/price-tables/456/versions/32/publish
Authorization: Bearer SEU_TOKEN
Accept: application/json
```

Resposta de sucesso:

```json
{ "published": true, "versionId": 32, "alreadyPublished": false }
```

A publicação da mesma versão pode ser repetida com segurança e retorna
`alreadyPublished: true`. Versão substituída retorna HTTP `409`; token sem
`prices-publish` retorna HTTP `403`. A rotação do token revoga o escopo.

## 5. Atualizar preços

```http
POST /api/public/v1/products/prices
Authorization: Bearer SEU_TOKEN
Content-Type: application/json
```

`id` é o ID do produto no NEXVEN, não o SKU nem o ID do ERP. `price` é um número
JSON em reais; o NEXVEN arredonda para centavos. O preço pode ser zero. Envie
um objeto para atualizar um único produto:

```json
{ "id": 123, "price": 49.9 }
```

Para atualizar vários, envie de 1 a 500 itens no campo `products`:

```json
{
  "products": [
    { "id": 123, "price": 49.9 },
    { "id": 124, "price": 75.0 }
  ]
}
```

Exemplo:

```bash
curl -X POST "https://SEU_DOMINIO/api/public/v1/products/prices" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"products":[{"id":123,"price":49.90},{"id":124,"price":75.00}]}'
```

Resposta:

```json
{
  "updated": 1,
  "unchanged": 1,
  "not_found": [],
  "results": [
    { "id": 123, "status": "updated" },
    { "id": 124, "status": "unchanged" }
  ]
}
```

Cada item em `results` tem um dos status:

- `updated`: preço alterado.
- `unchanged`: o produto já tinha esse preço.
- `not_found`: o ID não existe ou não pertence à organização do token; esses
  IDs também aparecem em `not_found` no nível superior.

Uma solicitação inválida (por exemplo, preço não numérico, ID duplicado ou lote
fora do limite) é rejeitada por inteiro com HTTP 400; nenhum preço do lote é
alterado. Atualizações válidas são aplicadas na mesma transação.

### 5.1 Atualizar uma tabela comercial (rascunho)

O endpoint existente também pode receber `priceTableId` para gravar os preços em
um rascunho versionado da tabela. Sem esse campo, o comportamento legado acima
continua atualizando apenas `products.price_cents`.

Envie os valores em reais. Cada item de tabela aceita `id` ou `sku`; quando os
dois forem enviados, o `id` deve corresponder ao produto com aquele SKU. Use
`prices` (ou o alias `price_fields`) com os campos exigidos pela estratégia:

- **Revenda R831** (`channel: "revenda"`): `vitrine`, `target` e `war` são
  obrigatórios e devem ser maiores que zero, obedecendo a ordem
  `vitrine >= target >= war`.
- **Representação** (`channel: "representacao"`): `retail` é obrigatório e
  positivo; `vitrine` também deve ser positiva quando informada. `distribution`
  deve ser positivo e não pode superar `retail`; `distribution` e
  `distributionThreshold` precisam ser informados juntos.

```json
{
  "priceTableId": 456,
  "products": [
    { "id": 123, "prices": { "vitrine": 100.00, "target": 90.00, "war": 80.00 } },
    { "sku": "SKU-002", "prices": { "vitrine": 110.00, "target": 98.00, "war": 88.00 } }
  ]
}
```

Para tabela de representação:

```json
{
  "priceTableId": 789,
  "products": [
    { "id": 123, "prices": { "vitrine": 110.00, "retail": 90.00, "distribution": 75.00, "distributionThreshold": 500.00 } }
  ]
}
```

Resposta para atualização de tabela:

```json
{
  "received": 1,
  "table_id": 456,
  "version_id": 9001,
  "version": 2,
  "status": "draft",
  "publish_required": true,
  "message": "Preços registrados no rascunho da tabela. Revise e publique para aplicar aos próximos pedidos."
}
```

O lote da API aceita até 500 produtos por chamada; várias chamadas podem
alimentar o mesmo rascunho e atualizar os mesmos produtos sem duplicá-los. A
atualização de tabela valida organização, conta comercial, canal, estratégia,
modo Flex e campos/ordem dos preços. Produto cuja empresa principal é outra só
é aceito quando possui vínculo adicional ativo para a empresa da tabela — o
mesmo critério usado pelo catálogo de preços do painel. Ela **não publica automaticamente**: revise
e publique pelo painel administrativo de Tabelas de preço. Se a atualização for
inválida, nenhum produto do lote é gravado. O destino de tabela é sempre
explícito e não muda o contrato legado quando `priceTableId` não é enviado.

## 6. Limites de uso

São permitidas **120 chamadas por minuto por organização**, compartilhadas entre
os endpoints desta API. Um lote POST pode conter até 500 produtos. O limite é
aplicado por processo de API; em uma instalação com várias instâncias, cada
instância mantém seu próprio contador. Ao receber HTTP 429, aguarde antes de
repetir a chamada. Use lotes e paginação em vez de fazer uma chamada por
produto. Tentativas com token inválido também são limitadas a 30 por IP a cada
15 minutos.

O endpoint não é ilimitado: limitar o volume protege a disponibilidade da
instalação e dos demais usuários.

Chamadas com token válido que passam pelo limite são contabilizadas por
operação no painel mestre do NEXVEN. A contagem começa após a implantação do
monitoramento e não inclui chamadas anteriores, tentativas com token inválido
ou solicitações rejeitadas por limite excedido.

## 7. Respostas e erros

| HTTP | Significado |
| ---: | --- |
| `200` | Consulta concluída ou preços processados |
| `400` | Parâmetro, JSON ou item inválido |
| `401` | Token ausente, inválido ou revogado |
| `403` | Token válido sem a permissão `prices-publish` para publicar |
| `404` | Tabela de preço inexistente, inativa ou sem a versão solicitada |
| `409` | Versão de tabela substituída ou conflito de publicação |
| `429` | Limite de chamadas excedido |
| `500` | Erro interno; a resposta não inclui detalhes sensíveis |

Erros são JSON com a forma:

```json
{ "error": "Descrição do erro." }
```

## 8. Rotas de administração

Estas rotas são usadas pelo painel web e exigem a sessão de uma conta
administradora da organização:

| Método | Rota | Ação |
| --- | --- | --- |
| `GET` | `/api/integrations/price-api/token` | Consulta se há token e quando foi gerado; nunca retorna seu valor |
| `POST` | `/api/integrations/price-api/token` | Gera ou rotaciona o token; retorna o valor uma única vez |
| `PUT` | `/api/integrations/price-api/token/publish-permission` | Habilita ou revoga `prices-publish`; cada mudança é auditada |
| `DELETE` | `/api/integrations/price-api/token` | Revoga o token atual |
