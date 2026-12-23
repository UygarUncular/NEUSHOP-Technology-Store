/* =====================================================================
   member4.js - NEUSHOP Technology Store
   Scripts for the pages written by Group Member 4:
   login, register, account, forgot-password, order-history, checkout.

   IMPORTANT - DEMONSTRATION ONLY
   There is no server in this student project, so accounts and orders are
   kept in the browser's localStorage. Passwords are stored as plain text
   here purely for the demo. A real shop must hash passwords on a server
   and must never store full card numbers.

   Each page is detected by the id of its main form / container, so one
   file serves all six pages and nothing runs on pages that do not need it.
   ===================================================================== */

"use strict";

/* ---------------------------------------------------------------------
   1. SETTINGS
   --------------------------------------------------------------------- */

// localStorage keys. If the cart page uses a different key, change CART only.
var STORAGE = {
    USERS: "neushop_users",           // list of registered accounts
    CURRENT: "neushop_current_user",  // e-mail of the logged-in user
    ORDERS: "neushop_orders",         // list of placed orders
    CART: cartKey                      // shopping cart written by the cart page
};

var CURRENCY = "€";                   // currency symbol shown to the user
var SHIPPING_PRICES = { standard: 10, express: 20 };

// Used only when the real cart is empty, so the checkout can be demonstrated.


// Used only when a logged-in user has no orders yet (clearly labelled on screen).

/* ---------------------------------------------------------------------
   2. SMALL HELPER FUNCTIONS
   --------------------------------------------------------------------- */

/** Shortcut for document.getElementById. */
function byId(id) {
    return document.getElementById(id);
}

/** Read and parse JSON from localStorage; return `fallback` on any problem. */
function readStorage(key, fallback) {
    try {
        var raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
        return fallback;
    }
}

/** Save a value as JSON in localStorage; returns true when it worked. */
function writeStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (e) {
        return false;
    }
}

/**
 * Show a message in a message box.
 * type is "error", "success" or "info" (matches the .m4-* CSS classes).
 * textContent is used instead of innerHTML so user input can never inject HTML.
 */
function showMessage(boxId, text, type) {
    var box = byId(boxId);
    if (!box) { return; }
    box.textContent = text;
    box.className = "m4-message m4-" + type;
    box.hidden = false;
}

/** Hide a message box. */
function hideMessage(boxId) {
    var box = byId(boxId);
    if (box) { box.hidden = true; }
}

/** Trimmed value of an input field ("" if the field does not exist). */
function val(id) {
    var el = byId(id);
    return el ? el.value.trim() : "";
}

/** Basic e-mail format check: something@something.something */
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Password rule: at least 8 characters with at least one letter and one digit. */
function isStrongPassword(password) {
    return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}

/** Format a number as money, e.g. 24.5 -> "$24.50". */
function money(amount) {
    return CURRENCY + amount.toFixed(2);
}

/** Create an element with optional text (safe: uses textContent). */
function makeEl(tag, text, className) {
    var el = document.createElement(tag);
    if (text !== undefined) { el.textContent = text; }
    if (className) { el.className = className; }
    return el;
}

/* ---------------------------------------------------------------------
   3. USER ACCOUNT DATA (users list + logged-in user)
   --------------------------------------------------------------------- */

function getUsers() {
    return readStorage(STORAGE.USERS, []);
}

function findUser(email) {
    var users = getUsers();
    for (var i = 0; i < users.length; i++) {
        if (users[i].email.toLowerCase() === email.toLowerCase()) {
            return users[i];
        }
    }
    return null;
}

/** Replace the stored record of an existing user with an updated one. */
function updateUser(updated) {
    var users = getUsers();
    for (var i = 0; i < users.length; i++) {
        if (users[i].email.toLowerCase() === updated.email.toLowerCase()) {
            users[i] = updated;
        }
    }
    return writeStorage(STORAGE.USERS, users);
}

/** The logged-in user's record, or null when nobody is logged in. */
function getCurrentUser() {
    var email = readStorage(STORAGE.CURRENT, null);
    return email ? findUser(email) : null;
}

/* ---------------------------------------------------------------------
   4. LOGIN PAGE (login.html)
   --------------------------------------------------------------------- */

