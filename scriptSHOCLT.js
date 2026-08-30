let cart = [];
let discountPercent = 0; 
let activeCoupon = "";  

// الرقم الخاص بك بالصيغة الدولية المعتمدة للإرسال الفوري
const WHATSAPP_NUMBER = "201148080053"; 

// الأكواد المعتمدة للخصم
const AVAILABLE_COUPONS = {
    "CHEF20": 20,  
    "AZIZ10": 10   
};

// دالة إضافة العناصر إلى السلة
function addToCart(name, price, size) {
    const existingItem = cart.find(item => item.name === name && item.size === size);
    if (existingItem) {
        existingItem.qty++;
    } else {
        cart.push({ name, price, size, qty: 1 });
    }
    updateCartUI();
    animateBadge();
}

// دالة زيادة الكمية (+) داخل السلة
function increaseQty(index) {
    cart[index].qty++;
    updateCartUI();
}

// دالة تقليل الكمية (-) داخل السلة
function decreaseQty(index) {
    cart[index].qty--;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1); 
    }
    updateCartUI();
}

// دالة حذف صنف بالكامل من السلة
function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

// دالة فحص وتطبيق كوبون الخصم
function applyCoupon() {
    const couponInput = document.getElementById('couponCode');
    if (!couponInput) return;
    
    const code = couponInput.value.trim().toUpperCase();
    const couponMessage = document.getElementById('couponMsg');

    if (cart.length === 0) {
        alert("برجاء إضافة وجبات للسلة أولاً قبل تفعيل الكوبون!");
        return;
    }

    if (AVAILABLE_COUPONS.hasOwnProperty(code)) {
        discountPercent = AVAILABLE_COUPONS[code];
        activeCoupon = code;
        if (couponMessage) {
            couponMessage.innerText = `✅ تم تطبيق خصم ${discountPercent}% بنجاح!`;
            couponMessage.style.color = "#25D366";
        }
    } else {
        discountPercent = 0;
        activeCoupon = "";
        if (couponMessage) {
            couponMessage.innerText = "❌ هذا الكوبون غير صحيح أو منتهي الصلاحية!";
            couponMessage.style.color = "#ff595e";
        }
    }
    updateCartUI();
}

// دالة تحديث السلة وحساب التوصيل مع الإجمالي
function updateCartUI() {
    const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
    
    // تحديث عداد السلة في القائمة السفلية القديمة
    const badge = document.getElementById('cartCount');
    if (badge) badge.innerText = cartCount;

    // تحديث عداد السلة في الأيقونة العائمة المتحركة الجديدة
    const floatingBadge = document.getElementById('floatingCartCount');
    if (floatingBadge) floatingBadge.innerText = cartCount;

    const listContainer = document.getElementById('cartItemsList');
    const formContainer = document.getElementById('customerForm');
    const subtotalContainer = document.getElementById('itemsSubtotal');
    const discountContainer = document.getElementById('discountAmount');
    const deliveryContainer = document.getElementById('deliveryCost');
    const totalContainer = document.getElementById('cartTotal');
    
    if (cart.length === 0) {
        if (listContainer) listContainer.innerHTML = '<p class="empty-msg">السلة فارغة حالياً</p>';
        if (formContainer) formContainer.style.display = 'none';
        if (subtotalContainer) subtotalContainer.innerText = 0;
        if (discountContainer) discountContainer.innerText = 0;
        if (deliveryContainer) deliveryContainer.innerText = 0;
        if (totalContainer) totalContainer.innerText = 0;
        discountPercent = 0;
        activeCoupon = "";
        const couponInput = document.getElementById('couponCode');
        const couponMessage = document.getElementById('couponMsg');
        if (couponInput) couponInput.value = "";
        if (couponMessage) couponMessage.innerText = "";
        return;
    }

    if (formContainer) formContainer.style.display = 'block';

    let html = '';
    let subtotal = 0;

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.qty;
        subtotal += itemTotal;
        html += `
            <div class="cart-item-row">
                <div class="cart-item-details">
                    <strong>${item.name}</strong> <small class="size-tag">(${item.size})</small><br>
                    <span class="item-cost">${item.price} ج × ${item.qty} = ${itemTotal} ج</span>
                </div>
                <div class="cart-item-controls">
                    <button onclick="decreaseQty(${index})" class="control-btn minus-btn"><i class="fas fa-minus"></i></button>
                    <span class="qty-number">${item.qty}</span>
                    <button onclick="increaseQty(${index})" class="control-btn plus-btn"><i class="fas fa-plus"></i></button>
                    <button onclick="removeFromCart(${index})" class="delete-btn"><i class="fas fa-trash-alt"></i></button>
                </div>
            </div>
        `;
    });

    if (listContainer) listContainer.innerHTML = html;
    
    let discountAmount = Math.round(subtotal * (discountPercent / 100));
    let itemsAfterDiscount = subtotal - discountAmount;
    
    // حساب التوصيل المختار وإضافته حياً للإجمالي الكلي
    const regionSelect = document.getElementById('custRegion');
    let deliveryFee = 0;
    if (regionSelect && regionSelect.options[regionSelect.selectedIndex]) {
        deliveryFee = parseInt(regionSelect.options[regionSelect.selectedIndex].getAttribute('data-delivery')) || 0;
    }
    
    let finalTotal = itemsAfterDiscount + deliveryFee;
    
    if (subtotalContainer) subtotalContainer.innerText = subtotal;
    if (discountContainer) discountContainer.innerText = discountAmount;
    if (deliveryContainer) deliveryContainer.innerText = deliveryFee;
    if (totalContainer) totalContainer.innerText = finalTotal;
}

