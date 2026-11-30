const commercialWhatsApp = '';
const form = document.querySelector('#quote');
const message = document.querySelector('#mensaje');
const copy = document.querySelector('#copiar');
const send = document.querySelector('#enviar');
const status = document.querySelector('#estado');
const product = new URLSearchParams(location.search).get('producto');

if (Array.from(form.elements.producto.options).some(option => option.value === product)) {
  form.elements.producto.value = product;
}

form.addEventListener('input', () => {
  message.textContent = '';
  copy.hidden = true;
  send.hidden = true;
  status.hidden = true;
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(form);
  const city = fields.get('ciudad').trim();
  if (!city) {
    form.elements.ciudad.value = '';
    form.elements.ciudad.reportValidity();
    return;
  }
  const detail = fields.get('detalle').trim();
  const lines = [
    'Hola, KLIP. Quisiera cotizar un pedido al por mayor.',
    'Producto: ' + fields.get('producto'),
    'Cantidad: ' + fields.get('cantidad') + ' unidades',
    'Ciudad de entrega: ' + city
  ];
  if (detail) lines.push('Detalle: ' + detail);
  message.textContent = lines.join('\n');
  copy.hidden = false;
  status.hidden = true;
  if (commercialWhatsApp) {
    send.href = 'https://wa.me/' + commercialWhatsApp + '?text=' + encodeURIComponent(message.textContent);
    send.hidden = false;
  }
});

copy.addEventListener('click', async () => {
  status.hidden = false;
  try {
    await navigator.clipboard.writeText(message.textContent);
    status.textContent = 'Solicitud copiada.';
  } catch {
    status.textContent = 'Selecciona el mensaje y cópialo manualmente.';
  }
});
