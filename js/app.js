/* =====================================================
   ★★★  PENGATURAN YANG BISA ANDA EDIT  ★★★
   ===================================================== */

/* --- GANTI NOMOR WHATSAPP DI SINI ---
   Format: kode negara + nomor, TANPA tanda +, spasi, atau 0 di depan.
   Contoh: nomor 0812-3456-7890  ->  "6281234567890"                  */
const WHATSAPP_NUMBER = "6285220868026";

/* Nama toko yang muncul di pesan WhatsApp */
const SHOP_NAME = "Adun's Pet Care";

/* --- DAFTAR PRODUK (data contoh) ---
   id       : harus unik (angka berbeda untuk tiap produk)
   name     : nama produk
   category : "Perawatan", "Makanan", atau "Aksesori" (boleh tambah kategori baru)
   price    : harga dalam Rupiah (angka saja, tanpa titik)
   img      : alamat gambar. Ganti dengan foto Anda sendiri bila ada.
              (picsum.photos/seed/xxx/600/450 -> ganti kata "xxx" untuk gambar lain)
   desc     : deskripsi singkat                                        */
const FEATURED_PRODUCTS = [
  {
    id: 9,
    name: "Whiskas Adult",
    category: "Makanan",
    price: 15000,
    img: "assets/makanan_basah-removebg.png",
    desc: "Makanan kucing berkualitas. Periksa petunjuk usia dan takaran saji pada kemasan sebelum diberikan.",
    isFeatured: true
  },
  {
    id: 10,
    name: "Whiskas Junior",
    category: "Makanan",
    price: 18000,
    img: "assets/makanan_basah-removebg.png",
    desc: "Nutrisi untuk mendukung kesehatan dan perkembangan kucing. Ikuti panduan pemberian pada kemasan.",
    isFeatured: true
  },
  {
    id: 11,
    name: "Whiskas Tuna",
    category: "Makanan",
    price: 20000,
    img: "assets/makanan_basah-removebg.png",
    desc: "Pilihan makanan dengan rasa ikan tuna untuk melengkapi pilihan menu kucing Anda.",
    isFeatured: true
  }
];

const SERVICE_ITEMS = [
  { id: 101, name: "Konsultasi Nutrisi", img: "assets/konsultasi.png", desc: "Diskusikan pilihan makanan dan kebutuhan nutrisi hewan.", isService: true },
  { id: 102, name: "Cat Hotel", img: "assets/penginapan.png", desc: "Tempat menginap untuk kucing saat Anda bepergian.", isService: true },
  { id: 103, name: "Grooming", img: "assets/grooming.png", desc: "Perawatan kebersihan dan kerapian bulu hewan.", isService: true },
  { id: 104, name: "Cek Kesehatan", img: "assets/dokter-hewan.jpg", desc: "Pemeriksaan kondisi umum hewan dan konsultasi.", isService: true },
  { id: 105, name: "Cek Mental & Perilaku", img: "assets/konsultasi.png", desc: "Konsultasi mengenai perubahan perilaku hewan.", isService: true },
  { id: 106, name: "Operasi Bedah", img: "assets/gambar-operasi.png", desc: "Konsultasikan kebutuhan tindakan bedah dengan dokter.", isService: true },
  { id: 107, name: "Perawatan Hewan", img: "assets/dokter-hewan.jpg", desc: "Panduan perawatan berdasarkan saran dokter.", isService: true },
  { id: 108, name: "Suntik Vaksin", img: "assets/dokter-hewan.jpg", desc: "Konsultasikan jadwal vaksin sesuai kondisi hewan.", isService: true }
].map(service => ({ ...service, category: "Layanan", price: null }));

let PRODUCTS = [...FEATURED_PRODUCTS, ...SERVICE_ITEMS];

/* --- DAFTAR TESTIMONI ---
   stars : jumlah bintang (1–5)                                       */
let TESTIMONIALS = [];


