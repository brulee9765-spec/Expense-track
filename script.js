// Data Management
const STORAGE_KEYS = {
    MENU: 'restaurant_menu',
    ORDERS: 'restaurant_orders',
    CART: 'restaurant_cart'
};

// Default menu items with images
const DEFAULT_MENU = [
    {
        id: 1,
        name: 'Idly',
        price: 30,
        image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400',
        description: 'Soft steamed rice cakes'
    },
    {
        id: 2,
        name: 'Dosa',
        price: 50,
        image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400',
        description: 'Crispy fermented crepe'
    },
    {
        id: 3,
        name: 'Poori',
        price: 40,
        image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400',
        description: 'Deep fried bread'
    },
    {
        id: 4,
        name: 'Coffee',
        price: 25,
        image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400',
        description: 'Hot filter coffee'
    },
    {
        id: 5,
        name: 'Vada',
        price: 35,
        image: 'https://images.unsplash.com/photo-1630424237298-c22e3e88f14d?w=400',
        description: 'Crispy lentil donut'
    }
];

// Initialize localStorage
function initStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.MENU)) {
        localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(DEFAULT_MENU));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CART)) {
        localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify([]));
    }
}

// Get data from localStorage
function getMenu() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.MENU) || '[]');
}

function getOrders() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || '[]');
}

function getCart() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CART) || '[]');
}

// Save data to localStorage
function saveMenu(menu) {
    localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(menu));
}

function saveOrders(orders) {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
}

function saveCart(cart) {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
}

// Navigation
function initNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.content-section');

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetSection = btn.getAttribute('data-section');
            
            // Update active nav button
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Show target section
            sections.forEach(s => {
                if (s.id === `${targetSection}-section`) {
                    s.classList.add('active');
                } else {
                    s.classList.remove('active');
                }
            });

            // Reload data when switching sections
            if (targetSection === 'manage') {
                renderManageMenu();
            } else if (targetSection === 'sales') {
                loadSalesReport();
            }
        });
    });
}

// Menu Display
function renderMenu() {
    const menuGrid = document.getElementById('menu-grid');
    const menu = getMenu();

    menuGrid.innerHTML = '';

    menu.forEach(item => {
        const menuItem = document.createElement('div');
        menuItem.className = 'menu-item';
        menuItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/400x200?text=${item.name}'">
            <div class="menu-item-info">
                <div class="menu-item-name">${item.name}</div>
                <div class="menu-item-price">₹${item.price}</div>
                ${item.description ? `<div class="menu-item-desc">${item.description}</div>` : ''}
            </div>
        `;
        menuItem.addEventListener('click', () => addToCart(item.id));
        menuGrid.appendChild(menuItem);
    });
}

// Cart Management
function addToCart(itemId) {
    const menu = getMenu();
    const item = menu.find(i => i.id === itemId);
    if (!item) return;

    let cart = getCart();
    const existingItem = cart.find(c => c.id === itemId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: 1
        });
    }

    saveCart(cart);
    renderCart();
    updateCartButtons();

    // Show notification
    showNotification(`${item.name} added to cart!`);
}

function removeFromCart(itemId) {
    let cart = getCart();
    cart = cart.filter(c => c.id !== itemId);
    saveCart(cart);
    renderCart();
    updateCartButtons();
}

function updateQuantity(itemId, change) {
    let cart = getCart();
    const item = cart.find(c => c.id === itemId);
    if (!item) return;

    item.quantity += change;
    if (item.quantity <= 0) {
        removeFromCart(itemId);
        return;
    }

    saveCart(cart);
    renderCart();
    updateCartButtons();
}

function clearCart() {
    if (confirm('Are you sure you want to clear the cart?')) {
        saveCart([]);
        renderCart();
        updateCartButtons();
    }
}

function renderCart() {
    const cartItems = document.getElementById('cart-items');
    const cart = getCart();

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        updateCartSummary(0, 0, 0);
        return;
    }

    cartItems.innerHTML = '';
    cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        const itemTotal = item.price * item.quantity;
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${item.price} each</div>
            </div>
            <div class="cart-item-controls">
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
            <div class="cart-item-total">₹${itemTotal}</div>
        `;
        cartItems.appendChild(cartItem);
    });

    // Calculate totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.05;
    const total = subtotal + tax;
    updateCartSummary(subtotal, tax, total);
}