function initLogin() {
    var form = byId("loginForm");
    if (!form) { return; }

    form.addEventListener("submit", function (event) {
        event.preventDefault();               // stop the normal page reload
        hideMessage("loginMessage");

        var email = val("loginEmail");
        var password = byId("loginPassword").value;

        if (!isValidEmail(email) || password === "") {
            showMessage("loginMessage", "Please enter a valid e-mail address and your password.", "error");
            return;
        }

        var user = findUser(email);
        // One generic message, so we do not reveal which of the two was wrong.
        if (!user || user.password !== password) {
            showMessage("loginMessage", "Incorrect e-mail or password.", "error");
            return;
        }

        writeStorage(STORAGE.CURRENT, user.email);
        showMessage("loginMessage", "Login successful. Redirecting to your account...", "success");
        setTimeout(function () { window.location.href = "account.html"; }, 800);
    });
}

/* ---------------------------------------------------------------------
   5. REGISTRATION PAGE (register.html)
   --------------------------------------------------------------------- */

function initRegister() {
    var form = byId("registerForm");
    if (!form) { return; }

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        hideMessage("registerMessage");

        var name = val("regName");
        var email = val("regEmail");
        var phone = val("regPhone");
        var password = byId("regPassword").value;
        var confirm = byId("regConfirm").value;

        // Validate one rule at a time and stop at the first problem.
        var error = "";
        if (name.length < 2) {
            error = "Please enter your full name.";
        } else if (!isValidEmail(email)) {
            error = "Please enter a valid e-mail address.";
        } else if (phone !== "" && !/^[0-9+\s()-]{7,20}$/.test(phone)) {
            error = "The phone number may only contain digits, spaces, + ( ) and -.";
        } else if (!isStrongPassword(password)) {
            error = "Password must be at least 8 characters and contain a letter and a number.";
        } else if (password !== confirm) {
            error = "The two passwords do not match.";
        } else if (!byId("regTerms").checked) {
            error = "You must accept the terms to create an account.";
        } else if (findUser(email)) {
            error = "An account with this e-mail already exists.";
        }

        if (error) {
            showMessage("registerMessage", error, "error");
            return;
        }

        var users = getUsers();
        users.push({ name: name, email: email, phone: phone, address: "", password: password });

        if (!writeStorage(STORAGE.USERS, users)) {
            showMessage("registerMessage", "Could not save your account (browser storage is unavailable).", "error");
            return;
        }

        showMessage("registerMessage", "Account created! Redirecting to the login page...", "success");
        form.reset();
        setTimeout(function () { window.location.href = "login.html"; }, 1200);
    });
}

/* ---------------------------------------------------------------------
   6. FORGOT PASSWORD PAGE (forgot-password.html)
   --------------------------------------------------------------------- */

function initForgotPassword() {
    var form = byId("forgotForm");
    if (!form) { return; }

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        hideMessage("forgotMessage");

        var email = val("forgotEmail");
        if (!isValidEmail(email)) {
            showMessage("forgotMessage", "Please enter a valid e-mail address.", "error");
            return;
        }

        // The same answer is shown whether or not the account exists, which is
        // what real shops do so that nobody can discover registered e-mails.
        // (No e-mail is really sent - this is a demonstration.)
        showMessage("forgotMessage",
            "If an account exists for " + email + ", a password reset link has been sent to it.",
            "success");
        form.reset();
    });
}

/* ---------------------------------------------------------------------
   7. ACCOUNT PAGE (account.html)
   --------------------------------------------------------------------- */

function initAccount() {
    var content = byId("accountContent");
    if (!content) { return; }

    var user = getCurrentUser();

    // Not logged in: hide the account area and invite the visitor to log in.
    if (!user) {
        content.hidden = true;
        byId("accountNotice").hidden = false;
        return;
    }

    // Fill the profile form with the stored details.
    byId("accName").value = user.name;
    byId("accEmail").value = user.email;
    byId("accPhone").value = user.phone || "";
    byId("accAddress").value = user.address || "";
    byId("accountGreeting").textContent = "Welcome, " + user.name + "!";

    // --- Save profile changes ---
    byId("profileForm").addEventListener("submit", function (event) {
        event.preventDefault();
        hideMessage("profileMessage");

        var name = val("accName");
        var phone = val("accPhone");
        if (name.length < 2) {
            showMessage("profileMessage", "Please enter your full name.", "error");
            return;
        }
        if (phone !== "" && !/^[0-9+\s()-]{7,20}$/.test(phone)) {
            showMessage("profileMessage", "The phone number may only contain digits, spaces, + ( ) and -.", "error");
            return;
        }

        user.name = name;
        user.phone = phone;
        user.address = val("accAddress");
        updateUser(user);
        byId("accountGreeting").textContent = "Welcome, " + user.name + "!";
        showMessage("profileMessage", "Your details have been saved.", "success");
    });

    // --- Change password ---
    byId("passwordForm").addEventListener("submit", function (event) {
        event.preventDefault();
        hideMessage("passwordMessage");

        var current = byId("accCurrent").value;
        var newPass = byId("accNew").value;
        var confirm = byId("accNewConfirm").value;

        var error = "";
        if (current !== user.password) {
            error = "Your current password is incorrect.";
        } else if (!isStrongPassword(newPass)) {
            error = "New password must be at least 8 characters and contain a letter and a number.";
        } else if (newPass !== confirm) {
            error = "The new passwords do not match.";
        }

        if (error) {
            showMessage("passwordMessage", error, "error");
            return;
        }

        user.password = newPass;
        updateUser(user);
        byId("passwordForm").reset();
        showMessage("passwordMessage", "Your password has been changed.", "success");
    });

    // --- Log out ---
    byId("logoutBtn").addEventListener("click", function () {
        try { localStorage.removeItem(STORAGE.CURRENT); } catch (e) { /* ignore */ }
        window.location.href = "login.html";
    });
}

