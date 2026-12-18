/* =========================================================================
   Fornalha Pizzaria · comportamento da página
   Os dados (cardápio, horários, bairros…) ficam em js/config.js.
   ========================================================================= */
{
  const C = window.PIZZARIA;
  const $ = (id) => document.getElementById(id);
  const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const brl = (v) => money.format(v);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const IMG = 'assets/img/';
  const PIZZA_CATS = ['tradicionais', 'especiais'];
  const isPizza = (it) => PIZZA_CATS.includes(it.cat);
  const hasSizes = (it) => Array.isArray(it.preco);
  const minPrice = (it) => (hasSizes(it) ? Math.min(...it.preco.filter((p) => p != null)) : it.preco);
  const byId = (id) => C.cardapio.find((i) => i.id === id) || C.combos.find((i) => i.id === id);
  const TAGS = { veg: 'Vegetariana', picante: 'Picante', top: 'Mais pedida', novo: 'Novo' };
  const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const store = {
    get(k, d) { try { const v = localStorage.getItem('fornalha-' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('fornalha-' + k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } }
  };

  /* ---------- Toast ---------- */
  let toastT;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ---------- Modo prévia (link personalizado para um cliente em potencial) ----------
     ?para=Nome_do_Negócio  troca o nome da marca no site ("_" vira espaço)
     &wa=5511999998888      os pedidos de teste vão para esse WhatsApp (o do próprio negócio)
     Quem fez a prévia vem de "vendedor" no config.js (ou de &por=Nome&porwa=55119…). */
  const qs = new URLSearchParams(location.search);
  const para = (qs.get('para') || '').replace(/_/g, ' ').trim().slice(0, 60);
  if (para) {
    const oldName = C.nome;
    C.nome = para;
    const digits = (qs.get('wa') || '').replace(/\D/g, '');
    if (digits.length >= 12) {
      C.whatsapp = digits;
      const n = digits.slice(4);
      C.telefone = '(' + digits.slice(2, 4) + ') ' + n.slice(0, n.length - 4) + '-' + n.slice(-4);
    }
    if (qs.get('tel')) C.telefone = qs.get('tel').slice(0, 30);
    document.title = para + ' · prévia do site';
    document.querySelectorAll('.logo span').forEach((s) => { s.firstChild.textContent = para; });
    document.querySelectorAll('.logo').forEach((a) => a.setAttribute('aria-label', para + ', início'));
    const foot = document.querySelector('.foot-base p');
    if (foot) foot.innerHTML = '© ' + new Date().getFullYear() + ' ' + esc(para) + '. Prévia de site: fotos, cardápio, preços e endereços são exemplos.';
    const V = C.vendedor || {};
    const por = (qs.get('por') || V.nome || '').trim().slice(0, 40);
    const porwa = (qs.get('porwa') || V.whatsapp || '').replace(/\D/g, '');
    const bar = document.createElement('div');
    bar.className = 'preview-bar';
    bar.innerHTML = '<span>Prévia do site da <b>' + esc(para) + '</b>' + (por ? ' feita por ' + esc(por) : '') +
      '. Faça um pedido de teste: ele chega no WhatsApp da loja.</span>' +
      (porwa.length >= 12 ? '<a href="https://wa.me/' + porwa + '?text=' + encodeURIComponent('Oi! Vi a prévia do site da ' + para + ' e quero saber mais.') +
        '" target="_blank" rel="noopener">Quero este site</a>' : '');
    document.getElementById('top').prepend(bar);
    document.body.classList.add('is-preview');
    void oldName;
  }

  /* ---------- Links de contato ---------- */
  const waUrl = (text) => 'https://wa.me/' + C.whatsapp + (text ? '?text=' + encodeURIComponent(text) : '');
  const hello = waUrl('Olá! Gostaria de fazer um pedido.');
  ['heroWa', 'finalWa', 'waFloat', 'soWa', 'faqWa'].forEach((id) => { $(id).href = hello; });
  $('finalTel').textContent = C.telefone;
  const ig = 'https://instagram.com/' + C.instagram;
  $('igLink').href = ig;
  $('soIg').href = ig;
  $('igHandle').textContent = '@' + C.instagram;
  if ($('ano')) $('ano').textContent = new Date().getFullYear();
  $('pedMin').textContent = brl(C.pedidoMinimo);
  $('heroTempo').textContent = C.tempoEntrega.replace(' a ', '–');
  const marg = C.cardapio.find((i) => i.id === 'margherita');
  if (marg) $('heroPrice').textContent = brl(marg.preco[2]).replace(',00', '');

  /* ---------- Cabeçalho ---------- */
  const top = $('top');
  const onScroll = () => top.classList.toggle('solid', window.scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const nav = $('nav');
  const menuBtn = $('menuBtn');
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
    top.classList.add('solid');
  });
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });

  /* ---------- Horário: aberto agora? ---------- */
  const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
  const fmtH = (hhmm) => { let [h, m] = hhmm.split(':').map(Number); h %= 24; return h + 'h' + (m ? String(m).padStart(2, '0') : ''); };
  function openState(now) {
    const d = now.getDay();
    const mins = now.getHours() * 60 + now.getMinutes();
    const today = C.horarios[d];
    const prev = C.horarios[(d + 6) % 7];
    if (prev && toMin(prev[1]) > 1440 && mins < toMin(prev[1]) - 1440) return { open: true, fecha: prev[1] };
    if (today && mins >= toMin(today[0]) && mins < toMin(today[1])) return { open: true, fecha: today[1] };
    if (today && mins < toMin(today[0])) return { open: false, quando: 'hoje às ' + fmtH(today[0]) };
    for (let k = 1; k <= 7; k++) {
      const h = C.horarios[(d + k) % 7];
      if (h) return { open: false, quando: (k === 1 ? 'amanhã' : DIAS[(d + k) % 7].toLowerCase()) + ' às ' + fmtH(h[0]) };
    }
    return { open: false, quando: '' };
  }
  const st = openState(new Date());
  const status = $('status');
  status.classList.add(st.open ? 'open' : 'closed');
  status.querySelector('span').textContent = st.open
    ? 'Aberto agora · entrega em ' + C.tempoEntrega
    : 'Fechado agora' + (st.quando ? ' · abrimos ' + st.quando : '');

  // Lista de horários (começa na segunda)
  const order = [1, 2, 3, 4, 5, 6, 0];
  const today = new Date().getDay();
  const range = (h) => (h ? fmtH(h[0]) + ' às ' + fmtH(h[1]) : '');
  $('hours').innerHTML = order.map((d) => {
    const h = C.horarios[d];
    return '<li class="' + (d === today ? 'today' : '') + '"><span>' + DIAS[d] + (d === today ? ' (hoje)' : '') + '</span>' +
      (h ? '<span>' + range(h) + '</span>' : '<span class="off">Fechado</span>') + '</li>';
  }).join('');
  // Rodapé: agrupa dias seguidos com o mesmo horário
  const groups = [];
  order.forEach((d) => {
    const key = range(C.horarios[d]);
    const g = groups[groups.length - 1];
    if (g && g.key === key) g.days.push(d); else groups.push({ key, days: [d] });
  });
  const short = (d) => DIAS[d].slice(0, 3).toLowerCase();
  $('footHours').innerHTML = groups.map((g) => {
    const label = g.days.length === 1 ? DIAS[g.days[0]] : short(g.days[0]).replace(/^./, (c) => c.toUpperCase()) + ' a ' + short(g.days[g.days.length - 1]);
    return '<li><span>' + label + '</span><span>' + (g.key ? g.key.replace(' às ', '–') : 'Fechado') + '</span></li>';
  }).join('');

  /* ---------- Contato no rodapé e unidades ---------- */
  const maps = (q) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  $('footContact').innerHTML =
    '<li><svg><use href="#i-wa"/></svg><a href="' + hello + '" target="_blank" rel="noopener">' + esc(C.telefone) + '</a></li>' +
    C.unidades.map((u) => '<li><svg><use href="#i-pin"/></svg><span>' + esc(u.endereco) + '</span></li>').join('');
  $('unitList').innerHTML = C.unidades.map((u) =>
    '<article class="unit"><h3>' + esc(u.nome) + '</h3>' +
    '<p><svg><use href="#i-pin"/></svg><span>' + esc(u.endereco) + '</span></p>' +
    '<p><svg><use href="#i-flame"/></svg><span>' + esc(u.detalhe) + '</span></p>' +
    '<div class="links"><a href="' + maps(u.endereco) + '" target="_blank" rel="noopener">Como chegar <svg><use href="#i-arrow"/></svg></a>' +
    '<a href="tel:' + u.telefone.replace(/\D/g, '') + '"><svg><use href="#i-phone"/></svg>' + esc(u.telefone) + '</a></div></article>'
  ).join('');

  /* ---------- Faixa de sabores ---------- */
  const names = C.cardapio.filter(isPizza).map((i) => i.nome);
  const tick = '<span>' + names.map((n) => esc(n) + '<svg><use href="#i-flame"/></svg>').join('') + '</span>';
  $('ticker').innerHTML = tick + tick;

  /* ---------- Cardápio ---------- */
  const tabsData = [{ id: 'todos', nome: 'Todos' }].concat(C.categorias);
  const menu = { cat: 'todos', q: '' };
  $('tabs').innerHTML = tabsData.map((t) => {
    const n = t.id === 'todos' ? C.cardapio.length : C.cardapio.filter((i) => i.cat === t.id).length;
    return '<button class="tab" role="tab" type="button" data-cat="' + t.id + '" aria-selected="' + (t.id === 'todos') + '">' + esc(t.nome) + '<small>' + n + '</small></button>';
  }).join('');

  const tagHtml = (it) => (it.tags || []).map((t) => '<span class="tag tg-' + t + '">' + TAGS[t] + '</span>').join('');
  const cardHtml = (it) =>
    '<article class="card" data-id="' + it.id + '">' +
      '<div class="card-pic"><img src="' + IMG + it.img + '" alt="Pizza ' + esc(it.nome) + '" loading="lazy" width="800" height="600" /><div class="tags">' + tagHtml(it) + '</div></div>' +
      '<div class="card-body"><h3>' + esc(it.nome) + '</h3><p>' + esc(it.desc) + '</p>' +
      '<div class="card-foot"><div class="price"><small>a partir de</small><b>' + brl(minPrice(it)) + '</b></div>' +
      '<button class="plus" type="button" aria-label="Escolher ' + esc(it.nome) + '"><svg><use href="#i-plus"/></svg></button></div></div>' +
    '</article>';
  const rowHtml = (it) =>
    '<div class="row" data-id="' + it.id + '"><div><h4>' + esc(it.nome) + ' ' + tagHtml(it) + '</h4><p>' + esc(it.desc) + '</p></div>' +
    '<span class="rp">' + (hasSizes(it) ? '<small>a partir de</small>' : '') + brl(minPrice(it)) + '</span>' +
    '<button class="plus" type="button" aria-label="Adicionar ' + esc(it.nome) + '"><svg><use href="#i-plus"/></svg></button></div>';

  function renderMenu() {
    const q = norm(menu.q.trim());
    const items = C.cardapio.filter((i) =>
      (menu.cat === 'todos' || i.cat === menu.cat) &&
      (!q || norm(i.nome + ' ' + i.desc + ' ' + (i.tags || []).map((t) => TAGS[t]).join(' ')).includes(q))
    );
    $('grid').innerHTML = items.filter(isPizza).map(cardHtml).join('');
    $('list').innerHTML = C.categorias.filter((c) => !PIZZA_CATS.includes(c.id)).map((c) => {
      const rows = items.filter((i) => i.cat === c.id);
      return rows.length ? '<div class="list-group"><h3>' + esc(c.nome) + '</h3>' + rows.map(rowHtml).join('') + '</div>' : '';
    }).join('');
    $('empty').hidden = items.length > 0;
  }
  renderMenu();

  $('tabs').addEventListener('click', (e) => {
    const b = e.target.closest('.tab');
    if (!b) return;
    menu.cat = b.dataset.cat;
    document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', t === b));
    renderMenu();
  });
  $('busca').addEventListener('input', (e) => { menu.q = e.target.value; renderMenu(); });
  $('cardapio').addEventListener('click', (e) => {
    const el = e.target.closest('[data-id]');
    if (el) openItem(byId(el.dataset.id));
  });

  /* ---------- Combos ---------- */
  $('comboGrid').innerHTML = C.combos.map((c) =>
    '<article class="combo' + (c.destaque ? ' hot' : '') + '">' + (c.destaque ? '<span class="flag">O mais pedido</span>' : '') +
    '<h3>' + esc(c.nome) + '</h3><p>' + esc(c.desc) + '</p>' +
    '<div class="cp"><b>' + brl(c.preco) + '</b>' + (c.de ? '<s>' + brl(c.de) + '</s>' : '') + '</div>' +
    '<button class="btn ' + (c.destaque ? 'btn-light' : 'btn-red') + '" type="button" data-combo="' + c.id + '">Montar combo <svg><use href="#i-arrow"/></svg></button></article>'
  ).join('');
  $('comboGrid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-combo]');
    if (b) openItem(byId(b.dataset.combo));
  });
  $('copyCoupon').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('BEMVINDO10'); toast('Cupom BEMVINDO10 copiado'); }
    catch (e) { toast('Cupom: BEMVINDO10'); }
  });

  /* ---------- Janela do produto ---------- */
  const modal = $('modal');
  let cur = null;
  let qty = 1;

  function chip(name, value, checked, title, sub, extra, disabled) {
    return '<label class="chip"><input type="radio" name="' + name + '" value="' + value + '"' + (checked ? ' checked' : '') + (disabled ? ' disabled' : '') + ' />' +
      '<span><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + (extra ? '<em>' + extra + '</em>' : '') + '</span></label>';
  }

  function openItem(it) {
    if (!it) return;
    cur = it;
    qty = 1;
    $('mQty').textContent = qty;
    $('mTitle').textContent = it.nome;
    $('mDesc').textContent = it.desc;
    $('mObs').value = '';
    const pic = $('mPic');
    pic.className = 'm-pic' + (it.img ? '' : ' flat');
    pic.innerHTML = it.img ? '<img src="' + IMG + it.img + '" alt="" />' : '<svg><use href="#i-' + (it.cat === 'bebidas' ? 'bag' : 'flame') + '"/></svg>';
    let h = '';
    if (it.escolhas) {
      it.escolhas.forEach((e, i) => {
        const opts = C.cardapio.filter((x) => e.cats.includes(x.cat));
        h += '<label class="field" for="cmb' + i + '"><span>' + esc(e.rotulo) + '</span><select id="cmb' + i + '" data-esc="' + i + '">' +
          opts.map((o) => '<option value="' + o.id + '">' + esc(o.nome) + '</option>').join('') + '</select></label>';
      });
    } else if (hasSizes(it)) {
      const def = it.preco[1] != null ? 1 : 0;
      h += '<fieldset class="opt"><legend>Tamanho</legend><div class="chips">' +
        C.tamanhos.map((t, i) => it.preco[i] == null ? '' :
          chip('tam', i, i === def, t.nome, t.fatias + ' fatias · ' + t.cm + ' cm', brl(it.preco[i]))).join('') + '</div></fieldset>';
      const partners = C.cardapio.filter((x) => x.id !== it.id && (isPizza(it) ? isPizza(x) : x.cat === it.cat));
      h += '<label class="field" for="mHalf"><span>Meio a meio <small style="font-weight:500;color:var(--ink-2)">· na média e na grande, cobra o sabor mais caro</small></span>' +
        '<select id="mHalf"><option value="">Pizza inteira de ' + esc(it.nome) + '</option>' +
        partners.map((p) => '<option value="' + p.id + '">Metade ' + esc(it.nome) + ', metade ' + esc(p.nome) + '</option>').join('') + '</select></label>';
      const bordas = C.bordas.filter((b) => (isPizza(it) ? b.id !== 'chocolate' : ['tradicional', 'chocolate'].includes(b.id)));
      h += '<fieldset class="opt"><legend>Borda</legend><div class="radios">' +
        bordas.map((b, i) => chip('borda', b.id, i === 0, esc(b.nome), '', b.preco ? '+ ' + brl(b.preco) : 'Grátis')).join('') + '</div></fieldset>';
    }
    $('mOpts').innerHTML = h;
    syncHalf();
    updateTotal();
    if (!modal.open) modal.showModal();
    document.body.classList.add('lock');
  }

  function choice() {
    const it = cur;
    if (it.escolhas) {
      const picks = it.escolhas.map((e, i) => e.rotulo + ': ' + byId($('cmb' + i).value).nome);
      return { unit: it.preco, detalhe: picks.join(' · '), key: picks.join('|') };
    }
    if (!hasSizes(it)) return { unit: it.preco, detalhe: it.desc, key: '' };
    const ti = Number((modal.querySelector('input[name="tam"]:checked') || {}).value || 0);
    const halfId = $('mHalf').value;
    const half = halfId ? byId(halfId) : null;
    const borda = C.bordas.find((b) => b.id === (modal.querySelector('input[name="borda"]:checked') || {}).value) || C.bordas[0];
    let base = it.preco[ti];
    if (half && half.preco[ti] != null) base = Math.max(base, half.preco[ti]);
    const parts = [C.tamanhos[ti].nome];
    if (half) parts.push('meio a meio');
    if (borda.preco) parts.push('borda ' + borda.nome.replace('Recheada com ', '').toLowerCase());
    return { unit: base + borda.preco, detalhe: parts.join(' · '), key: [ti, halfId, borda.id].join('|'), nome: half ? it.nome + ' / ' + half.nome : it.nome };
  }

  // Meio a meio só nos tamanhos média e grande
  function syncHalf() {
    const sel = $('mHalf');
    if (!sel) return;
    const ti = Number((modal.querySelector('input[name="tam"]:checked') || {}).value || 0);
    const ok = ti > 0;
    sel.disabled = !ok;
    if (!ok) sel.value = '';
    [...sel.options].forEach((o) => {
      if (!o.value) return;
      const p = byId(o.value);
      o.disabled = p.preco[ti] == null;
    });
    if (sel.selectedOptions[0] && sel.selectedOptions[0].disabled) sel.value = '';
  }

  function updateTotal() {
    $('mTotal').textContent = brl(choice().unit * qty);
  }

  $('mOpts').addEventListener('change', (e) => {
    if (e.target.name === 'tam') syncHalf();
    updateTotal();
  });
  $('mMinus').addEventListener('click', () => { qty = Math.max(1, qty - 1); $('mQty').textContent = qty; updateTotal(); });
  $('mPlus').addEventListener('click', () => { qty = Math.min(20, qty + 1); $('mQty').textContent = qty; updateTotal(); });
  const closeModal = () => modal.close();
  $('mClose').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  modal.addEventListener('close', () => { if (!drawer.classList.contains('open')) document.body.classList.remove('lock'); });
  $('mForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const c = choice();
    const obs = $('mObs').value.trim();
    addToCart({
      key: cur.id + '|' + c.key + '|' + obs,
      id: cur.id,
      nome: c.nome || cur.nome,
      tipo: cur.escolhas ? 'combo' : cur.cat,
      detalhe: cur.cat === 'bebidas' ? '' : c.detalhe,
      obs,
      img: cur.img || '',
      unit: c.unit,
      qty
    });
    closeModal();
  });

  /* ---------- Carrinho ---------- */
  let cart = store.get('cart', []);
  if (!Array.isArray(cart)) cart = [];
  let cupom = null;
  const drawer = $('drawer');
  const scrim = $('scrim');

  function addToCart(item) {
    const same = cart.find((i) => i.key === item.key);
    if (same) same.qty += item.qty; else cart.push(item);
    saveCart();
    const n = $('cartCount');
    n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop');
    toast(item.qty + '× ' + item.nome + ' no carrinho');
  }
  function saveCart() { store.set('cart', cart); renderCart(); }

  const subtotal = () => cart.reduce((s, i) => s + i.unit * i.qty, 0);
  const tipo = () => (document.querySelector('input[name="tipo"]:checked') || {}).value || 'entrega';
  const bairro = () => C.bairros.find((b) => b.nome === $('cBairro').value);
  function desconto(sub) {
    if (!cupom) return 0;
    if (cupom.minimo && sub < cupom.minimo) return 0;
    return cupom.tipo === 'pct' ? Math.round(sub * cupom.valor) / 100 : Math.min(cupom.valor, sub);
  }
  function totals() {
    const sub = subtotal();
    const b = bairro();
    const taxa = tipo() === 'entrega' && b ? b.taxa : 0;
    const desc = desconto(sub);
    return { sub, taxa, desc, tot: Math.max(0, sub + taxa - desc) };
  }

  function renderCart() {
    const count = cart.reduce((s, i) => s + i.qty, 0);
    $('cartCount').hidden = !count;
    $('cartCount').textContent = count;
    $('dEmpty').hidden = count > 0;
    $('checkout').hidden = !count;
    $('dFoot').hidden = !count;
    $('dItems').innerHTML = cart.map((i, k) =>
      '<li class="d-item">' + (i.img ? '<img src="' + IMG + esc(i.img) + '" alt="" />' : '<span class="ph"><svg><use href="#i-' + (i.tipo === 'bebidas' ? 'bag' : 'flame') + '"/></svg></span>') +
      '<div><h4>' + esc(i.nome) + '</h4>' + (i.detalhe ? '<p>' + esc(i.detalhe) + '</p>' : '') + (i.obs ? '<p>Obs.: ' + esc(i.obs) + '</p>' : '') +
      '<div class="qty"><button type="button" data-dec="' + k + '" aria-label="Diminuir"><svg><use href="#i-minus"/></svg></button><output>' + i.qty + '</output>' +
      '<button type="button" data-inc="' + k + '" aria-label="Aumentar"><svg><use href="#i-plus"/></svg></button></div></div>' +
      '<div><div class="ip">' + brl(i.unit * i.qty) + '</div><button class="rm" type="button" data-rm="' + k + '">Remover</button></div></li>'
    ).join('');
    const t = totals();
    $('sSub').textContent = brl(t.sub);
    $('sTaxaL').textContent = tipo() === 'entrega' ? 'Entrega' + (bairro() ? ' · ' + bairro().nome : '') : 'Retirada na loja';
    $('sTaxa').textContent = tipo() === 'entrega' && !bairro() ? 'Escolha o bairro' : (t.taxa ? brl(t.taxa) : 'Grátis');
    $('sDescRow').hidden = !t.desc;
    $('sDesc').textContent = '− ' + brl(t.desc);
    $('sTot').textContent = brl(t.tot);
    if (cupom && cupom.minimo && t.sub < cupom.minimo) {
      setCupomMsg('O cupom ' + cupom.code + ' vale para pedidos a partir de ' + brl(cupom.minimo) + '.', 'bad');
    } else if (cupom) setCupomMsg('Cupom ' + cupom.code + ' aplicado: ' + cupom.texto + '.', 'ok');
    const bar = $('cartBar');
    bar.hidden = !count;
    document.body.classList.toggle('has-bar', count > 0);
    $('cartBarN').textContent = count + (count === 1 ? ' item' : ' itens');
    $('cartBarT').textContent = brl(t.tot);
  }

  $('dItems').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const k = Number(b.dataset.inc ?? b.dataset.dec ?? b.dataset.rm);
    if (!cart[k]) return;
    if ('inc' in b.dataset) cart[k].qty = Math.min(20, cart[k].qty + 1);
    if ('dec' in b.dataset) cart[k].qty -= 1;
    if ('rm' in b.dataset || cart[k].qty < 1) cart.splice(k, 1);
    saveCart();
  });

  function openCart() {
    drawer.classList.add('open');
    drawer.removeAttribute('inert');
    drawer.setAttribute('aria-hidden', 'false');
    scrim.hidden = false;
    document.body.classList.add('lock');
    $('cartClose').focus();
  }
  function closeCart() {
    drawer.classList.remove('open');
    drawer.setAttribute('inert', '');
    drawer.setAttribute('aria-hidden', 'true');
    scrim.hidden = true;
    document.body.classList.remove('lock');
  }
  $('cartOpen').addEventListener('click', openCart);
  $('cartBar').addEventListener('click', openCart);
  $('cartClose').addEventListener('click', closeCart);
  scrim.addEventListener('click', closeCart);
  $('dEmptyBtn').addEventListener('click', closeCart);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('open')) closeCart(); });

  /* ---------- Formulário de entrega ---------- */
  $('cBairro').innerHTML = '<option value="">Selecione o bairro</option>' +
    C.bairros.map((b) => '<option value="' + esc(b.nome) + '">' + esc(b.nome) + ' · ' + (b.taxa ? brl(b.taxa) : 'entrega grátis') + '</option>').join('');
  $('cLoja').innerHTML = C.unidades.map((u) => '<option value="' + esc(u.nome) + '">' + esc(u.nome) + ' · ' + esc(u.endereco) + '</option>').join('');

  const FIELDS = ['cNome', 'cTel', 'cBairro', 'cEnd', 'cLoja', 'cPag', 'cTroco'];
  const saved = store.get('cliente', {});
  FIELDS.forEach((id) => { if (saved[id] != null) $(id).value = saved[id]; });
  if (saved.tipo === 'retirada') $('tipoRetirada').checked = true;

  function syncForm() {
    const ret = tipo() === 'retirada';
    $('entregaFields').hidden = ret;
    $('lojaField').hidden = !ret;
    $('trocoField').hidden = $('cPag').value !== 'Dinheiro';
    const data = { tipo: tipo() };
    FIELDS.forEach((id) => { data[id] = $(id).value; });
    store.set('cliente', data);
    renderCart();
  }
  $('checkout').addEventListener('input', (e) => { e.target.closest('.field')?.classList.remove('bad'); syncForm(); });
  $('checkout').addEventListener('change', syncForm);
  $('checkout').addEventListener('submit', (e) => e.preventDefault());

  // Máscara simples de telefone
  $('cTel').addEventListener('input', (e) => {
    const d = e.target.value.replace(/\D/g, '').slice(0, 11);
    let v = d;
    if (d.length > 2) v = '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length > 7) v = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4);
    e.target.value = v;
  });

  /* ---------- Cupom ---------- */
  function setCupomMsg(msg, cls) {
    const m = $('cupomMsg');
    m.textContent = msg;
    m.className = 'cupom-msg ' + (cls || '');
  }
  function applyCupom() {
    const code = $('cCupom').value.trim().toUpperCase();
    if (!code) { cupom = null; setCupomMsg(''); renderCart(); return; }
    const c = C.cupons[code];
    if (!c) { cupom = null; setCupomMsg('Cupom não encontrado. Confira se digitou certinho.', 'bad'); renderCart(); return; }
    cupom = Object.assign({ code }, c);
    renderCart();
  }
  $('cupomBtn').addEventListener('click', applyCupom);
  $('cCupom').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); applyCupom(); } });

  /* ---------- Enviar pelo WhatsApp ---------- */
  $('sendWa').addEventListener('click', () => {
    const err = $('formErr');
    const bad = [];
    const need = ['cNome', 'cTel'].concat(tipo() === 'entrega' ? ['cBairro', 'cEnd'] : []);
    need.forEach((id) => {
      const v = $(id).value.trim();
      const ok = id === 'cTel' ? v.replace(/\D/g, '').length >= 10 : !!v;
      $(id).closest('.field').classList.toggle('bad', !ok);
      if (!ok) bad.push(id);
    });
    const t = totals();
    if (!cart.length) { err.textContent = 'Adicione pelo menos um item.'; return; }
    if (bad.length) {
      err.textContent = 'Preencha os campos marcados para continuar.';
      $(bad[0]).focus();
      return;
    }
    if (tipo() === 'entrega' && t.sub < C.pedidoMinimo) {
      err.textContent = 'O pedido mínimo para entrega é de ' + brl(C.pedidoMinimo) + '.';
      return;
    }
    err.textContent = '';

    const L = [];
    L.push('*Novo pedido · ' + C.nome + '*', '');
    cart.forEach((i) => {
      L.push(i.qty + 'x ' + (i.tipo === 'combo' ? '' : (PIZZA_CATS.includes(i.tipo) ? 'Pizza ' : (i.tipo === 'doces' ? 'Pizza doce ' : ''))) + i.nome + ' · ' + brl(i.unit * i.qty));
      if (i.detalhe) L.push('   ' + i.detalhe);
      if (i.obs) L.push('   Obs.: ' + i.obs);
    });
    L.push('', 'Subtotal: ' + brl(t.sub));
    if (tipo() === 'entrega') L.push('Entrega (' + $('cBairro').value + '): ' + (t.taxa ? brl(t.taxa) : 'grátis'));
    if (t.desc) L.push('Desconto (' + cupom.code + '): − ' + brl(t.desc));
    L.push('*Total: ' + brl(t.tot) + '*', '');
    L.push('*Cliente:* ' + $('cNome').value.trim());
    L.push('*Telefone:* ' + $('cTel').value.trim());
    if (tipo() === 'entrega') L.push('*Entrega em:* ' + $('cEnd').value.trim() + ' · ' + $('cBairro').value);
    else L.push('*Retirada na unidade:* ' + $('cLoja').value);
    L.push('*Pagamento:* ' + $('cPag').value + ($('cPag').value === 'Dinheiro' && $('cTroco').value.trim() ? ' (troco para R$ ' + $('cTroco').value.trim() + ')' : ''));

    const a = document.createElement('a');
    a.href = waUrl(L.join('\n'));
    a.target = '_blank';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    const now = openState(new Date());
    toast(now.open ? 'Pedido pronto no WhatsApp. É só enviar a mensagem!' : 'Estamos fechados agora: seu pedido será confirmado na abertura.');
  });

  /* ---------- Bairros ---------- */
  const bList = $('bairros');
  bList.innerHTML = C.bairros.map((b) =>
    '<li data-n="' + esc(norm(b.nome)) + '"><b>' + esc(b.nome) + '</b><span>' +
    (b.taxa ? 'Taxa ' + brl(b.taxa) : '<span class="free">Entrega grátis</span>') + ' · ' + esc(b.tempo) + '</span></li>'
  ).join('');
  $('bairroBusca').addEventListener('input', (e) => {
    const q = norm(e.target.value.trim());
    const res = $('bairroRes');
    bList.classList.toggle('filtering', !!q);
    let hits = [];
    bList.querySelectorAll('li').forEach((li) => {
      const m = !!q && li.dataset.n.includes(q);
      li.classList.toggle('match', m);
      if (m) hits.push(li);
    });
    if (!q) { res.textContent = ''; return; }
    if (!hits.length) {
      res.innerHTML = 'Ainda não entregamos nesse bairro. Você pode <b>retirar na loja</b> ou falar com a gente pelo WhatsApp.';
      return;
    }
    const b = C.bairros.find((x) => norm(x.nome) === hits[0].dataset.n);
    res.innerHTML = '<span class="ok">Entregamos em ' + esc(b.nome) + '!</span> ' +
      (b.taxa ? 'Taxa de <b>' + brl(b.taxa) + '</b>' : '<b>Entrega grátis</b>') + ', em ' + esc(b.tempo) + '.';
  });

  /* ---------- Início ---------- */
  syncForm();
}