function updateCartSummary(subtotal, tax, total) {
    document.getElementById('subtotal').textContent = `₹${subtotal.toFixed(2)}`;
    document.getElementById('tax').textContent = `₹${tax.toFixed(2)}`;
    document.getElementById('total').textContent = `₹${total.toFixed(2)}`;
}

function updateCartButtons() {
    const cart = getCart();
    const hasItems = cart.length > 0;
    document.getElementById('pay-now-btn').disabled = !hasItems;
    document.getElementById('print-bill-btn').disabled = !hasItems;
}

// Menu Management (CRUD)
let editingItemId = null;

function renderManageMenu() {
    const manageList = document.getElementById('manage-menu-list');
    const menu = getMenu();

    manageList.innerHTML = '';

    menu.forEach(item => {
        const manageItem = document.createElement('div');
        manageItem.className = 'manage-menu-item';
        manageItem.innerHTML = `
            <div class="manage-menu-info">
                <div class="manage-menu-name">${item.name}</div>
                <div class="manage-menu-price">₹${item.price}</div>
            </div>
            <div class="manage-menu-actions">
                <button class="btn-edit" onclick="editMenuItem(${item.id})">Edit</button>
                <button class="btn-delete" onclick="deleteMenuItem(${item.id})">Delete</button>
            </div>
        `;
        manageList.appendChild(manageItem);
    });
}

function initMenuForm() {
    const form = document.getElementById('menu-form');
    const cancelBtn = document.getElementById('cancel-btn');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        saveMenuItem();
    });

    cancelBtn.addEventListener('click', () => {
        resetForm();
    });
}

function saveMenuItem() {
    const menu = getMenu();
    const name = document.getElementById('item-name').value.trim();
    const price = parseFloat(document.getElementById('item-price').value);
    const image = document.getElementById('item-image').value.trim();
    const description = document.getElementById('item-description').value.trim();

    if (!name || !price || price <= 0) {
        alert('Please enter valid name and price');
        return;
    }

    if (editingItemId !== null) {
        // Update existing item
        const index = menu.findIndex(i => i.id === editingItemId);
        if (index !== -1) {
            menu[index] = {
                ...menu[index],
                name,
                price,
                image: image || menu[index].image,
                description
            };
        }
    } else {
        // Create new item
        const newId = menu.length > 0 ? Math.max(...menu.map(i => i.id)) + 1 : 1;
        menu.push({
            id: newId,
            name,
            price,
            image: image || `https://via.placeholder.com/400x200?text=${name}`,
            description
        });
    }

    saveMenu(menu);
    resetForm();
    renderManageMenu();
    renderMenu();
    showNotification(editingItemId ? 'Menu item updated!' : 'Menu item added!');
}

function editMenuItem(id) {
    const menu = getMenu();
    const item = menu.find(i => i.id === id);
    if (!item) return;

    editingItemId = id;
    document.getElementById('item-id').value = id;
    document.getElementById('item-name').value = item.name;
    document.getElementById('item-price').value = item.price;
    document.getElementById('item-image').value = item.image;
    document.getElementById('item-description').value = item.description || '';
    document.getElementById('form-title').textContent = 'Edit Menu Item';
    document.getElementById('submit-btn').textContent = 'Update Item';
    document.getElementById('cancel-btn').style.display = 'block';

    // Scroll to form
    document.getElementById('menu-form').scrollIntoView({ behavior: 'smooth' });
}

function deleteMenuItem(id) {
    if (!confirm('Are you sure you want to delete this menu item?')) return;

    let menu = getMenu();
    menu = menu.filter(i => i.id !== id);
    saveMenu(menu);

    // Also remove from cart if present
    let cart = getCart();
    cart = cart.filter(c => c.id !== id);
    saveCart(cart);

    renderManageMenu();
    renderMenu();
    renderCart();
    updateCartButtons();
    showNotification('Menu item deleted!');
}