/* =====================================================
   KODE PROGRAM (tidak perlu diubah)
   ===================================================== */
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];
const rupiah = n => "Rp " + Number(n).toLocaleString("id-ID");
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function parseCsv(text){
  const rows = [];
  let row = [], field = "", quoted = false;

  for(let i=0; i<text.length; i++){
    const char = text[i];
    if(quoted){
      if(char === '"' && text[i+1] === '"'){ field += '"'; i++; }
      else if(char === '"') quoted = false;
      else field += char;
    }else if(char === '"' && field === ""){
      quoted = true;
    }else if(char === ","){
      row.push(field); field = "";
    }else if(char === "\n" || char === "\r"){
      if(char === "\r" && text[i+1] === "\n") i++;
      row.push(field); field = "";
      if(row.some(value => value !== "")) rows.push(row);
      row = [];
    }else{
      field += char;
    }
  }
  if(field !== "" || row.length){
    row.push(field);
    if(row.some(value => value !== "")) rows.push(row);
  }

  const [headers, ...records] = rows;
  if(!headers) throw new Error("File CSV tidak memiliki header.");
  return records.map(record => Object.fromEntries(
    headers.map((header, index) => [header.trim(), (record[index] || "").trim()])
  ));
}

async function loadCsv(path){
  const response = await fetch(path);
  if(!response.ok) throw new Error(`Gagal memuat ${path} (HTTP ${response.status}).`);
  return parseCsv(await response.text());
}

/* ---------- Pindah halaman ---------- */
function showPage(id){
  if(!document.getElementById(id)) id = "beranda";
  $$(".page").forEach(p => p.classList.toggle("active", p.id === id));
  $$(".menu button").forEach(b => b.classList.toggle("active", b.dataset.page === id));
  window.scrollTo({top:0, behavior:"smooth"});
  try{ history.replaceState(null,"","#"+id); }catch(e){}
}
const navbar = $(".navbar");
function updateNavbarVisibility(){
  navbar.classList.toggle("is-visible", window.scrollY > 40);
}
window.addEventListener("scroll", updateNavbarVisibility, {passive:true});
updateNavbarVisibility();

document.addEventListener("click", e => {
  const t = e.target.closest("[data-page]");
  if(t) showPage(t.dataset.page);
  /* link "Layanan": buka Beranda lalu gulir ke bagian layanan */
  if(e.target.closest("[data-goto]")){
    showPage("beranda");
    setTimeout(() => document.getElementById("layanan").scrollIntoView({behavior:"smooth"}), 120);
  }
});

