/* ====== Inicializar EmailJS ====== */
(function(){
  if(window.emailjs) {
    emailjs.init("X5y4D9phRiUA9bYwM"); 
  } else {
    console.warn("EmailJS SDK no cargado.");
  }
})();

/* ====== DOM GLOBAL ====== */
const carritoIconos = document.querySelectorAll('#carrito-icono');
const carritoPanel = document.getElementById('carrito-panel');
const cerrarCarritoBtns = document.querySelectorAll('#cerrar-carrito');
const overlay = document.getElementById('overlay');
const carritoItemsEl = document.getElementById('carrito-items');
const carritoTotalEl = document.getElementById('carrito-total');
const carritoCountEls = document.querySelectorAll('#carrito-count');
const btnYapeAll = document.querySelectorAll('#btn-yape');

const modalYape = document.getElementById('modal-yape');
const cerrarModalBtn = document.getElementById('cerrar-modal');
const formYape = document.getElementById('form-yape');
const montoPagoInput = document.getElementById('monto-pago');



/* ====== Estado: carrito persistente ====== */
const STORAGE_KEY = 'wayayo_cart_v1';
let carrito = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

function saveCart(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito)); }

/* ====== Render carrito ====== */
function renderCart(){
  if(!carritoItemsEl) return;
  carritoItemsEl.innerHTML = '';
  let total = 0;
  carrito.forEach((it, idx) => {
    total += it.precio * it.cantidad;
    const div = document.createElement('div');
    div.className = 'item';
    div.innerHTML = `
      <div style="flex:1">
        <strong>${it.nombre}</strong><br>
        <small>S/ ${it.precio.toFixed(2)} x ${it.cantidad}</small>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <button class="qty-minus" data-idx="${idx}">-</button>
        <div>${it.cantidad}</div>
        <button class="qty-plus" data-idx="${idx}">+</button>
        <div style="min-width:60px;text-align:right">S/ ${(it.precio*it.cantidad).toFixed(2)}</div>
      </div>
    `;
    carritoItemsEl.appendChild(div);
  });

  carritoTotalEl && (carritoTotalEl.textContent = total.toFixed(2));
  carritoCountEls.forEach(el => el.textContent = carrito.reduce((s,i)=>s+i.cantidad,0));
  if(montoPagoInput) montoPagoInput.value = total.toFixed(2);
  saveCart();

  // attach events
  document.querySelectorAll('.qty-plus').forEach(btn => btn.onclick = () => {
    const i = Number(btn.dataset.idx); carrito[i].cantidad++; saveCart(); renderCart();
  });
  document.querySelectorAll('.qty-minus').forEach(btn => btn.onclick = () => {
    const i = Number(btn.dataset.idx);
    if(carrito[i].cantidad > 1) carrito[i].cantidad--; else carrito.splice(i,1);
    saveCart(); renderCart();
  });
}

/* ====== Abrir/Cerrar carrito (iconos en cada página) ====== */
carritoIconos.forEach(icon => icon?.addEventListener('click', () => {
  if(carritoPanel) { carritoPanel.style.right = '20px'; overlay.style.display = 'block'; }
}));
cerrarCarritoBtns.forEach(btn => btn?.addEventListener('click', () => {
  if(carritoPanel) { carritoPanel.style.right = '-420px'; overlay.style.display = 'none'; }
}));
overlay?.addEventListener('click', () => {
  if(carritoPanel) { carritoPanel.style.right = '-420px'; overlay.style.display = 'none'; }
});

/* ====== Agregar productos desde botones (.btn-agregar) ====== */
document.querySelectorAll('.btn-agregar').forEach(btn => {
  btn.addEventListener('click', () => {
    const nombre = btn.dataset.producto;
    const precio = Number(btn.dataset.precio);
    const existing = carrito.find(i => i.nombre === nombre);
    if(existing) existing.cantidad++;
    else carrito.push({ nombre, precio, cantidad: 1 });
    saveCart(); renderCart();
    // Abrir el panel para feedback opcional:
    if(carritoPanel) { carritoPanel.style.right = '20px'; overlay.style.display = 'block'; }
  });
});

/* ====== Pago con Yape: abrir modal desde cualquier btn-yape ====== */
btnYapeAll.forEach(b => b?.addEventListener('click', () => {
  if(!modalYape) return;
  modalYape.style.display = 'flex';
}));

cerrarModalBtn?.addEventListener('click', () => {
  modalYape.style.display = 'none';
});

/* ====== Enviar confirmación de pago Yape via EmailJS ====== */
/* REEMPLAZA service/template por los tuyos en EmailJS */
formYape?.addEventListener('submit', (e) => {
  e.preventDefault();
  if(typeof emailjs === 'undefined'){
    alert('EmailJS no cargado. Revisa tu conexión.');
    return;
  }

  const nombre = formYape.nombre?.value || '';
  const email = formYape.email?.value || '';
  const monto = formYape.monto?.value || montoPagoInput?.value || '0.00';

  const templateParams = {
    nombre_cliente: nombre,
    email_cliente: email,
    monto_total: monto
  };

  // <-- REEMPLAZA con tu Service ID y Template ID -->
  emailjs.send('service_wayayo','mensaje-pv1', templateParams)
    .then(() => {
      // Mensaje de éxito, cerrar modal y vaciar carrito
      showToast('✅ Registro confirmado. Revisa tu correo.');
      modalYape.style.display = 'none';
      carrito = []; saveCart(); renderCart();
    })
    .catch(err => {
      console.error('EmailJS error', err);
      showToast('❌ Error enviando confirmación. Revisa consola.');
    });
});

/* ====== Reservas: enviar formulario (EmailJS) ====== */
const formReserva = document.getElementById('reserva-form');
const mensajeReserva = document.getElementById('mensaje-reserva');

formReserva?.addEventListener('submit', (e) => {
  e.preventDefault();
  if(typeof emailjs === 'undefined'){ alert('EmailJS no cargado'); return; }

  const formData = new FormData(formReserva);
  const params = {
    nombre: formData.get('nombre'),
    email: formData.get('email'),
    fecha: formData.get('fecha'),
    hora: formData.get('hora'),
    personas: formData.get('personas')
  };


  emailjs.send('service_wayayo','reserva01', params)
    .then(() => {
      mensajeReserva && (mensajeReserva.textContent = '✅ Reserva enviada. Revisa tu correo.');
      formReserva.reset();
    })
    .catch(err => {
      console.error('Reserva error', err);
      mensajeReserva && (mensajeReserva.textContent = '❌ Error al enviar reserva.');
    });
});

/* ====== Simple toast====== */
function showToast(msg){
  alert(msg); 
}

/* ====== Carrusel básico ====== */
(function initCarousel(){
  const carousel = document.querySelector('.carousel');
  if(!carousel) return;
  const items = carousel.querySelectorAll('.carousel-item');
  let idx = 0;
  const prev = document.querySelector('.carousel-btn.prev');
  const next = document.querySelector('.carousel-btn.next');
  function show(n){ idx = (n + items.length) % items.length; carousel.style.transform = `translateX(${-idx*100}%)`; }
  prev?.addEventListener('click', ()=> show(idx-1));
  next?.addEventListener('click', ()=> show(idx+1));
  let interval = setInterval(()=> show(idx+1), 7000);
  carousel.parentElement.addEventListener('mouseenter', ()=> clearInterval(interval));
  carousel.parentElement.addEventListener('mouseleave', ()=> interval = setInterval(()=> show(idx+1), 5000));
})();

/* ====== Inicial render ====== */
renderCart();