function resetForm() {
    editingItemId = null;
    document.getElementById('menu-form').reset();
    document.getElementById('item-id').value = '';
    document.getElementById('form-title').textContent = 'Add New Menu Item';
    document.getElementById('submit-btn').textContent = 'Add Item';
    document.getElementById('cancel-btn').style.display = 'none';
}

// Payment & QR Code
function generateOrderId() {
    return 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5).toUpperCase();
}

function processPayment() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.05;
    const total = subtotal + tax;

    const orderId = generateOrderId();
    const order = {
        orderId,
        items: [...cart],
        subtotal,
        tax,
        total,
        date: new Date().toLocaleDateString(),
        timestamp: new Date().toISOString()
    };

    // Save order
    const orders = getOrders();
    orders.push(order);
    saveOrders(orders);

    // Generate QR code
    showQRCode(order);

    // Clear cart
    saveCart([]);
    renderCart();
    updateCartButtons();

    showNotification('Order placed successfully!');
}

function showQRCode(order) {
    const modal = document.getElementById('qr-modal');
    const qrContainer = document.getElementById('qr-code-container');
    const qrDetails = document.getElementById('qr-order-details');

    // Clear previous QR code
    qrContainer.innerHTML = '';

    // Create QR code data
    const qrData = JSON.stringify({
        orderId: order.orderId,
        total: order.total,
        items: order.items,
        date: order.date
    }, null, 2);

    // Generate QR code
    new QRCode(qrContainer, {
        text: qrData,
        width: 256,
        height: 256,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
    });

    // Show order details
    qrDetails.innerHTML = `
        <p><strong>Order ID:</strong> ${order.orderId}</p>
        <p><strong>Date:</strong> ${order.date}</p>
        <p><strong>Total Amount:</strong> ₹${order.total.toFixed(2)}</p>
        <p><strong>Items:</strong> ${order.items.length}</p>
    `;

    modal.style.display = 'block';
}

function closeQRModal() {
    document.getElementById('qr-modal').style.display = 'none';
}

