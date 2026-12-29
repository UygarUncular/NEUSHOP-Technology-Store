function sortProductList(products, order) {
    const compare = {
        "name": (a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }),
        "name-desc": (a, b) => b.name.localeCompare(a.name, "en", { sensitivity: "base" }),
        "price-low": (a, b) => a.price - b.price,
        "price-high": (a, b) => b.price - a.price
    };

    return order ? [...products].sort(compare[order]) : products;
}

let originalCatalogCards;

document.addEventListener("DOMContentLoaded", function () {
    const featured = document.querySelector("body > .featured-categories");
    const cards = [...document.querySelectorAll("body > .card, body > .featured-categories .card")]
        .filter(card => card.querySelector(".product-price, .new-price"));
    if (!cards.length) return;

    const catalogHeadings = document.getElementById("search-message")
        ? [...document.querySelectorAll("body > h2")]
        : [];
    if (catalogHeadings.length) originalCatalogCards = cards;

    const products = cards.map(card => {
        const node = featured ? card.closest(".featured-category") : card;
        const position = document.createComment("product position");
        node.before(position);
        return {
            node,
            position,
            name: card.querySelector("h3").textContent.trim(),
            price: Number(card.querySelector(".new-price, .product-price").textContent.replace("€", "").trim())
        };
    });

    const control = document.createElement("div");
    control.className = "product-sort";
    control.innerHTML = `
        <label for="catalog-sort">Sort by</label>
        <select id="catalog-sort">
            <option value="">Featured</option>
            <option value="name">Name, A to Z</option>
            <option value="name-desc">Name, Z to A</option>
            <option value="price-low">Price, low to high</option>
            <option value="price-high">Price, high to low</option>
        </select>`;
    const firstItem = featured || catalogHeadings[0] || products[0].position;
    firstItem.before(control);

    const select = control.querySelector("select");
    select.addEventListener("change", function () {
        catalogHeadings.forEach(heading => heading.classList.toggle("catalog-heading-sorted", Boolean(select.value)));
        sortProductList(products, select.value).forEach((product, index) => {
            products[index].position.after(product.node);
        });
    });
});

