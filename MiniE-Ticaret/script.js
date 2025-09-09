const products = [
  {id:1,name:"Akıllı Telefon",category:"elektronik",price:8500,img:"img/telefon.jpg",
    description:"Yeni nesil akıllı telefon, 128GB hafıza, 8GB RAM",
    features:["6.5 inch ekran","Çift kamera","4000mAh batarya"]},
  {id:2,name:"Kulaklık",category:"elektronik",price:1200,img:"img/kulaklık.jpg",
    description:"Kablosuz kulaklık, 20 saat kullanım süresi",
    features:["Bluetooth 5.0","Şarj kutusu","Ergonomik tasarım"]},
  {id:3,name:"Tişört",category:"giyim",price:250,img:"img/tişört.jpg",
    description:"Pamuklu rahat tişört",
    features:["Beyaz renk","L/XL beden","Unisex"]},
  {id:4,name:"Saat",category:"aksesuar",price:1800,img:"img/saat.jpg",
    description:"Analog kol saati, su geçirmez",
    features:["Metal kasa","Deri kayış","50m suya dayanıklı"]},
  {id:5,name:"Laptop",category:"elektronik",price:14500,img:"img/laptop.jpg",
    description:"Oyun ve iş için güçlü laptop",
    features:["Intel i7","16GB RAM","512GB SSD"]},
  {id:6,name:"Kalem Seti",category:"kırtasiye",price:120,img:"img/kalemseti.jpg",
    description:"Profesyonel çizim kalemleri",
    features:["12 renk","Kürdanlı kutu","Ergonomik"]},
  {id:7,name:"Ceket",category:"giyim",price:600,img:"img/ceket.jpg",
    description:"Şık kışlık ceket",
    features:["Su geçirmez","M/L beden","Deri"]}
];

let cart = [];

const productGrid = document.getElementById("productGrid");
const categorySelect = document.getElementById("categorySelect");
const searchInput = document.getElementById("searchInput");
const cartBtn = document.getElementById("cartBtn");
const cartModal = document.getElementById("cartModal");
const checkoutModal = document.getElementById("checkoutModal");
const successModal = document.getElementById("successModal");
const productModal = document.getElementById("productModal");
const toast = document.getElementById("toast");
const cartItemsDiv = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const subtotalEl = document.getElementById("subtotal");
const vatEl = document.getElementById("vat");
const shippingEl = document.getElementById("shipping");
const grandTotalEl = document.getElementById("grandTotal");
const checkoutBtn = document.getElementById("checkoutBtn");
const clearCartBtn = document.getElementById("clearCart");
const summaryList = document.getElementById("summaryList");
const summaryGrand = document.getElementById("summaryGrand");
const orderIdEl = document.getElementById("orderId");

function formatPrice(num){ return '₺'+num.toFixed(2).replace(/\d(?=(\d{3})+\.)/g,'$&,'); }

function renderProducts(){
  const search = searchInput.value.toLowerCase();
  const category = categorySelect.value;
  productGrid.innerHTML = '';
  products.filter(p=>{
    return (category==='' || p.category===category) && (p.name.toLowerCase().includes(search));
  }).forEach(p=>{
    const card = document.createElement('div'); card.className='card';
    card.innerHTML=`
      <img src="${p.img}" alt="${p.name}">
      <div class="content">
        <h3>${p.name}</h3>
        <p class="desc">${p.category}</p>
        <div class="price-row">
          <span class="price">${formatPrice(p.price)}</span>
          <div>
            <button onclick="showDetails(${p.id})" class="btn ghost">Detay</button>
            <button onclick="addToCart(${p.id})" class="btn primary">Sepete Ekle</button>
          </div>
        </div>
      </div>
    `;
    productGrid.appendChild(card);
  });
}
renderProducts();
searchInput.addEventListener('input', renderProducts);
categorySelect.addEventListener('change', renderProducts);

function addToCart(id){
  const prod = products.find(p=>p.id===id);
  const item = cart.find(i=>i.id===id);
  if(item) item.qty++; else cart.push({...prod, qty:1});
  updateCart();
  showToast();
}

function showToast(){
  toast.classList.add('show');
  setTimeout(()=> toast.classList.remove('show'),1200);
}

function updateCart(){
  cartItemsDiv.innerHTML='';
  let subtotal=0;
  cart.forEach((item,index)=>{
    subtotal+=item.price*item.qty;
    const row = document.createElement('div'); row.className='cart-row';
    row.innerHTML=`
      <img src="${item.img}" alt="${item.name}">
      <span class="title">${item.name}</span>
      <div class="qty">
        <button onclick="changeQty(${index},-1)">-</button>
        ${item.qty}
        <button onclick="changeQty(${index},1)">+</button>
      </div>
      <span>${formatPrice(item.price*item.qty)}</span>
    `;
    cartItemsDiv.appendChild(row);
  });
  const vat = subtotal*0.2;
  const shipping = subtotal>0?25:0;
  const grand = subtotal+vat+shipping;
  subtotalEl.textContent = formatPrice(subtotal);
  vatEl.textContent = formatPrice(vat);
  shippingEl.textContent = formatPrice(shipping);
  grandTotalEl.textContent = formatPrice(grand);
  cartCount.textContent = cart.reduce((a,b)=>a+b.qty,0);
}

function changeQty(index,val){ cart[index].qty+=val; if(cart[index].qty<1) cart.splice(index,1); updateCart(); }

clearCartBtn.onclick=()=>{ cart=[]; updateCart(); }
cartBtn.onclick=()=>cartModal.classList.remove('hidden');
document.querySelectorAll('.close').forEach(btn=>btn.onclick=()=>{
  cartModal.classList.add('hidden');
  checkoutModal.classList.add('hidden');
  productModal.classList.add('hidden');
  successModal.classList.add('hidden');
});

checkoutBtn.onclick=()=>{
  if(cart.length===0){ alert("Sepet boş!"); return; }
  checkoutModal.classList.remove('hidden');
  summaryList.innerHTML='';
  cart.forEach(item=>{
    const li=document.createElement('li'); li.textContent=`${item.name} x${item.qty} - ${formatPrice(item.price*item.qty)}`; summaryList.appendChild(li);
  });
  summaryGrand.textContent = grandTotalEl.textContent;
};

document.getElementById("checkoutForm").onsubmit=e=>{
  e.preventDefault();
  if(!e.target.checkValidity()){ e.target.reportValidity(); return; }
  const orderNum = "ORD-"+Math.floor(Math.random()*100000);
  orderIdEl.textContent = orderNum;
  checkoutModal.classList.add('hidden');
  cartModal.classList.add('hidden');
  successModal.classList.remove('hidden');
  cart=[]; updateCart();
};

document.getElementById("closeSuccess").onclick=()=> successModal.classList.add('hidden');

function showDetails(id){
  const p = products.find(x=>x.id===id);
  document.getElementById("modalTitle").textContent=p.name;
  document.getElementById("modalImg").src=p.img;
  document.getElementById("modalDesc").textContent=p.description;
  const ul = document.getElementById("modalFeatures"); ul.innerHTML='';
  p.features.forEach(f=>{ const li=document.createElement('li'); li.textContent=f; ul.appendChild(li); });
  document.getElementById("modalPrice").textContent=formatPrice(p.price);
  productModal.classList.remove('hidden');

  const modalAddBtn = document.getElementById("modalAddBtn");
  modalAddBtn.onclick = ()=>{
    addToCart(id);
    productModal.classList.add('hidden');
  }
}
