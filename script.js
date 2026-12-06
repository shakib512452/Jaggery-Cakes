// WhatsApp নম্বরটি দেশের কোডসহ শুধু সংখ্যা দিয়ে লিখুন।
const WHATSAPP_NUMBER = "8801723512452";

const orderForm = document.getElementById("order-form");
const productSelect = document.getElementById("product-select");
const weightSelect = document.getElementById("weight-select");
const quantityInput = document.getElementById("quantity");
const totalInput = document.getElementById("total");
const formStatus = document.getElementById("form-status");
const bengaliDigits = "০১২৩৪৫৬৭৮৯";
const latinDigits = "0123456789";
const moneyFormatter = new Intl.NumberFormat("bn-BD", {
  maximumFractionDigits: 0
});

document.querySelectorAll("[data-whatsapp]").forEach(link => {
  link.href = `https://wa.me/${WHATSAPP_NUMBER}`;
});

function showStatus(message, link) {
  formStatus.replaceChildren();
  formStatus.append(document.createTextNode(message));

  if (link) {
    const whatsappLink = document.createElement("a");
    whatsappLink.href = link;
    whatsappLink.target = "_blank";
    whatsappLink.rel = "noopener noreferrer";
    whatsappLink.textContent = "WhatsApp-এ খুলুন";
    formStatus.append(" ", whatsappLink);
  }
}

function updateOrderDetails() {
  const selectedProduct = productSelect.selectedOptions[0];
  const price = Number(selectedProduct.dataset.price);
  const weight = selectedProduct.dataset.weight;
  const quantity = Number(quantityInput.value);

  weightSelect.replaceChildren(new Option("ওজন বেছে নিন", ""));

  if (!selectedProduct.value || !weight) {
    totalInput.value = "";
    return;
  }

  weightSelect.add(new Option(weight, weight, true, true));

  if (!Number.isFinite(price) || !Number.isInteger(quantity) || quantity < 1) {
    totalInput.value = "";
    return;
  }

  totalInput.value = `৳${moneyFormatter.format(price * quantity)}`;
}

function toLatinDigits(value) {
  return value.replace(/[০-৯]/g, digit => latinDigits[bengaliDigits.indexOf(digit)]);
}

function makeWhatsAppMessage(formData, productName, total) {
  return [
    "নতুন অর্ডার",
    `ক্রেতার নাম: ${formData.get("name")}`,
    `মোবাইল নম্বর: ${formData.get("phone")}`,
    `ঠিকানা: ${formData.get("address")}`,
    `পণ্য: ${productName}`,
    `ওজন: ${formData.get("weight")}`,
    `পরিমাণ: ${formData.get("quantity")}`,
    `মোট মূল্য: ${total}`,
    `অতিরিক্ত নির্দেশনা: ${formData.get("note") || "নেই"}`
  ].join("\n");
}

productSelect.addEventListener("change", updateOrderDetails);
quantityInput.addEventListener("input", updateOrderDetails);

document.querySelectorAll("[data-product]").forEach(button => {
  button.addEventListener("click", () => {
    productSelect.value = button.dataset.product;
    updateOrderDetails();
  });
});

document.querySelectorAll(".navigation-links a").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelector(".navigation-links").classList.remove("is-open");
    document.querySelector(".menu-toggle").setAttribute("aria-expanded", "false");
  });
});

document.querySelector(".menu-toggle").addEventListener("click", event => {
  const menu = document.querySelector(".navigation-links");
  const isOpen = menu.classList.toggle("is-open");
  event.currentTarget.setAttribute("aria-expanded", String(isOpen));
});

orderForm.addEventListener("submit", event => {
  event.preventDefault();

  const formData = new FormData(orderForm);
  const selectedProduct = productSelect.selectedOptions[0];
  const productPrice = Number(selectedProduct.dataset.price);
  const quantity = Number(formData.get("quantity"));
  const total = productPrice * quantity;

  if (!selectedProduct.value || !Number.isFinite(productPrice)) {
    showStatus("একটি পণ্য বেছে নিন।");
    productSelect.focus();
    return;
  }

  if (!Number.isInteger(quantity) || quantity < 1 || !Number.isFinite(total)) {
    showStatus("সঠিক পরিমাণ লিখুন।");
    quantityInput.focus();
    return;
  }

  const phone = toLatinDigits(String(formData.get("phone"))).replace(/[\s()-]/g, "");
  if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(phone)) {
    showStatus("বাংলাদেশের সঠিক মোবাইল নম্বর লিখুন।");
    orderForm.elements.phone.focus();
    return;
  }

  formData.set("phone", phone);
  const message = makeWhatsAppMessage(
    formData,
    selectedProduct.textContent.trim(),
    `৳${moneyFormatter.format(total)}`
  );
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  const whatsappWindow = window.open(whatsappUrl, "_blank");

  if (whatsappWindow) {
    whatsappWindow.opener = null;
    showStatus("WhatsApp খুলেছে। অর্ডার পাঠাতে সেখানে Send চাপুন।");
    return;
  }

  showStatus("WhatsApp নতুন ট্যাবে খোলেনি।", whatsappUrl);
});

document.getElementById("current-year").textContent = new Date().getFullYear();

if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll("[data-reveal]").forEach(element => {
    revealObserver.observe(element);
  });
} else {
  document.querySelectorAll("[data-reveal]").forEach(element => {
    element.classList.add("is-visible");
  });
}

updateOrderDetails();