function searchProducts(search) {
    if (search == undefined) {
    search = prompt("Enter a product name or brand:");
    }

    if (search == null) {
        return;
    }
    document.getElementsByName("search")[0].value = search;
    var cards = document.getElementsByClassName("card");
    var headings = document.getElementsByTagName("h2");
    var count = 0;

    search = search.trim().toLowerCase();

    if (search == "") {
        showAllProducts();
        return;
    }

    for (var i = 0; i < headings.length; i++) {
        headings[i].style.display = "none";
    }

    for (var i = 0; i < cards.length; i++) {

        var name = cards[i].getElementsByTagName("h3")[0]
            .textContent.toLowerCase();

        if (name.indexOf(search) != -1) {
            cards[i].style.display = "inline-block";
            count++;
        } else {
            cards[i].style.display = "none";
        }
    }

    document.getElementById("search-message").innerHTML =
        count + " products found.";
}
function showAllProducts() {
    let cards = document.getElementsByClassName("card");
    let headings = document.getElementsByTagName("h2");

    for (let i = 0; i < cards.length; i++) {
        cards[i].style.display = "inline-block";
    }

    for (let i = 0; i < headings.length; i++) {
        headings[i].style.display = "block";
    }

    document.getElementById("search-message").innerHTML = "";
}
function filterCategory(start, end, category) {
    let cards = originalCatalogCards || document.getElementsByClassName("card");
    let headings = document.getElementsByTagName("h2");
    let count = 0;

    for (let i = 0; i < headings.length; i++) {
        if (i == category) {
            headings[i].style.display = "block";
        } else {
            headings[i].style.display = "none";
        }
    }

    for (let i = 0; i < cards.length; i++) {
        if (i >= start && i < end) {
            cards[i].style.display = "inline-block";
            count++;
        } else {
            cards[i].style.display = "none";
        }
    }

    document.getElementById("search-message").innerHTML =
        count + " products found.";
}
document.addEventListener("DOMContentLoaded", function () {

    var nav = document.getElementsByTagName("nav")[0];

    var searchBox = document.createElement("div");

    searchBox.className = "search-box";

    searchBox.innerHTML =
        '<form action="all-products.html" method="get">' +
        '<input type="text" name="search" placeholder="Search products..." required> ' +
        '<button type="submit">Search</button>' +
        '</form>';

    nav.parentNode.insertBefore(searchBox, nav.nextSibling);

});
document.addEventListener("DOMContentLoaded", function () {

    var parameters = new URLSearchParams(window.location.search);
    var search = parameters.get("search");

    if (search != null && document.getElementById("search-message")) {

        document.getElementsByName("search")[0].value = search;

        searchProducts(search);
    }
});
document.addEventListener("DOMContentLoaded", function () {

    var links = document.querySelectorAll(
        '.card a[href="product-details.html"]'
    );

    if (links.length == 0) return;

    var category = location.pathname
        .split("/").pop().replace(".html", "");

    var products = [];

    for (var i = 0; i < links.length; i++) {

        var card = links[i].closest(".card");

        var image = card.querySelector("img").getAttribute("src");

        var id = category + "-" + image.split("/").pop();

        var name = card.querySelector("h3").textContent.trim();

        var price = card.querySelector(".product-price").textContent;

        products.push({
            id: id,
            category: category,
            name: name,
            brand: "",
            price: Number(price.replace("€", "").trim()),
            image: image,
            features: getProductFeatures(image, category)
        });

        links[i].href = "product-details.html?id=" +
            encodeURIComponent(id);
    }

    localStorage.setItem(
        "catalog-" + category,
        JSON.stringify(products)
    );

    });
    var cartKey = "neushop_cart_" +
        (localStorage.getItem("neushop_current_user") || "guest");
    
    window.addEventListener("storage", function (event) {

    if (event.key === "neushop_current_user") {
        location.reload();
    }

});