/* ---------- Produk ---------- */
let activeCat = "Semua";
function renderFilters(){
  const filters = $("#filters");
  if(!filters) return;
  const cats = ["Semua", ...new Set(PRODUCTS.filter(p => !p.isService && !p.isFeatured).map(p => p.category))];
  filters.innerHTML = cats.map(c =>
    `<button class="chip ${c===activeCat?'active':''}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
}
function renderProducts(){
  const products = $("#products");
  if(!products) return;
  const list = PRODUCTS.filter(p => !p.isService && !p.isFeatured && (activeCat==="Semua" || p.category===activeCat));
  products.innerHTML = list.map((p,i) => `
    <article class="card" data-id="${p.id}" style="animation-delay:${i*60}ms">
      <div class="img"><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy"></div>
      <div class="body">
        <span class="cat-tag">${esc(p.category)}</span>
        <h3>${esc(p.name)}</h3>
        <p class="desc">${esc(p.desc)}</p>
        <div class="price">${rupiah(p.price)}</div>
        <button class="btn" data-add="${p.id}">Tambah ke Keranjang</button>
      </div>
    </article>`).join("");
}
const filters = $("#filters");
if(filters) filters.addEventListener("click", e => {
  const b = e.target.closest("[data-cat]"); if(!b) return;
  activeCat = b.dataset.cat; renderFilters(); renderProducts();
});
/* klik kartu ATAU tombol -> masuk keranjang */
const productGrid = $("#products");
if(productGrid) productGrid.addEventListener("click", e => {
  if(e.target.closest("[data-add]")) return;
  const card = e.target.closest(".card"); if(!card) return;
  addToCart(Number(card.dataset.id));
});
document.addEventListener("click", e => {
  const button = e.target.closest("[data-add]");
  if(button) addToCart(Number(button.dataset.add));
});

/* ---------- Testimoni ---------- */
function renderTesti(){
  $("#testiGrid").innerHTML = TESTIMONIALS.map((t,i) => `
    <article class="testi">
      <svg class="corner ${i%2? 'bl':'tr'}"><use href="assets/icons.svg#cat-face"/></svg>
      <div class="stars">${"★".repeat(t.stars)}<span class="off">${"★".repeat(5-t.stars)}</span></div>
      <p>${esc(t.text)}</p>
      <div class="who">
        <div class="avatar"><svg><use href="assets/icons.svg#paw"/></svg></div>
        <div><strong>${esc(t.name)}</strong><small>${esc(t.pet)}</small></div>
      </div>
    </article>`).join("");
}

/* ---------- Keranjang ---------- */
let cart = [];  // [{id, qty}]
try{ cart = JSON.parse(localStorage.getItem("adun-cart")) || []; }catch(e){}
const saveCart = () => { try{ localStorage.setItem("adun-cart", JSON.stringify(cart)); }catch(e){} };
const findProduct = id => PRODUCTS.find(p => p.id === id);

function addToCart(id){
  const p = findProduct(id); if(!p) return;
  const row = cart.find(c => c.id === id);
  row ? row.qty++ : cart.push({id, qty:1});
  saveCart(); renderCart();
  toast(`“${p.name}” masuk ke keranjang`);
  const btn = $("#cartBtn"); btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
}
function changeQty(id, d){
  const row = cart.find(c => c.id === id); if(!row) return;
  row.qty += d;
  if(row.qty <= 0) cart = cart.filter(c => c.id !== id);
  saveCart(); renderCart();
}
function removeItem(id){ cart = cart.filter(c => c.id !== id); saveCart(); renderCart(); }

function cartTotal(){
  return cart.reduce((sum, item) => {
    const product = findProduct(item.id);
    return sum + (product && product.price != null ? product.price * item.qty : 0);
  }, 0);
}

function renderCart(){
  const count = cart.reduce((s,c) => s + c.qty, 0);
  const hasUnpricedItems = cart.some(item => {
    const product = findProduct(item.id);
    return product && product.price == null;
  });
  const hasPricedItems = cart.some(item => {
    const product = findProduct(item.id);
    return product && product.price != null;
  });
  $("#cartCount").textContent = count;
  $("#cartTotal").textContent = hasUnpricedItems && !hasPricedItems
    ? "Menunggu konfirmasi"
    : rupiah(cartTotal());
  const totalLabel = $("#cartTotalLabel");
  if(totalLabel) totalLabel.textContent = hasUnpricedItems ? "Subtotal produk" : "Total";
  const cartNote = $("#cartNote");
  if(cartNote) cartNote.hidden = !hasUnpricedItems;
  $("#cartFoot").style.display = cart.length ? "block" : "none";

  if(!cart.length){
    $("#cartBody").innerHTML = `
      <div class="empty">
        <svg viewBox="0 0 260 170"><use href="assets/icons.svg#cat-sleep"/></svg>
        <p>Keranjang masih kosong…<br>si kucing sedang tidur. 🐾</p>
      </div>`;
    return;
  }
  $("#cartBody").innerHTML = cart.map(c => {
    const p = findProduct(c.id); if(!p) return "";
    const priceSummary = p.price == null
      ? `<div class="p">Harga dikonfirmasi via WhatsApp</div>`
      : `<div class="p">${rupiah(p.price)} × ${c.qty} = <strong>${rupiah(p.price*c.qty)}</strong></div>`;
    return `
      <div class="item">
        <img src="${esc(p.img)}" alt="">
        <div>
          <h4>${esc(p.name)}</h4>
          ${priceSummary}
          <div class="qty">
            <button data-dec="${p.id}" aria-label="Kurangi">−</button>
            <span>${c.qty}</span>
            <button data-inc="${p.id}" aria-label="Tambah">+</button>
          </div>
        </div>
        <button class="rm" data-rm="${p.id}" aria-label="Hapus">🗑</button>
      </div>`;
  }).join("");
}
$("#cartBody").addEventListener("click", e => {
  const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]"), rm = e.target.closest("[data-rm]");
  if(inc) changeQty(Number(inc.dataset.inc), 1);
  if(dec) changeQty(Number(dec.dataset.dec), -1);
  if(rm)  removeItem(Number(rm.dataset.rm));
});
$("#clearCart").addEventListener("click", () => { cart = []; saveCart(); renderCart(); });

/* buka / tutup keranjang */
function openCart(){ $("#drawer").classList.add("open"); $("#overlay").classList.add("show"); }
function closeCart(){ $("#drawer").classList.remove("open"); $("#overlay").classList.remove("show"); }
$("#cartBtn").addEventListener("click", openCart);
$("#closeCart").addEventListener("click", closeCart);
$("#overlay").addEventListener("click", closeCart);
document.addEventListener("keydown", e => { if(e.key === "Escape") closeCart(); });

/* ---------- Pesan via WhatsApp ---------- */
$("#waBtn").addEventListener("click", () => {
  if(!cart.length) return;
  const name = $("#custName").value.trim();
  const note = $("#custNote").value.trim();

  let msg = `Halo ${SHOP_NAME}! 🐾\n`;
  if(name) msg += `Saya ${name}, `;
  msg += `saya ingin memesan:\n\n`;
  cart.forEach((c,i) => {
    const p = findProduct(c.id); if(!p) return;
    msg += p.price == null
      ? `${i+1}. ${p.name} x${c.qty} — harga dikonfirmasi\n`
      : `${i+1}. ${p.name} x${c.qty} — ${rupiah(p.price*c.qty)}\n`;
  });
  const hasUnpricedItems = cart.some(c => findProduct(c.id)?.price == null);
  const hasPricedItems = cart.some(c => findProduct(c.id)?.price != null);
  if(hasPricedItems) msg += `\n${hasUnpricedItems ? "Subtotal produk" : "Total"}: ${rupiah(cartTotal())}\n`;
  if(hasUnpricedItems) msg += `Harga layanan akan dikonfirmasi melalui WhatsApp.\n`;
  if(note) msg += `\nCatatan: ${note}\n`;
  msg += `\nTerima kasih!`;

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
});

/* ---------- Notifikasi kecil ---------- */
let toastTimer;
function toast(text){
  $("#toastText").textContent = text;
  const t = $("#toast"); t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------- Mulai ---------- */
async function initializeApp(){
  const [products, testimonials] = await Promise.all([
    loadCsv("data/products.csv"),
    loadCsv("data/testimonials.csv")
  ]);
  PRODUCTS = [
    ...products.map(product => ({...product, id:Number(product.id), price:Number(product.price)})),
    ...FEATURED_PRODUCTS,
    ...SERVICE_ITEMS
  ];
  TESTIMONIALS = testimonials.map(testimonial => ({...testimonial, stars:Number(testimonial.stars)}));

  const year = $("#year");
  if(year) year.textContent = new Date().getFullYear();
  renderFilters(); renderProducts();
  if($("#testiGrid")) renderTesti();
  renderCart();
  const startPage = location.hash.replace("#","");
  if(startPage && document.getElementById(startPage)) showPage(startPage);
}

initializeApp().catch(error => {
  console.error("Gagal menginisialisasi data Adun's Pet Care.", error);
  const dataError = $("#dataError");
  dataError.textContent = "Data tidak dapat dimuat. Jalankan proyek melalui server lokal (misalnya VS Code Live Server), bukan dengan membuka file HTML langsung.";
  dataError.hidden = false;
});