/* ---------------------------------------------------------------------
   8. ORDER HISTORY PAGE (order-history.html)
   --------------------------------------------------------------------- */

/** Build the orders table for a list of orders. */
function buildOrdersTable(orders) {
    var table = makeEl("table", undefined, "m4-table");

    // Table header
    var headRow = makeEl("tr");
    ["Order No.", "Date", "Items", "Total", "Status"].forEach(function (title) {
        headRow.appendChild(makeEl("th", title));
    });
    var thead = makeEl("thead");
    thead.appendChild(headRow);
    table.appendChild(thead);

    // One row per order, newest first
    var tbody = makeEl("tbody");
    orders.slice().reverse().forEach(function (order) {
        var row = makeEl("tr");
        row.appendChild(makeEl("td", order.id));
        row.appendChild(makeEl("td", order.date));

        // Items cell: "2 x Product name" on separate lines
        var itemsCell = makeEl("td");
        order.items.forEach(function (item) {
            itemsCell.appendChild(makeEl("div", item.qty + " x " + item.name));
        });
        row.appendChild(itemsCell);

        row.appendChild(makeEl("td", money(order.total)));

        var statusCell = makeEl("td");
        statusCell.appendChild(makeEl("span", order.status, "m4-status"));
        row.appendChild(statusCell);

        tbody.appendChild(row);
    });
    table.appendChild(tbody);
    return table;
}

function initOrderHistory() {
    var container = byId("ordersContainer");
    if (!container) { return; }

    var user = getCurrentUser();
    if (!user) {
        byId("ordersNotice").hidden = false;     // "please log in" message
        return;
    }

    // Keep only this user's orders.
    var orders = readStorage(STORAGE.ORDERS, []).filter(function (order) {
        return order.email && order.email.toLowerCase() === user.email.toLowerCase();
    });

    if (orders.length === 0) {
    showMessage("ordersMessage",
        "You have not placed any orders yet.",
        "info");
    return;
}
    container.appendChild(buildOrdersTable(orders));
}

/* ---------------------------------------------------------------------
   9. CHECKOUT PAGE (checkout.html)
   --------------------------------------------------------------------- */

var checkoutItems = [];   // normalised cart lines used by the checkout

/**
 * Read the cart and convert every line to { name, price, qty }.
 * Accepts either "qty" or "quantity" and either "name" or "title",
 * so it keeps working whichever way the cart page stores its data.
 */
function loadCartItems() {
    var cart = readStorage(STORAGE.CART, []);
    var items = [];
    if (Array.isArray(cart)) {
        cart.forEach(function (line) {
            var price = Number(line.price);
            var qty = Number(line.qty || line.quantity || 1);
            if (!isNaN(price) && qty > 0) {
                items.push({ name: line.name || line.title || "Product", price: price, qty: qty });
            }
        });
    }
    return items;
}

/** Selected shipping option ("standard" or "express"). */
function selectedShipping() {
    var radios = document.getElementsByName("shipping");
    for (var i = 0; i < radios.length; i++) {
        if (radios[i].checked) { return radios[i].value; }
    }
    return "standard";
}

/** Redraw the order summary (item list and totals). */
function calculateShipping(subtotal) {
    var type = selectedShipping();

    if (type == "standard" && subtotal >= 500) {
        return 0;
    }

    return SHIPPING_PRICES[type];
}
function renderSummary() {
    var list = byId("summaryItems");
    list.textContent = "";                         // clear old lines

    var subtotal = 0;
    checkoutItems.forEach(function (item) {
        var li = makeEl("li");
        li.appendChild(makeEl("span", item.qty + " x " + item.name));
        li.appendChild(makeEl("span", money(item.price * item.qty)));
        list.appendChild(li);
        subtotal += item.price * item.qty;
    });

    var shipping = calculateShipping(subtotal);
    byId("summarySubtotal").textContent = money(subtotal);
    byId("summaryShipping").textContent = money(shipping);
    byId("summaryTotal").textContent = money(subtotal + shipping);
}