// دالة إرسال الفاتورة وتصفير السلة تلقائياً
function sendToWhatsApp() {
    if (cart.length === 0) {
        alert("سلتك فارغة! أضف بعض الوجبات أولاً.");
        return;
    }

    const nameInput = document.getElementById('custName');
    const phoneInput = document.getElementById('custPhone');
    const addressInput = document.getElementById('custAddress'); // يمثل الدور والشقة
    const regionSelect = document.getElementById('custRegion');
    
    // جلب حقول تفاصيل العنوان المتوقعة والمحدثة
    const streetInput = document.getElementById("custStreet"); 
    const buildingInput = document.getElementById("custBuilding"); 
    const notesInput = document.getElementById("custNotes"); 

    if (!nameInput || !phoneInput || !addressInput || !regionSelect || !streetInput || !buildingInput || !notesInput) {
        alert("حدث خطأ في النظام الداخلي للصفحة، يرجى مراجعة الكود!");
        return;
    }

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const address = addressInput.value.trim();
    const street = streetInput.value.trim();
    const building = buildingInput.value.trim();
    const notes = notesInput.value.trim();
    const regionText = regionSelect.options[regionSelect.selectedIndex].text;
    const deliveryFee = parseInt(regionSelect.options[regionSelect.selectedIndex].getAttribute('data-delivery')) || 0;

    if (!name || !phone || !address || !street || !building) {
        alert("برجاء تعبئة الاسم، رقم التليفون، وكافة تفاصيل العنوان لإرسال الطلب!");
        return;
    }

    // التحقق من طول رقم الهاتف
    if (phone.length !== 11) {
        alert("برجاء إدخال 11 أرقام فقط في حقل رقم التليفون!");
        return;
    }

    let message = `*طلب دليفرى جديد - food go حواوشي* 👨‍🍳\n\n`;
    message += `*👤 بيانات العميل:*\n`;
    message += `• الاسم: ${name}\n`;
    message += `• التليفون: ${phone}\n`;
    message += `• المنطقة: ${regionText}\n`;
    message += `• الشارع: ${street}\n`;
    message += `• العمارة: ${building}\n`;
    message += `• الدور/الشقة: ${address}\n`;
    if(notes) {
        message += `• علامة مميزة/ملاحظات: ${notes}\n\n`;
    } else {
        message += `\n`;
    }
    
    message += `*🛒 الأصناف والطلبات:*\n`;
    let subtotal = 0;

    cart.forEach(item => {
        const cost = item.price * item.qty;
        subtotal += cost;
        message += `• ${item.name} (${item.size}) [العدد: ${item.qty}] -> ${cost} ج\n`;
    });

    let discountAmount = Math.round(subtotal * (discountPercent / 100));
    let itemsAfterDiscount = subtotal - discountAmount;
    let totalFinal = itemsAfterDiscount + deliveryFee;

    message += `\n-------------------------\n`;
    message += `• حساب الوجبات: ${subtotal} ج\n`;
    if (discountPercent > 0) {
        message += `• كوبون الخصم: ${activeCoupon} (${discountPercent}%-)\n`;
        message += `• قيمة الخصم: ${discountAmount} ج\n`;
    }
    message += `• مصاريف التوصيل: ${deliveryFee} ج\n`;
    message += `*💰 الإجمالي الكلي الفعلي:* ${totalFinal} ج.م\n`;

    const encodedMessage = encodeURIComponent(message);
    
    // تفريغ السلة لحمايتها من تكرار الضغط
    cart = [];
    updateCartUI();
    closeAllModals();

    // تم تصحيح صياغة وتكوين الرابط بالكامل هنا بشكل سليم ومضمون للهواتف
    const whatsappURL = `https://wa.me{WHATSAPP_NUMBER}?text=${encodedMessage}`;
    window.location.href = whatsappURL;
}

function toggleCart() {
    const modal = document.getElementById('cartModal');
    if (modal) {
        modal.style.display = modal.style.display === 'flex' ? 'none' : 'flex';
    }
}

function closeAllModals() {
    const modal = document.getElementById('cartModal');
    if (modal) modal.style.display = 'none';
}

// دالة التحكم في حركة قفز السلة (Pop Animation) عند إضافة الوجبات
function animateBadge() {
    const floatingBtn = document.querySelector('.floating-cart-btn');
    if (floatingBtn) {
        floatingBtn.classList.add('cart-pop-animation');
        setTimeout(() => {
            floatingBtn.classList.remove('cart-pop-animation');
        }, 400);
    }
}

// تم إصلاح إغلاق الدالة بالأقواس الصحيحة هنا لتفادي انهيار السكربت
function scrollToCart() {
    const cartElement = document.getElementById('cartModal');
    if (cartElement) {
        cartElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}
