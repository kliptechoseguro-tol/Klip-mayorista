const cartKey = 'klip-cart-v1';
const whatsapp = '';
const selector = document.querySelector('#select-product');
const quote = document.querySelector('#quote-cart');
const items = document.querySelector('#items');
const empty = document.querySelector('#empty');
const message = document.querySelector('#cart-message');
const copy = document.querySelector('#copy-cart');
const send = document.querySelector('#send-cart');
const status = document.querySelector('#copy-status');

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey));
    return Array.isArray(saved) ? saved.filter(item => item &&
      ['24 cm', '34 cm'].includes(item.medida) &&
      ['Blanco', 'Azul', 'Rojo'].includes(item.color) &&
      Number.isSafeInteger(item.cantidad) && item.cantidad > 0) : [];
  } catch {
    return [];
  }
}

const cart = readCart();
const line = item => `Amarre de teja, ${item.medida}, ${item.color}: ${item.cantidad} unidades`;

function resetMessage() {
  message.textContent = '';
  status.textContent = '';
  copy.hidden = true;
  send.hidden = true;
}

function render() {
  items.replaceChildren();
  cart.forEach((item, index) => {
    const row = document.createElement('li');
    row.textContent = line(item);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Quitar';
    remove.setAttribute('aria-label', 'Quitar ' + line(item));
    remove.addEventListener('click', () => {
      cart.splice(index, 1);
      save();
    });
    row.append(remove);
    items.append(row);
  });
  empty.hidden = cart.length > 0;
  quote.hidden = cart.length === 0;
  resetMessage();
}

function save() {
  try {
    localStorage.setItem(cartKey, JSON.stringify(cart));
  } catch {
    // The cart remains usable during this visit.
  }
  render();
}

selector.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(selector);
  const item = { medida: data.get('medida'), color: data.get('color'),
    cantidad: Number(data.get('cantidad')) };
  const existing = cart.find(entry => entry.medida === item.medida && entry.color === item.color);
  if (existing) existing.cantidad += item.cantidad;
  else cart.push(item);
  save();
  document.querySelector('#added').textContent = 'Agregado al carrito: ' + line(item);
  if (event.submitter?.name === 'cotizar') {
    document.querySelector('#carrito').scrollIntoView();
    quote.elements.cliente.focus({ preventScroll: true });
  }
});

quote.addEventListener('input', resetMessage);
quote.addEventListener('submit', event => {
  event.preventDefault();
  if (!cart.length) return;
  const data = new FormData(quote);
  const client = data.get('cliente').trim();
  const city = data.get('ciudad').trim();
  if (!client || !city) {
    const field = quote.elements[client ? 'ciudad' : 'cliente'];
    field.value = '';
    field.reportValidity();
    return;
  }
  const detail = data.get('detalle').trim();
  const lines = ['Hola, KLIP. Quisiera cotizar este pedido.', 'Nombre o empresa: ' + client,
    'Ciudad de entrega: ' + city, ...cart.map(line)];
  if (detail) lines.push('Detalle: ' + detail);
  message.textContent = lines.join('\n');
  copy.hidden = false;
  if (whatsapp) {
    send.href = 'https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(message.textContent);
    send.hidden = false;
  }
});

copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(message.textContent);
    status.textContent = 'Solicitud copiada.';
  } catch {
    status.textContent = 'Selecciona y copia el mensaje manualmente.';
  }
});

render();
