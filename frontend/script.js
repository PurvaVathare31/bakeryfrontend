const API_BASE = 'http://localhost:5000/api'; // change if needed
document.addEventListener('DOMContentLoaded', function() {
let cartItems = [];
let slNoCounter = 1;
const productsContainer = document.getElementById('products-container');
const cartSection = document.getElementById('cart-section');
// Auth UI elements
const loginLink = document.getElementById('loginLink');
const registerLink = document.getElementById('registerLink');
const logoutLink = document.getElementById('logoutLink');
const authModal = document.getElementById('authModal');
const closeAuth = document.getElementById('closeAuth');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
// Modal helpers
function openOrderModal(product) {
document.getElementById('modalProductName').textContent = product.name;
document.getElementById('modalWeight').textContent = product.weight || '';
document.getElementById('modalMRP').textContent = product.mrp || '';
document.getElementById('modalCounterRate').textContent =
product.counterRate || '';
document.getElementById('quantity').value = 1; // Reset quantity
document.getElementById('orderModal').style.display = 'flex';
document.getElementById('orderModal').dataset.currentProduct =
JSON.stringify(product);
}
function closeOrderModal() {
document.getElementById('orderModal').style.display = 'none'; }
function openAuthModal(mode = 'login'){
authModal.style.display = 'flex';
if(mode === 'login') { loginForm.style.display = 'block';
registerForm.style.display = 'none'; }
else { loginForm.style.display = 'none'; registerForm.style.display =
'block'; }
}
function closeAuthModal(){ authModal.style.display = 'none'; }

// Cart
function addToCart(product, quantity){
const newItem = { slNo: slNoCounter++, productName: product.name, weight:
product.weight, mrp: product.mrp, quantity };
cartItems.push(newItem);
updateCartDisplay();
}
function updateCartDisplay(){
if(cartItems.length === 0){ cartSection.innerHTML = '<h2>Your Cart</
h2><p>Your cart is empty.</p>'; return; }
let tableHTML = `
 <h2>Your Cart</h2>
 <table style="width:100%; border-collapse:collapse; margin-bottom:20px;">
 <thead>
 <tr style="background-color:#8B4513;color:#fff;">
 <th style="border:1px solid #ddd;padding:8px;">Sl No.</th>
 <th style="border:1px solid #ddd;padding:8px;">Product Name</th>
 <th style="border:1px solid #ddd;padding:8px;">Weight</th>
 <th style="border:1px solid #ddd;padding:8px;">MRP</th>
 <th style="border:1px solid #ddd;padding:8px;">Quantity</th>
 <th style="border:1px solid #ddd;padding:8px;">Delete</th>
 </tr>
 </thead>
 <tbody>
 `;
cartItems.forEach((item, idx) => {
tableHTML += `
 <tr>
 <td style="border:1px solid #ddd;padding:8px;text-align:center;">$
{item.slNo}</td>
 <td style="border:1px solid #ddd;padding:8px;">${item.productName}</
td>
 <td style="border:1px solid #ddd;padding:8px;">${item.weight}</td>
 <td style="border:1px solid #ddd;padding:8px;">${item.mrp}</td>
 <td style="border:1px solid #ddd;padding:8px;text-align:center;">$
{item.quantity}</td>
 <td style="border:1px solid #ddd;padding:8px;textalign:center;"><button data-index="${idx}" class="delete-btn" style="backgroundcolor:#8B4513;color:#fff;border:none;padding:5px 10px;cursor:pointer;">Delete</
button></td>
 </tr>
 `;
});
tableHTML += `
 </tbody>
 </table>
 <button id="submitOrder" style="backgroundcolor:#8B4513;color:#fff;border:none;padding:10px 20px;cursor:pointer;fontweight:bold;">Submit Order</button>
 `;
cartSection.innerHTML = tableHTML;
document.querySelectorAll('.delete-btn').forEach(btn => {
btn.addEventListener('click', function(){
const index = parseInt(this.dataset.index);
cartItems.splice(index, 1);
updateCartDisplay();
});
});
document.getElementById('submitOrder').addEventListener('click', async
function(){
    // protected API call — require JWT
const token = localStorage.getItem('token');
if(!token){ alert('Please login as a distributor to submit orders.');
openAuthModal('login'); return; }
try{
const res = await fetch(`${API_BASE}/orders`, {
method: 'POST',
headers: { 'Content-Type': 'application/json', 'Authorization':
'Bearer ' + token },
body: JSON.stringify({ items: cartItems })
});
if(res.status === 401) { alert('Session expired. Please login again.');
localStorage.removeItem('token'); showAuthStatus(); return; }
const data = await res.json();
if(res.ok) {
alert('Order submitted! Order id: ' + (data._id || '—'));
cartItems = []; slNoCounter = 1; updateCartDisplay();
} else { alert('Failed to submit order: ' + (data.message ||
JSON.stringify(data))); }
} catch(err){ console.error(err); alert('Failed to submit order.'); }
});
}
// load products
async function loadProducts(){
try{
const res = await fetch(`${API_BASE}/products`);
const products = await res.json();
productsContainer.innerHTML = '';
products.forEach(prod => {
const card = document.createElement('div');
card.className = 'product';
card.innerHTML = `
 <h4>${prod.name}</h4>
 <p>Weight: ${prod.weight || ''}</p>
 <div class="rates">
 <p>Counter Rate: ${prod.counterRate || ''}</p>
 <p>MRP: ${prod.mrp || ''}</p>
 </div>
 <button>Order Now</button>
 `;
card.querySelector('button').addEventListener('click', () =>
openOrderModal(prod));
productsContainer.appendChild(card);
});
}catch(err){ console.error(err); productsContainer.innerHTML =
'<p>Failed to load products.</p>'; }
}
// modal interactions
document.getElementById('closeModal').addEventListener('click',
closeOrderModal);
document.getElementById('orderModal').addEventListener('click', function(e){
if(e.target === this) closeOrderModal(); });
document.getElementById('confirmOrder').addEventListener('click', function(){
    const qty = parseInt(document.getElementById('quantity').value, 10);
const product =
JSON.parse(document.getElementById('orderModal').dataset.currentProduct ||
'{}');
if(qty > 0 && product.name){ addToCart(product, qty);
alert(`Order confirmed for ${qty} x ${product.name}! Added to cart.`);
closeOrderModal(); }
else alert('Please enter a valid quantity.');
});
// auth UI and flows
function showAuthStatus(){
const token = localStorage.getItem('token');
if(token){ loginLink.style.display = 'none'; registerLink.style.display =
'none'; logoutLink.style.display = 'inline'; }
else { loginLink.style.display = 'inline'; registerLink.style.display =
'inline'; logoutLink.style.display = 'none'; }
}
loginLink.addEventListener('click', (e)=>{ e.preventDefault();
openAuthModal('login'); });
registerLink.addEventListener('click', (e)=>{ e.preventDefault();
openAuthModal('register'); });
logoutLink.addEventListener('click', (e)=>{ e.preventDefault();
localStorage.removeItem('token'); showAuthStatus(); alert('Logged out'); });
closeAuth.addEventListener('click', closeAuthModal);
authModal.addEventListener('click', function(e){ if(e.target === this)
closeAuthModal(); });
// login form
loginForm.addEventListener('submit', async function(e){
e.preventDefault();
const email = document.getElementById('loginEmail').value;
const password = document.getElementById('loginPassword').value;
try{
const res = await fetch(`${API_BASE}/auth/login`, { method: 'POST',
headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email,
password }) });
const data = await res.json();
if(res.ok){ localStorage.setItem('token', data.token); alert('Login
successful'); closeAuthModal(); showAuthStatus(); }
else alert('Login failed: ' + (data.message || JSON.stringify(data)));
}catch(err){ console.error(err); alert('Login error'); }
});
// register form
registerForm.addEventListener('submit', async function(e){
    e.preventDefault();
const name = document.getElementById('regName').value;
const email = document.getElementById('regEmail').value;
const phone = document.getElementById('regPhone').value;
const password = document.getElementById('regPassword').value;
try{
const res = await fetch(`${API_BASE}/auth/register`, { method: 'POST',
headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name,
email, phone, password }) });
const data = await res.json();
if(res.ok){ alert('Registered! Please login.'); openAuthModal('login'); }
else alert('Register failed: ' + (data.message || JSON.stringify(data)));
}catch(err){ console.error(err); alert('Register error'); }
});
// init
updateCartDisplay();
loadProducts();
showAuthStatus();
});