/** Check the card details; returns an error text or "" when fine. */
function validateCard() {
    var number = val("cardNumber").replace(/[\s-]/g, "");
    var expiry = val("cardExpiry");
    var cvv = val("cardCvv");

    if (val("cardName").length < 2) { return "Please enter the name on the card."; }
    if (!/^\d{16}$/.test(number)) { return "The card number must have 16 digits."; }

    var match = /^(\d{2})\/(\d{2})$/.exec(expiry);
    if (!match || Number(match[1]) < 1 || Number(match[1]) > 12) {
        return "Enter the expiry date as MM/YY.";
    }
    var now = new Date();
    var expYear = 2000 + Number(match[2]);
    var expMonth = Number(match[1]);
    if (expYear < now.getFullYear() || (expYear === now.getFullYear() && expMonth < now.getMonth() + 1)) {
        return "This card has expired.";
    }
    if (!/^\d{3,4}$/.test(cvv)) { return "The security code (CVV) must have 3 or 4 digits."; }
    return "";
}

function initCheckout() {
    var form = byId("checkoutForm");
    if (!form) { return; }

    // Load the real cart, or the demo items if it is empty.
    checkoutItems = loadCartItems();
    if (checkoutItems.length === 0) {
    showMessage("checkoutNotice",       
        "Your shopping cart is empty.", "info");
            byId("checkoutLayout").style.display = "none";
    return;
    }

    // Pre-fill the form when the visitor is logged in.
    var user = getCurrentUser();
    if (user) {
        byId("coName").value = user.name;
        byId("coEmail").value = user.email;
        byId("coEmail").readOnly = true;
        byId("coPhone").value = user.phone || "";
        byId("coAddress").value = user.address || "";
    }

    renderSummary();

    // Recalculate the total when the shipping option changes.
    var radios = document.getElementsByName("shipping");
    for (var i = 0; i < radios.length; i++) {
        radios[i].addEventListener("change", renderSummary);
    }

    // Show the card fields only when "Credit / debit card" is selected.
    var payment = byId("paymentMethod");
    payment.addEventListener("change", function () {
        byId("cardFields").hidden = (payment.value !== "card");
    });

    // --- Place the order ---
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        hideMessage("checkoutMessage");

        var error = "";
        if (val("coName").length < 2) {
            error = "Please enter your full name.";
        } else if (!isValidEmail(val("coEmail"))) {
            error = "Please enter a valid e-mail address.";
        } else if (!/^[0-9+\s()-]{7,20}$/.test(val("coPhone"))) {
            error = "Please enter a valid phone number.";
        } else if (val("coAddress").length < 8) {
            error = "Please enter your full delivery address.";
        } else if (val("coCity").length < 2) {
            error = "Please enter your city.";
        } else if (payment.value === "card") {
            error = validateCard();
        }

        if (error) {
            showMessage("checkoutMessage", error, "error");
            return;
        }

        // Build the order. Only the payment TYPE is saved - never card data.
        var subtotal = 0;
        checkoutItems.forEach(function (item) { subtotal += item.price * item.qty; });
        var order = {            
            id: "NS-" + Date.now().toString(36).toUpperCase(),
            email: user ? user.email : val("coEmail"),
            date: new Date().toISOString().slice(0, 10),
            status: "Processing",
            payment: payment.value,
            shipping: selectedShipping(),
            shippingCost: calculateShipping(subtotal),
            subtotal: subtotal,
            items: checkoutItems,
            total: subtotal + calculateShipping(subtotal)
        };        

        var orders = readStorage(STORAGE.ORDERS, []);
        orders.push(order);

        if (writeStorage(STORAGE.ORDERS, orders)) {
            writeStorage(STORAGE.CART, []);
            window.location.href = "order-confirmation.html#" + order.id;
        } else {
            showMessage("checkoutMessage", "Order could not be saved.", "error");
        }
            });
        }

/* ---------------------------------------------------------------------
   10. START-UP - run the initialiser of every page once the HTML is ready
   --------------------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", function () {
    initLogin();
    initRegister();
    initForgotPassword();
    initAccount();
    initOrderHistory();
    initCheckout();
});