// Bill Printing
function printBill() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.05;
    const total = subtotal + tax;
    const orderId = generateOrderId();
    const now = new Date();

    // Populate bill
    document.getElementById('bill-date').textContent = now.toLocaleString();
    document.getElementById('bill-order-id').textContent = `Order ID: ${orderId}`;

    const billItemsBody = document.getElementById('bill-items-body');
    billItemsBody.innerHTML = '';
    cart.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>₹${item.price}</td>
            <td>₹${(item.price * item.quantity).toFixed(2)}</td>
        `;
        billItemsBody.appendChild(row);
    });

    document.getElementById('bill-subtotal').textContent = `₹${subtotal.toFixed(2)}`;
    document.getElementById('bill-tax').textContent = `₹${tax.toFixed(2)}`;
    document.getElementById('bill-total').textContent = `₹${total.toFixed(2)}`;

    // Print
    window.print();
}

// Sales Report
function loadSalesReport() {
    const orders = getOrders();
    
    // Populate month and year dropdowns
    populateDateFilters(orders);
    
    // Show all sales by default
    filterSales(null, null);
}

function populateDateFilters(orders) {
    const monthSelect = document.getElementById('sales-month');
    const yearSelect = document.getElementById('sales-year');
    
    // Get unique years and months from orders
    const dates = orders.map(o => new Date(o.timestamp));
    const years = [...new Set(dates.map(d => d.getFullYear()))].sort((a, b) => b - a);
    const months = [...new Set(dates.map(d => d.getMonth()))].sort((a, b) => b - a);
    
    // Populate year dropdown
    yearSelect.innerHTML = '<option value="">All Years</option>';
    years.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearSelect.appendChild(option);
    });
    
    // Populate month dropdown
    monthSelect.innerHTML = '<option value="">All Months</option>';
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    monthNames.forEach((month, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = month;
        monthSelect.appendChild(option);
    });
}

function filterSales(month, year) {
    const orders = getOrders();
    let filteredOrders = [...orders];

    if (month !== null && month !== '') {
        filteredOrders = filteredOrders.filter(o => {
            const orderDate = new Date(o.timestamp);
            return orderDate.getMonth() === parseInt(month);
        });
    }

    if (year !== null && year !== '') {
        filteredOrders = filteredOrders.filter(o => {
            const orderDate = new Date(o.timestamp);
            return orderDate.getFullYear() === parseInt(year);
        });
    }

    displaySalesReport(filteredOrders);
}

function displaySalesReport(orders) {
    // Calculate statistics
    const totalSales = orders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = orders.length;
    const avgOrder = totalOrders > 0 ? totalSales / totalOrders : 0;

    // Update stat cards
    document.getElementById('total-sales').textContent = `₹${totalSales.toFixed(2)}`;
    document.getElementById('total-orders').textContent = totalOrders;
    document.getElementById('avg-order').textContent = `₹${avgOrder.toFixed(2)}`;

    // Item-wise breakdown
    const itemBreakdown = {};
    orders.forEach(order => {
        order.items.forEach(item => {
            if (!itemBreakdown[item.name]) {
                itemBreakdown[item.name] = {
                    quantity: 0,
                    revenue: 0
                };
            }
            itemBreakdown[item.name].quantity += item.quantity;
            itemBreakdown[item.name].revenue += item.price * item.quantity;
        });
    });

    const breakdownDiv = document.getElementById('item-sales-breakdown');
    breakdownDiv.innerHTML = '';
    
    if (Object.keys(itemBreakdown).length === 0) {
        breakdownDiv.innerHTML = '<p>No sales data available</p>';
    } else {
        Object.entries(itemBreakdown)
            .sort((a, b) => b[1].revenue - a[1].revenue)
            .forEach(([name, stats]) => {
                const breakdownItem = document.createElement('div');
                breakdownItem.className = 'breakdown-item';
                breakdownItem.innerHTML = `
                    <div class="breakdown-item-name">${name}</div>
                    <div class="breakdown-item-stats">
                        Qty: ${stats.quantity} | Revenue: ₹${stats.revenue.toFixed(2)}
                    </div>
                `;
                breakdownDiv.appendChild(breakdownItem);
            });
    }

    // Order history
    const ordersList = document.getElementById('orders-list');
    ordersList.innerHTML = '';

    if (orders.length === 0) {
        ordersList.innerHTML = '<p>No orders found</p>';
        return;
    }

    // Sort by date (newest first)
    orders.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    orders.forEach(order => {
        const orderCard = document.createElement('div');
        orderCard.className = 'order-card';
        const itemsList = order.items.map(i => `${i.name} (${i.quantity}x)`).join(', ');
        orderCard.innerHTML = `
            <div class="order-header">
                <span>${order.orderId}</span>
                <span>${order.date}</span>
            </div>
            <div class="order-items">${itemsList}</div>
            <div class="order-total">Total: ₹${order.total.toFixed(2)}</div>
        `;
        ordersList.appendChild(orderCard);
    });
}

// Utility Functions
function showNotification(message) {
    // Simple notification - can be enhanced with toast library
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--success-color);
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 4px 8px rgba(0,0,0,0.2);
        z-index: 2000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Initialize App
function initApp() {
    initStorage();
    initNavigation();
    initMenuForm();
    renderMenu();
    renderCart();
    updateCartButtons();

    // Event listeners
    document.getElementById('clear-cart-btn').addEventListener('click', clearCart);
    document.getElementById('pay-now-btn').addEventListener('click', processPayment);
    document.getElementById('print-bill-btn').addEventListener('click', printBill);
    document.getElementById('filter-sales-btn').addEventListener('click', () => {
        const month = document.getElementById('sales-month').value;
        const year = document.getElementById('sales-year').value;
        filterSales(month || null, year || null);
    });
    document.getElementById('all-sales-btn').addEventListener('click', () => {
        document.getElementById('sales-month').value = '';
        document.getElementById('sales-year').value = '';
        filterSales(null, null);
    });

    // Modal close
    document.querySelector('.close').addEventListener('click', closeQRModal);
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('qr-modal');
        if (e.target === modal) {
            closeQRModal();
        }
    });

    // Load sales report if on sales section
    if (document.getElementById('sales-section').classList.contains('active')) {
        loadSalesReport();
    }
}

// Make functions available globally for onclick handlers
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.editMenuItem = editMenuItem;
window.deleteMenuItem = deleteMenuItem;

// Start app when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);
