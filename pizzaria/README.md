# Fornalha Pizzaria · modelo de site para pizzarias

Site completo de pizzaria com pedido pelo WhatsApp. HTML, CSS e JavaScript puros, sem build e sem servidor: abre direto no navegador e pode ser publicado de graça no GitHub Pages, Netlify ou Vercel.

> A marca **Fornalha** e todos os preços, endereços e telefones são fictícios, para demonstração.

## O que o site faz

- **Pedido completo pelo WhatsApp**: o cliente monta o carrinho e a mensagem chega pronta para a pizzaria, com itens, observações, endereço, bairro, taxa, cupom, total e forma de pagamento (com troco).
- **Cardápio interativo**: abas por categoria, busca por sabor ou ingrediente, etiquetas (mais pedida, vegetariana, picante, novo).
- **Tamanhos, meio a meio e bordas**: broto, média e grande; meio a meio cobra o sabor mais caro; bordas recheadas com preço extra.
- **Combos** em que o cliente escolhe os sabores.
- **Cupons de desconto** (porcentagem ou valor, com pedido mínimo opcional).
- **Taxa de entrega por bairro**, com busca “Entregamos no seu bairro?” e opção de retirada na loja.
- **Aberto agora / fechado**: calculado pelo horário de funcionamento, com o dia de hoje destacado.
- **Carrinho salvo** no navegador, mesmo se a página for fechada. Dados do cliente também são lembrados.
- Responsivo, com barra fixa do carrinho no celular e botão flutuante do WhatsApp.

## Como adaptar para um cliente

Quase tudo fica em **um arquivo só**: [`js/config.js`](js/config.js).

| O que mudar | Onde |
| --- | --- |
| Nome, WhatsApp, telefone, Instagram | `js/config.js` (topo) |
| Horários, bairros e taxas, unidades | `js/config.js` |
| Sabores, preços, fotos, bebidas, combos, cupons | `js/config.js` (`cardapio`, `combos`, `cupons`) |
| Cores | `css/style.css`, variáveis no início (`--red`, `--ink`, `--bg`, `--paper`) |
| Textos do topo, “Nossa massa”, promoção e dúvidas | `index.html` |
| Logo | o símbolo SVG no `index.html` e `assets/favicon.svg` |
| Fotos | `assets/img/` (use o mesmo nome ou altere em `config.js`) |

O número do WhatsApp vai só com dígitos: `55` + DDD + número, por exemplo `5511999998888`.

## Rodar localmente

Abra o `index.html` no navegador, ou use um servidor simples:

```bash
npx serve .
```

## Créditos

Fotos do [Unsplash](https://unsplash.com) (licença livre para uso comercial). Fontes Anton, DM Sans e Caveat do Google Fonts.