window.addEventListener("pageshow", function () {

    var currentCart = "neushop_cart_" +
        (localStorage.getItem("neushop_current_user") || "guest");

    if (cartKey !== currentCart) {
        location.reload();
    }

});
function getProductFeatures(image, category) {

    var features = ["Category: " + category];

    if (image == "images/tv/tv-samsung.jpg") {
        features = [
            "Brand: Samsung",
            "Display Technology: QLED",
            "Model Year: 2025"
        ];
    }

    if (image == "images/tv/tv-lg.jpg") {
        features = [
            "Brand: LG",
            "Display Technology: NanoCell",
            "Operating System: webOS",
            "Model Year: 2024"
        ];
    }

    if (image == "images/tv/tv-tcl.jpg") {
        features = [
            "Brand: TCL",
            "Screen Size: 55 inches",
            "Resolution: 4K",
            "Display Technology: QLED",
            "Operating System: Google TV"
        ];
    }

    if (image == "images/tv/tv-tcl115.jpg") {
        features = [
            "Brand: TCL",
            "Screen Size: 115 inches",
            "Display Technology: QD-Mini LED",
            "Operating System: Google TV"
        ];
    }

    if (image == "images/tv/tv-xiaomi.jpg") {
        features = [
            "Brand: Xiaomi",
            "Product Type: Smart TV",
            "Streaming Apps: Netflix and YouTube"
        ];
    }

    if (image == "images/tv/tv-telefunken43.jpg") {
        features = [
            "Brand: Telefunken",
            "Screen Size: 43 inches",
            "Display Technology: QLED",
            "Operating System: Google TV"
        ];
    }

    if (image == "images/tv/tv-samsungoled55.jpg") {
        features = [
            "Brand: Samsung",
            "Screen Size: 55 inches",
            "Display Technology: OLED"
        ];
    }

    if (image == "images/tv/tv-samsungm70h.jpg") {
        features = [
            "Brand: Samsung",
            "Model: M70H",
            "Screen Size: 43 inches"
        ];
    }

    if (image == "images/tv/tv-samsung98.jpg") {
        features = [
            "Brand: Samsung",
            "Screen Size: 98 inches",
            "Display: Crystal UHD"
        ];
    }

    if (image == "images/tv/tv-samsungframe85.jpg") {
        features = [
            "Brand: Samsung",
            "Model: The Frame Pro",
            "Screen Size: 85 inches",
            "Model Year: 2025"
        ];
    }

    if (image == "images/tv/tv-samsung32.jpg") {
        features = [
            "Brand: Samsung",
            "Screen Size: 32 inches",
            "Resolution: Full HD"
        ];
    }

    if (image == "images/tv/tv-samsungq80d.jpg") {
        features = [
            "Brand: Samsung",
            "Model: Q80D",
            "Screen Size: 55 inches",
            "Display Technology: QLED"
        ];
    }

    if (image == "images/tv/tv-tcl55c6k.jpg") {
        features = [
            "Brand: TCL",
            "Model: 55C6K",
            "Screen Size: 55 inches",
            "Display Technology: QD-Mini LED",
            "Operating System: Google TV"
        ];
    }

    if (image == "images/tv/tv-tcl65p7k.jpg") {
        features = [
            "Brand: TCL",
            "Model: 65P7K",
            "Screen Size: 65 inches",
            "Resolution: 4K",
            "Display Technology: QLED"
        ];
    }

    if (image == "images/tv/tv-tcl98c7k.jpg") {
        features = [
            "Brand: TCL",
            "Model: 98C7K",
            "Screen Size: 98 inches",
            "Display Technology: QD-Mini LED"
        ];
    }
    if (image == "images/computer/computer-mac.jpg") {
    features = [
        "Brand: Apple",
        "Series: MacBook",
        "Product Type: Laptop",
        "Operating System: macOS"
    ];
}

if (image == "images/computer/computer-lenovo.jpg") {
    features = [
        "Brand: Lenovo",
        "Product Type: Laptop",
        "Color: Grey"
    ];
}

if (image == "images/computer/computer-asus.jpg") {
    features = [
        "Brand: ASUS",
        "Product Type: Laptop",
        "Color: Dark Blue"
    ];
}

if (image == "images/computer/computer-acer.jpg") {
    features = [
        "Brand: Acer",
        "Product Type: Laptop",
        "Color: Dark Grey"
    ];
}

if (image == "images/computer/computer-hp.jpg") {
    features = [
        "Brand: HP",
        "Product Type: Laptop",
        "Processor: Intel Core Ultra 7",
        "Color: Silver"
    ];
}

if (image == "images/computer/computer-dell.jpg") {
    features = [
        "Brand: Dell",
        "Product Type: Laptop",
        "Color: Silver"
    ];
}

if (image == "images/computer/computerimacm4.jpg") {
    features = [
        "Brand: Apple",
        "Model: iMac",
        "Processor: Apple M4",
        "Product Type: All-in-One Desktop",
        "Operating System: macOS",
        "Color: Pink"
    ];
}

if (image == "images/computer/computer-applemacmini.jpg") {
    features = [
        "Brand: Apple",
        "Model: Mac Mini",
        "Processor: Apple M4",
        "Product Type: Desktop Computer",
        "Operating System: macOS"
    ];
}

if (image == "images/computer/computer-macairm5.jpg") {
    features = [
        "Brand: Apple",
        "Model: MacBook Air",
        "Processor: Apple M5",
        "Product Type: Laptop",
        "Operating System: macOS"
    ];
}

if (image == "images/computer/computer-asustuf.jpg") {
    features = [
        "Brand: ASUS",
        "Model: TUF Gaming F16",
        "Product Type: Gaming Laptop",
        "Series: TUF Gaming"
    ];
}

if (image == "images/computer/computer-vivobook.jpg") {
    features = [
        "Brand: ASUS",
        "Model: Vivobook Go 15",
        "Product Type: Laptop",
        "Color: Silver"
    ];
}

if (image == "images/computer/computer-hpvictus.jpg") {
    features = [
        "Brand: HP",
        "Model: Victus 15",
        "Product Type: Gaming Laptop",
        "Series: Victus"
    ];
}

if (image == "images/computer/computer-acernitro.jpg") {
    features = [
        "Brand: Acer",
        "Model: Nitro V",
        "Product Type: Gaming Laptop",
        "Series: Nitro"
    ];
}

if (image == "images/computer/computer-lenovoloq.jpg") {
    features = [
        "Brand: Lenovo",
        "Model: LOQ 15",
        "Product Type: Gaming Laptop",
        "Series: LOQ"
    ];
}

if (image == "images/computer/computer-delltouch.jpg") {
    features = [
        "Brand: Dell",
        "Model: Dell 15 Touch",
        "Product Type: Laptop",
        "Display: Touchscreen",
        "Color: Silver"
    ];
}
if (image == "images/phone/phone-samsungzfold8.jpg") {
    features = [
        "Brand: Samsung",
        "Series: Galaxy Z Fold",
        "Display: Foldable Screen",
        "Operating System: Android"
    ];
}

if (image == "images/phone/phone-xiaomi.jpg") {
    features = [
        "Brand: Xiaomi",
        "Product Type: Smartphone",
        "Operating System: Android",
        "Color: Blue"
    ];
}

if (image == "images/phone/phone-honor.jpg") {
    features = [
        "Brand: HONOR",
        "Product Type: Smartphone",
        "Operating System: Android",
        "Color: Gold"
    ];
}

if (image == "images/phone/phone-poco.jpg") {
    features = [
        "Brand: POCO",
        "Product Type: Smartphone",
        "Operating System: Android",
        "Color: Black"
    ];
}

if (image == "images/phone/phone-apple18.jpg") {
    features = [
        "Brand: Apple",
        "Series: iPhone",
        "Product Type: Smartphone",
        "Color: Burgundy"
    ];
}

if (image == "images/phone/phone-appleduo.jpg") {
    features = [
        "Brand: Apple",
        "Product Type: Smartphone Concept",
        "Design: Foldable Screen",
        "Color: Silver"
    ];
}

if (image == "images/phone/phone-samsungzfoldultra.jpg") {
    features = [
        "Brand: Samsung",
        "Series: Galaxy Z Fold",
        "Display: Foldable Screen",
        "Color: Dark Purple"
    ];
}

if (image == "images/phone/phone-apple17.jpg") {
    features = [
        "Brand: Apple",
        "Model: iPhone 17",
        "Operating System: iOS",
        "Color: White"
    ];
}

if (image == "images/phone/phone-apple17pro.jpg") {
    features = [
        "Brand: Apple",
        "Model: iPhone 17 Pro",
        "Operating System: iOS",
        "Color: Silver"
    ];
}

if (image == "images/phone/phone-samsungs25ultra.jpg") {
    features = [
        "Brand: Samsung",
        "Model: Galaxy S25 Ultra",
        "Operating System: Android",
        "Accessory: S Pen",
        "Color: Black"
    ];
}

if (image == "images/phone/phone-samsunga56.jpg") {
    features = [
        "Brand: Samsung",
        "Model: Galaxy A56",
        "Operating System: Android",
        "Rear Camera: Triple Camera"
    ];
}

if (image == "images/phone/phone-xiaomi15.jpg") {
    features = [
        "Brand: Xiaomi",
        "Model: Xiaomi 15",
        "Product Type: Smartphone",
        "Color: White"
    ];
}

if (image == "images/phone/phone-xiaomi17ultra.jpg") {
    features = [
        "Brand: Xiaomi",
        "Model: Xiaomi 17 Ultra",
        "Connectivity: 5G",
        "Color: White"
    ];
}

if (image == "images/phone/phone-redminote15.jpg") {
    features = [
        "Brand: Redmi",
        "Model: Redmi Note 15",
        "Product Type: Smartphone",
        "Color: Black"
    ];
}

if (image == "images/phone/phone-redmia7pro.jpg") {
    features = [
        "Brand: Redmi",
        "Model: Redmi A7 Pro",
        "Product Type: Smartphone",
        "Color: Black"
    ];
}
if (image == "images/tablet/tablet-applepro.jpg") {
    features = [
        "Brand: Apple",
        "Model: iPad Pro",
        "Operating System: iPadOS",
        "Color: Black"
    ];
}

if (image == "images/tablet/tablet-samsung.jpg") {
    features = [
        "Brand: Samsung",
        "Product Type: Tablet",
        "Operating System: Android",
        "Color: Grey"
    ];
}

if (image == "images/tablet/tablet-blackview.jpg") {
    features = [
        "Brand: Blackview",
        "Product Type: Kids Tablet",
        "Protective Case: Yes",
        "Case Color: Blue"
    ];
}

if (image == "images/tablet/table-tcl.jpg") {
    features = [
        "Brand: TCL",
        "Product Type: Tablet",
        "Color: Dark Blue",
        "Accessories Shown: Keyboard and Stand Case"
    ];
}

if (image == "images/tablet/tablet-xiaomi.jpg") {
    features = [
        "Brand: Xiaomi",
        "Product Type: Tablet",
        "Operating System: Android",
        "Color: Green"
    ];
}

if (image == "images/tablet/tablet-air11.jpg") {
    features = [
        "Brand: Apple",
        "Model: iPad Air",
        "Screen Size: 11 inches",
        "Processor: Apple M4",
        "Operating System: iPadOS"
    ];
}

if (image == "images/tablet/tablet-air13.jpg") {
    features = [
        "Brand: Apple",
        "Model: iPad Air",
        "Screen Size: 13 inches",
        "Processor: Apple M4",
        "Operating System: iPadOS"
    ];
}

if (image == "images/tablet/tablet-ipada16.jpg") {
    features = [
        "Brand: Apple",
        "Model: iPad",
        "Processor: Apple A16",
        "Operating System: iPadOS",
        "Color: Pink"
    ];
}

if (image == "images/tablet/tablet-pro11m5.jpg") {
    features = [
        "Brand: Apple",
        "Model: iPad Pro",
        "Screen Size: 11 inches",
        "Processor: Apple M5",
        "Operating System: iPadOS"
    ];
}

if (image == "images/tablet/tablet-s10feplus.jpg") {
    features = [
        "Brand: Samsung",
        "Model: Galaxy Tab S10 FE+",
        "Operating System: Android",
        "Stylus Support: Yes",
        "Color: Silver"
    ];
}

if (image == "images/tablet/tablet-s10lite.jpg") {
    features = [
        "Brand: Samsung",
        "Model: Galaxy Tab S10 Lite",
        "Operating System: Android",
        "Stylus Support: Yes",
        "Color: Grey"
    ];
}

if (image == "images/tablet/tablet-a11plus.jpg") {
    features = [
        "Brand: Samsung",
        "Model: Galaxy Tab A11+",
        "Operating System: Android",
        "Color: Silver"
    ];
}

if (image == "images/tablet/tablet-s10fe.jpg") {
    features = [
        "Brand: Samsung",
        "Model: Galaxy Tab S10 FE",
        "Operating System: Android",
        "Stylus Support: Yes",
        "Color: Grey"
    ];
}

if (image == "images/tablet/tablet-redmipad2.jpg") {
    features = [
        "Brand: Xiaomi",
        "Model: Redmi Pad 2",
        "Product Type: Tablet",
        "Color: Grey"
    ];
}

if (image == "images/tablet/tablet-redmipad2pro.jpg") {
    features = [
        "Brand: Xiaomi",
        "Model: Redmi Pad 2 Pro",
        "Product Type: Tablet",
        "Color: Silver"
    ];
}
if (image == "images/monitor/monitor-xiaomi4K.jpg") {
    features = [
        "Brand: Xiaomi",
        "Product Type: Monitor",
        "Resolution: 4K",
        "Color: Black"
    ];
}

if (image == "images/monitor/monitor-quantum.jpg") {
    features = [
        "Brand: Quantum",
        "Screen Size: 31.5 inches",
        "Resolution: Full HD",
        "Panel Type: VA",
        "Refresh Rate: 240Hz",
        "Response Time: 1ms"
    ];
}

if (image == "images/monitor/monitor-xiaomi.jpg") {
    features = [
        "Brand: Xiaomi",
        "Product Type: Monitor",
        "Color: Black",
        "Design: Flat Screen"
    ];
}

if (image == "images/monitor/monitor-monster.jpg") {
    features = [
        "Brand: Monster",
        "Screen Size: 27 inches",
        "Resolution: QHD 1440p",
        "Refresh Rate: 180Hz",
        "Response Time: 1ms",
        "Screen Curvature: 1500R",
        "Built-in Speakers: Yes"
    ];
}

if (image == "images/monitor/monitor-asus.jpg") {
    features = [
        "Brand: ASUS",
        "Product Type: Gaming Monitor",
        "Color: Black",
        "Design: Flat Screen"
    ];
}

if (image == "images/monitor/monitor-odysseyg4.jpg") {
    features = [
        "Brand: Samsung",
        "Model: Odyssey G4",
        "Product Type: Gaming Monitor",
        "Color: Black"
    ];
}

if (image == "images/monitor/monitor-odysseyg5.jpg") {
    features = [
        "Brand: Samsung",
        "Model: Odyssey G5",
        "Product Type: Gaming Monitor",
        "Color: Black"
    ];
}

if (image == "images/monitor/monitor-odysseyg7.jpg") {
    features = [
        "Brand: Samsung",
        "Model: Odyssey G7",
        "Screen Size: 27 inches",
        "Product Type: Gaming Monitor",
        "Color: Black"
    ];
}

if (image == "images/monitor/monitor-odysseyg732.jpg") {
    features = [
        "Brand: Samsung",
        "Model: Odyssey G7",
        "Screen Size: 32 inches",
        "Product Type: Gaming Monitor",
        "Color: Black"
    ];
}

if (image == "images/monitor/monitor-samsungviewfinity.jpg") {
    features = [
        "Brand: Samsung",
        "Model: ViewFinity S8",
        "Product Type: Monitor",
        "Design: Flat Screen",
        "Color: Black"
    ];
}

if (image == "images/monitor/monitor-samsungessential.jpg") {
    features = [
        "Brand: Samsung",
        "Model: Essential S3",
        "Product Type: Monitor",
        "Color: Black"
    ];
}

if (image == "images/monitor/monitor-xiaomicurved.jpg") {
    features = [
        "Brand: Xiaomi",
        "Model: G34WQi",
        "Screen Size: 34 inches",
        "Resolution: 3440 x 1440",
        "Refresh Rate: 180Hz",
        "Response Time: 1ms",
        "Screen Curvature: 1500R"
    ];
}

if (image == "images/monitor/monitor-xiaomig27i.jpg") {
    features = [
        "Brand: Xiaomi",
        "Model: G27i",
        "Product Type: Gaming Monitor",
        "Color: Black"
    ];
}

if (image == "images/monitor/monitor-xiaomig27ipro.jpg") {
    features = [
        "Brand: Xiaomi",
        "Model: G Pro 27i",
        "Product Type: Gaming Monitor",
        "Color: Black"
    ];
}

if (image == "images/monitor/monitor-xiaomia22i.jpg") {
    features = [
        "Brand: Xiaomi",
        "Model: A22i",
        "Product Type: Monitor",
        "Color: Black",
        "Design: Flat Screen"
    ];
}
if (image == "images/console/console-ps5slim.jpg") {
    features = [
        "Brand: Sony",
        "Model: PlayStation 5 Slim",
        "Product Type: Gaming Console",
        "Color: White",
        "Controllers Shown: 2"
    ];
}

if (image == "images/console/console-ps5pro.jpg") {
    features = [
        "Brand: Sony",
        "Model: PlayStation 5 Pro",
        "Product Type: Gaming Console",
        "Controller: DualSense",
        "Color: White"
    ];
}

if (image == "images/console/console-nintendoswitch2.jpg") {
    features = [
        "Brand: Nintendo",
        "Model: Nintendo Switch 2",
        "Product Type: Hybrid Gaming Console",
        "Controllers: Detachable",
        "Color: Black"
    ];
}

if (image == "images/console/console-xboxseriess.jpg") {
    features = [
        "Brand: Microsoft",
        "Model: Xbox Series S",
        "Product Type: Gaming Console",
        "Edition: Digital",
        "Color: White"
    ];
}

if (image == "images/console/console-xboxseriesx.png") {
    features = [
        "Brand: Microsoft",
        "Model: Xbox Series X",
        "Product Type: Gaming Console",
        "Controller: Xbox Wireless Controller"
    ];
}

if (image == "images/console/console-rogally.jpg") {
    features = [
        "Brand: ASUS",
        "Model: ROG Xbox Ally X",
        "Product Type: Handheld Gaming Device",
        "Controls: Integrated",
        "Color: Black"
    ];
}

if (image == "images/console/console-xboxseriesxwhite.jpg") {
    features = [
        "Brand: Microsoft",
        "Model: Xbox Series X",
        "Product Type: Gaming Console",
        "Edition: Digital",
        "Color: White"
    ];
}

if (image == "images/console/console-nintendoswitch2mariobundle.jpg") {
    features = [
        "Brand: Nintendo",
        "Model: Nintendo Switch 2",
        "Edition: Mario Bundle",
        "Product Type: Hybrid Gaming Console",
        "Controllers: Detachable"
    ];
}

if (image == "images/console/console-ps5spiderman.jpg") {
    features = [
        "Brand: Sony",
        "Model: PlayStation 5",
        "Edition: Spider-Man 2 Bundle",
        "Controller: DualSense",
        "Color: White"
    ];
}

if (image == "images/console/console-ps5disc.jpg") {
    features = [
        "Brand: Sony",
        "Model: PlayStation 5 Slim",
        "Edition: Disc Bundle",
        "Disc Drive: Yes",
        "Controllers Shown: 2"
    ];
}

if (image == "images/console/console-ps5digital.jpg") {
    features = [
        "Brand: Sony",
        "Model: PlayStation 5 Slim",
        "Edition: Digital Bundle",
        "Disc Drive: No",
        "Controllers Shown: 2"
    ];
}

if (image == "images/console/console-nintendoswitchliteyellow.jpg") {
    features = [
        "Brand: Nintendo",
        "Model: Switch Lite",
        "Product Type: Handheld Gaming Console",
        "Controls: Integrated",
        "Color: Yellow"
    ];
}

if (image == "images/console/console-nintendoswitchlitepurple.jpg") {
    features = [
        "Brand: Nintendo",
        "Model: Switch Lite",
        "Product Type: Handheld Gaming Console",
        "Controls: Integrated",
        "Color: Purple"
    ];
}

if (image == "images/console/console-nintendoswitchlitecoral.jpg") {
    features = [
        "Brand: Nintendo",
        "Model: Switch Lite",
        "Product Type: Handheld Gaming Console",
        "Controls: Integrated",
        "Color: Coral"
    ];
}

if (image == "images/console/console-nintendoswitchliteturquoise.jpg") {
    features = [
        "Brand: Nintendo",
        "Model: Switch Lite",
        "Product Type: Handheld Gaming Console",
        "Controls: Integrated",
        "Color: Turquoise"
    ];
}
    return features;
}
