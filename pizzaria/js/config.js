/* =========================================================================
   CONFIGURAÇÃO DA PIZZARIA
   Tudo o que muda de um cliente para outro está aqui: nome, contatos,
   horários, bairros atendidos, cardápio, bordas, combos e cupons.
   Os dados abaixo são de demonstração (telefones e endereços fictícios).
   ========================================================================= */
window.PIZZARIA = {
  nome: 'Fornalha Pizzaria',

  // WhatsApp que recebe os pedidos: 55 + DDD + número, só dígitos
  whatsapp: '5511955550123',
  telefone: '(11) 95555-0123',
  instagram: 'fornalhapizzaria',

  // Horário de funcionamento (0 = domingo … 6 = sábado). null = fechado.
  // Fechamento depois da meia-noite: use "24:00" ou mais, como "24:30".
  horarios: {
    0: ['18:00', '23:00'],
    1: null,
    2: ['18:00', '23:00'],
    3: ['18:00', '23:00'],
    4: ['18:00', '23:00'],
    5: ['18:00', '24:00'],
    6: ['18:00', '24:00']
  },

  // Quem vende o site: aparece na faixa das prévias (links com ?para=Nome_do_Negócio).
  // whatsapp: 55 + DDD + número, só dígitos. Deixe em branco para esconder o botão.
  vendedor: { nome: 'Ryan Moreira', whatsapp: '5511988656453' },

  tempoEntrega: '35 a 45 min',
  pedidoMinimo: 40,

  // Bairros atendidos: taxa de entrega e tempo estimado
  bairros: [
    { nome: 'Vila Mariana', taxa: 0, tempo: '25 a 35 min' },
    { nome: 'Paraíso', taxa: 0, tempo: '25 a 35 min' },
    { nome: 'Aclimação', taxa: 6, tempo: '30 a 40 min' },
    { nome: 'Ibirapuera', taxa: 6, tempo: '30 a 40 min' },
    { nome: 'Saúde', taxa: 7, tempo: '35 a 45 min' },
    { nome: 'Moema', taxa: 8, tempo: '35 a 45 min' },
    { nome: 'Liberdade', taxa: 8, tempo: '35 a 45 min' },
    { nome: 'Bela Vista', taxa: 9, tempo: '40 a 50 min' },
    { nome: 'Cambuci', taxa: 9, tempo: '40 a 50 min' },
    { nome: 'Jardim Paulista', taxa: 10, tempo: '40 a 50 min' },
    { nome: 'Ipiranga', taxa: 12, tempo: '45 a 55 min' },
    { nome: 'Campo Belo', taxa: 12, tempo: '45 a 55 min' }
  ],

  unidades: [
    {
      nome: 'Vila Mariana',
      endereco: 'Rua das Oliveiras, 120 · Vila Mariana, São Paulo',
      telefone: '(11) 5555-0120',
      detalhe: 'Salão com 60 lugares e forno a lenha à vista'
    },
    {
      nome: 'Moema',
      endereco: 'Alameda dos Ipês, 845 · Moema, São Paulo',
      telefone: '(11) 5555-0845',
      detalhe: 'Delivery e retirada no balcão'
    }
  ],

  // Tamanhos das pizzas salgadas e doces
  tamanhos: [
    { id: 'broto', nome: 'Broto', fatias: 4, cm: 25 },
    { id: 'media', nome: 'Média', fatias: 6, cm: 30 },
    { id: 'grande', nome: 'Grande', fatias: 8, cm: 35 }
  ],

  bordas: [
    { id: 'tradicional', nome: 'Tradicional', preco: 0 },
    { id: 'catupiry', nome: 'Recheada com requeijão cremoso', preco: 10 },
    { id: 'cheddar', nome: 'Recheada com cheddar', preco: 10 },
    { id: 'chocolate', nome: 'Recheada com chocolate', preco: 12 }
  ],

  // Cupons aceitos no carrinho: tipo "pct" (porcentagem) ou "valor" (reais)
  cupons: {
    BEMVINDO10: { tipo: 'pct', valor: 10, texto: '10% de desconto no primeiro pedido' },
    FORNALHA15: { tipo: 'valor', valor: 15, texto: 'R$ 15 de desconto', minimo: 120 }
  },

  categorias: [
    { id: 'tradicionais', nome: 'Tradicionais' },
    { id: 'especiais', nome: 'Especiais da casa' },
    { id: 'doces', nome: 'Doces' },
    { id: 'bebidas', nome: 'Bebidas' }
  ],

  // Cardápio. preco: [broto, média, grande] para pizzas; número para bebidas.
  // tags possíveis: "veg" (vegetariana), "picante", "top" (mais pedida), "novo"
  cardapio: [
    { id: 'margherita', cat: 'tradicionais', nome: 'Margherita', img: 'margherita.jpg', tags: ['top', 'veg'],
      desc: 'Molho de tomate pelado, mozzarella fior di latte, manjericão fresco e azeite extravirgem.', preco: [42, 62, 79] },
    { id: 'pepperoni', cat: 'tradicionais', nome: 'Pepperoni', img: 'pepperoni-caixa.jpg', tags: ['top', 'picante'],
      desc: 'Pepperoni fatiado fino, mozzarella dourada e um fio de mel picante na saída do forno.', preco: [46, 68, 86] },
    { id: 'quatro-queijos', cat: 'tradicionais', nome: 'Quatro queijos', img: 'quatro-queijos.jpg', tags: ['veg'],
      desc: 'Mozzarella, gorgonzola, parmesão curado e provolone defumado sobre molho branco.', preco: [48, 70, 89] },
    { id: 'portuguesa', cat: 'tradicionais', nome: 'Portuguesa', img: 'portuguesa.jpg', tags: [],
      desc: 'Presunto artesanal, ovos, cebola roxa, azeitonas pretas, tomate e orégano.', preco: [46, 68, 86] },
    { id: 'frango', cat: 'tradicionais', nome: 'Frango com requeijão', img: 'frango.jpg', tags: [],
      desc: 'Frango desfiado temperado na casa, requeijão cremoso, milho e salsinha.', preco: [44, 65, 82] },
    { id: 'fornalha', cat: 'especiais', nome: 'Fornalha', img: 'fornalha.jpg', tags: ['top'],
      desc: 'A da casa: linguiça artesanal, tomate confit, alecrim, cebola caramelizada e parmesão.', preco: [52, 76, 96] },
    { id: 'funghi', cat: 'especiais', nome: 'Funghi', img: 'funghi.jpg', tags: ['veg'],
      desc: 'Cogumelos paris e shimeji salteados, alho confit, tomilho e mozzarella.', preco: [52, 76, 96] },
    { id: 'horta', cat: 'especiais', nome: 'Horta', img: 'vegetariana.jpg', tags: ['veg', 'novo'],
      desc: 'Abobrinha e berinjela grelhadas, tomate cereja, azeitonas e manjericão.', preco: [48, 70, 89] },
    { id: 'espinafre', cat: 'especiais', nome: 'Espinafre e ricota', img: 'espinafre.jpg', tags: ['veg'],
      desc: 'Espinafre refogado no alho, ricota fresca, nozes tostadas e raspas de limão.', preco: [50, 72, 92] },
    { id: 'salame', cat: 'especiais', nome: 'Salame e pepperoni', img: 'salame.jpg', tags: ['picante'],
      desc: 'Salame italiano, pepperoni, pimenta calabresa e mozzarella em dobro.', preco: [54, 78, 98] },
    { id: 'rustica', cat: 'especiais', nome: 'Rústica', img: 'rustica.jpg', tags: ['novo'],
      desc: 'Cebola roxa, tomate fresco, bacon defumado, mozzarella puxa-puxa e orégano.', preco: [50, 72, 92] },
    { id: 'caprese', cat: 'especiais', nome: 'Caprese', img: 'fatia.jpg', tags: ['veg'],
      desc: 'Mozzarella de búfala, tomate italiano, pesto de manjericão e azeite extravirgem.', preco: [50, 72, 92] },
    { id: 'chocolate', cat: 'doces', nome: 'Chocolate com morango', tags: ['top'],
      desc: 'Chocolate ao leite derretido e morangos frescos.', preco: [38, 54, null] },
    { id: 'romeu', cat: 'doces', nome: 'Romeu e julieta', tags: [],
      desc: 'Goiabada cascão derretida com queijo minas.', preco: [36, 50, null] },
    { id: 'banana', cat: 'doces', nome: 'Banana com canela', tags: [],
      desc: 'Banana caramelizada, canela, açúcar mascavo e doce de leite.', preco: [36, 50, null] },
    { id: 'avela', cat: 'doces', nome: 'Creme de avelã', tags: ['novo'],
      desc: 'Creme de avelã com avelãs tostadas e flor de sal.', preco: [40, 56, null] },
    { id: 'refri-lata', cat: 'bebidas', nome: 'Refrigerante lata', desc: '350 ml · cola, guaraná ou limão', preco: 6 },
    { id: 'refri-2l', cat: 'bebidas', nome: 'Refrigerante 2 litros', desc: 'Cola ou guaraná', preco: 14 },
    { id: 'suco', cat: 'bebidas', nome: 'Suco natural', desc: '500 ml · laranja, limão ou maracujá', preco: 12 },
    { id: 'agua', cat: 'bebidas', nome: 'Água mineral', desc: '500 ml · com ou sem gás', preco: 5 },
    { id: 'cerveja', cat: 'bebidas', nome: 'Cerveja artesanal', desc: '600 ml · pilsen ou IPA', preco: 22 }
  ],

  // Combos: "escolhas" lista cada pizza do combo e de quais categorias o cliente pode escolher
  combos: [
    { id: 'combo-casal', nome: 'Combo a dois', preco: 79.9, de: 93,
      desc: '1 pizza grande tradicional e 1 refrigerante 2 litros.',
      escolhas: [{ rotulo: 'Pizza grande', cats: ['tradicionais'] }] },
    { id: 'combo-familia', nome: 'Combo família', preco: 159.9, de: 194, destaque: true,
      desc: '2 pizzas grandes, tradicionais ou especiais, 1 doce broto e 1 refrigerante 2 litros.',
      escolhas: [
        { rotulo: '1ª pizza grande', cats: ['tradicionais', 'especiais'] },
        { rotulo: '2ª pizza grande', cats: ['tradicionais', 'especiais'] },
        { rotulo: 'Doce broto', cats: ['doces'] }
      ] },
    { id: 'combo-solo', nome: 'Noite solo', preco: 49.9, de: 56,
      desc: '1 pizza broto de qualquer sabor salgado e 1 refrigerante lata.',
      escolhas: [{ rotulo: 'Pizza broto', cats: ['tradicionais', 'especiais'] }] }
  ]
};
