const menuButton = document.querySelector(".menu-button");
const mobileNav = document.querySelector(".mobile-nav");
const modal = document.querySelector(".booking-modal");
const closeButton = document.querySelector(".modal-close");
const bookingForm = document.querySelector("#booking-form");
const successPanel = document.querySelector(".booking-success");
const doneButton = document.querySelector(".modal-done");
const dateInput = document.querySelector('input[name="date"]');
const bookingServiceSelect = bookingForm?.elements.service;
const bookingPricePreview = document.querySelector("#booking-price-preview");
const bookingStartingPrice = document.querySelector("#booking-starting-price");

bookingServiceSelect?.addEventListener("change", () => {
  const startingPrice = bookingServiceSelect.selectedOptions[0].dataset.startingPrice;
  bookingPricePreview.hidden = !startingPrice;
  if (startingPrice) bookingStartingPrice.textContent = `$${startingPrice}`;
});

menuButton?.addEventListener("click", () => {
  const isOpen = menuButton.classList.toggle("is-open");
  mobileNav.classList.toggle("is-open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

mobileNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuButton.classList.remove("is-open");
    mobileNav.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

document.querySelectorAll(".js-open-booking").forEach((button) => {
  button.addEventListener("click", () => {
    modal.classList.remove("is-success");
    successPanel.classList.remove("is-visible");
    modal.showModal();
    document.body.classList.add("modal-open");
  });
});

function closeModal() {
  modal.close();
  document.body.classList.remove("modal-open");
}

closeButton?.addEventListener("click", closeModal);
doneButton?.addEventListener("click", closeModal);

modal?.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

bookingForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(bookingForm).entries());
  const requests = getStored("everflow_requests", []);
  requests.unshift({
    id: `EF-${String(Date.now()).slice(-6)}`,
    name: data.name,
    phone: data.phone,
    zip: data.zip,
    service: data.service,
    price: Number(bookingServiceSelect.selectedOptions[0].dataset.startingPrice) || null,
    date: data.date,
    time: data.time,
    status: "New",
    createdAt: new Date().toISOString(),
  });
  localStorage.setItem("everflow_requests", JSON.stringify(requests));
  modal.classList.add("is-success");
  successPanel.classList.add("is-visible");
});

if (dateInput) {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  const localToday = new Date(today.getTime() - offset * 60 * 1000);
  dateInput.min = localToday.toISOString().split("T")[0];
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
  observer.observe(element);
});

function getStored(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

const seedRequests = [
  ["Emma R.", "Leak repair", "Denver, CO", "Today · 2:30 PM", "Confirmed"],
  ["Marcus T.", "Water heater", "Austin, TX", "Today · 4:00 PM", "En route"],
  ["Sophia N.", "Drain cleaning", "Seattle, WA", "Tomorrow · 8:00 AM", "New"],
  ["David K.", "Emergency plumbing", "Phoenix, AZ", "Today · 6:00 PM", "Confirmed"],
  ["Olivia P.", "Pipe replacement", "Portland, OR", "Dec 4 · 10:00 AM", "New"],
  ["James H.", "General plumbing", "Chicago, IL", "Dec 5 · 12:00 PM", "New"],
];

const seedReviews = [
  ["Maria L.", "Denver, CO", "Leak repair", "Everflow found the leak in 20 minutes, gave me the exact price, and had the drywall dry by evening.", 5],
  ["Daniel T.", "Austin, TX", "Water heater", "My water heater failed before a trip. They arrived the same morning and stayed until everything worked.", 5],
  ["Priya S.", "Seattle, WA", "Drain cleaning", "Calm, quick, and spotless. The technician explained exactly why the kitchen drain kept backing up.", 5],
  ["Jordan W.", "Phoenix, AZ", "Emergency plumbing", "They answered at 11 PM, arrived before midnight, and stopped a burst pipe without turning it into chaos.", 5],
  ["Nora C.", "Portland, OR", "Fixture repair", "Clear arrival window, no upsell, and the faucet was fixed better than new. Excellent communication.", 5],
  ["Chris B.", "Chicago, IL", "Sewer line", "The camera inspection showed us exactly what was happening. The quote matched the final invoice.", 5],
  ["Aisha M.", "Atlanta, GA", "General plumbing", "Respectful team, tidy workspace, and a long-term fix instead of a temporary patch.", 4],
  ["Ryan D.", "Dallas, TX", "Water heater", "They helped us compare tank options and completed the replacement the same afternoon.", 5],
  ["Melissa G.", "Miami, FL", "Leak repair", "I got a text before arrival and photos of every repair. That level of clarity is rare.", 5],
  ["Kevin H.", "San Diego, CA", "Drain cleaning", "Fast response, fair price, and the whole process felt completely straightforward.", 5],
];

if (!localStorage.getItem("everflow_requests")) {
  localStorage.setItem("everflow_requests", JSON.stringify(seedRequests.map((item, index) => ({
    id: `EF-DEMO${index + 1}`,
    name: item[0],
    phone: "(555) 000-0000",
    zip: ["80202", "78701", "98101", "85001", "97205", "60601"][index],
    service: item[1],
    date: item[3],
    time: item[3],
    status: item[4],
    createdAt: new Date(Date.now() - index * 86400000).toISOString(),
  }))));
}

if (!localStorage.getItem("everflow_reviews")) {
  localStorage.setItem("everflow_reviews", JSON.stringify(seedReviews.map((item, index) => ({
    id: `REV-${index + 1}`,
    name: item[0],
    location: item[1],
    service: item[2],
    text: item[3],
    rating: item[4],
    createdAt: new Date(Date.now() - index * 172800000).toISOString(),
  }))));
}

function initials(name) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function escapeHTML(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderReviews() {
  const reviews = getStored("everflow_reviews", seedReviews);
  const grid = document.querySelector("#reviews-grid");
  if (!grid) return;

  grid.innerHTML = reviews.map((review) => `
    <article class="review-card reveal is-visible">
      <div class="review-top">
        <span class="stars" aria-label="${review.rating} out of 5 stars">${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}</span>
        <span class="verified">Verified</span>
      </div>
      <blockquote>“${escapeHTML(review.text)}”</blockquote>
      <div class="review-author">
        <span>${escapeHTML(initials(review.name))}</span>
        <div><strong>${escapeHTML(review.name)}</strong><small>${escapeHTML(review.location)} · ${escapeHTML(review.service)}</small></div>
      </div>
    </article>
  `).join("");

  document.querySelector("#review-count").textContent = String(reviews.length);
  const average = reviews.reduce((sum, review) => sum + Number(review.rating), 0) / reviews.length;
  document.querySelector(".review-score strong").textContent = average.toFixed(1);
}

renderReviews();

const reviewModal = document.querySelector(".review-modal");
const reviewForm = document.querySelector("#review-form");

document.querySelectorAll(".js-open-review").forEach((button) => {
  button.addEventListener("click", () => {
    reviewModal.showModal();
    document.body.classList.add("modal-open");
  });
});

document.querySelector(".review-close")?.addEventListener("click", () => {
  reviewModal.close();
  document.body.classList.remove("modal-open");
});

reviewModal?.addEventListener("click", (event) => {
  if (event.target === reviewModal) {
    reviewModal.close();
    document.body.classList.remove("modal-open");
  }
});

reviewForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(reviewForm).entries());
  const reviews = getStored("everflow_reviews", []);
  reviews.unshift({
    id: `REV-${Date.now()}`,
    name: data.name,
    location: data.location,
    service: data.service,
    text: data.text,
    rating: Number(data.rating),
    createdAt: new Date().toISOString(),
  });
  localStorage.setItem("everflow_reviews", JSON.stringify(reviews));
  renderReviews();
  reviewForm.reset();
  reviewModal.close();
  document.body.classList.remove("modal-open");
  document.querySelector("#reviews").scrollIntoView({ behavior: "smooth" });
});

const cabinetModal = document.querySelector(".cabinet-modal");
const cabinetForm = document.querySelector("#cabinet-form");
const cabinetDashboard = document.querySelector("#cabinet-dashboard");
const cabinetLogin = document.querySelector("#cabinet-login");
const quoteModal = document.querySelector(".quote-modal");
const quoteForm = document.querySelector("#quote-form");
let activeCabinetTab = "requests";
let activeRequestId = null;
let nextRequestStatus = null;

document.querySelectorAll(".js-open-cabinet").forEach((button) => {
  button.addEventListener("click", () => {
    cabinetModal.showModal();
    document.body.classList.add("modal-open");
  });
});

document.querySelector(".cabinet-close")?.addEventListener("click", () => {
  cabinetModal.close();
  document.body.classList.remove("modal-open");
});

cabinetModal?.addEventListener("click", (event) => {
  if (event.target === cabinetModal) {
    cabinetModal.close();
    document.body.classList.remove("modal-open");
  }
});

cabinetForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(cabinetForm);
  if (data.get("email") !== "admin@everflow.com" || data.get("password") !== "demo123") {
    document.querySelector(".cabinet-error").textContent = "Use the demo credentials shown above.";
    return;
  }
  cabinetModal.classList.add("is-authenticated");
  renderCabinet();
});

document.querySelector(".cabinet-logout")?.addEventListener("click", () => {
  cabinetModal.classList.remove("is-authenticated");
  activeCabinetTab = "requests";
});

document.querySelectorAll(".cabinet-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    activeCabinetTab = tab.dataset.tab;
    document.querySelectorAll(".cabinet-tab").forEach((item) => item.classList.toggle("is-active", item === tab));
    renderCabinet();
  });
});

const priceGuides = [
  { match: /faucet/i, low: 30, high: 250, suggested: 89 },
  { match: /leak|pipe/i, low: 89, high: 450, suggested: 189 },
  { match: /water heater/i, low: 150, high: 1800, suggested: 650 },
  { match: /drain|sewer/i, low: 99, high: 800, suggested: 225 },
  { match: /emergency/i, low: 150, high: 1200, suggested: 350 },
  { match: /fixture/i, low: 89, high: 500, suggested: 175 },
  { match: /general/i, low: 89, high: 650, suggested: 195 },
];

function getPriceGuide(service) {
  return priceGuides.find((guide) => guide.match.test(service || "")) || priceGuides.at(-1);
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(price));
}

function requestStatusClass(status) {
  if (status === "Under review") return "status-review";
  if (status === "Declined") return "status-declined";
  if (status === "En route") return "status-en-route";
  return "";
}

function openRequestUpdate(requestId, status) {
  const request = getStored("everflow_requests", []).find((item) => item.id === requestId);
  if (!request) return;

  const guide = getPriceGuide(request.service);
  activeRequestId = requestId;
  nextRequestStatus = status;
  document.querySelector("#quote-title").textContent = status === "Confirmed"
    ? "Confirm with an estimate"
    : status === "Under review"
      ? "Put request under review"
      : "Decline request with an estimate";
  document.querySelector("#quote-description").textContent =
    `${request.name || "Customer"} · ${request.service}. Suggested range: ${formatPrice(guide.low)}–${formatPrice(guide.high)}.`;
  document.querySelector("#quote-submit-label").textContent =
    status === "Confirmed" ? "Confirm request" : status === "Under review" ? "Save for review" : "Decline request";
  quoteForm.elements.price.value = request.price || guide.suggested;
  quoteModal.showModal();
}

document.querySelector("#cabinet-list")?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-request-id][data-next-status]");
  if (!button) return;
  openRequestUpdate(button.dataset.requestId, button.dataset.nextStatus);
});

function closeQuoteModal() {
  quoteModal.close();
  activeRequestId = null;
  nextRequestStatus = null;
}

document.querySelector(".quote-close")?.addEventListener("click", closeQuoteModal);
document.querySelector(".quote-cancel")?.addEventListener("click", closeQuoteModal);

quoteModal?.addEventListener("click", (event) => {
  if (event.target === quoteModal) closeQuoteModal();
});

quoteForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!activeRequestId || !nextRequestStatus) return;

  const price = Number(quoteForm.elements.price.value);
  if (!Number.isFinite(price) || price < 1 || price > 100000) return;

  const requests = getStored("everflow_requests", []);
  const requestIndex = requests.findIndex((request) => request.id === activeRequestId);
  if (requestIndex < 0) return;

  requests[requestIndex] = {
    ...requests[requestIndex],
    status: nextRequestStatus,
    price,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem("everflow_requests", JSON.stringify(requests));
  closeQuoteModal();
  renderCabinet();
});

function renderCabinet() {
  const requests = getStored("everflow_requests", []);
  const reviews = getStored("everflow_reviews", []);
  document.querySelector("#request-count").textContent = String(requests.length);
  document.querySelector("#cabinet-review-count").textContent = String(reviews.length);

  const stats = document.querySelector("#cabinet-stats");
  const list = document.querySelector("#cabinet-list");
  const title = document.querySelector("#cabinet-panel-title");

  if (activeCabinetTab === "reviews") {
    title.textContent = "Homeowner reviews";
    stats.innerHTML = `
      <div class="cabinet-stat"><span>Total reviews</span><strong>${reviews.length}</strong></div>
      <div class="cabinet-stat"><span>Average rating</span><strong>${(reviews.reduce((sum, item) => sum + Number(item.rating), 0) / Math.max(reviews.length, 1)).toFixed(1)}</strong></div>
      <div class="cabinet-stat"><span>Five-star</span><strong>${reviews.filter((item) => Number(item.rating) === 5).length}</strong></div>
    `;
    list.innerHTML = reviews.map((review) => `
      <article class="cabinet-item">
        <span class="cabinet-avatar">${escapeHTML(initials(review.name))}</span>
        <div class="cabinet-item-copy"><strong>${escapeHTML(review.name)} · ${"★".repeat(review.rating)}</strong><span>${escapeHTML(review.location)} · ${escapeHTML(review.service)} · ${escapeHTML(review.text)}</span></div>
        <span class="cabinet-status">Published</span>
      </article>
    `).join("");
  } else {
    title.textContent = "Service requests";
    stats.innerHTML = `
      <div class="cabinet-stat"><span>Total requests</span><strong>${requests.length}</strong></div>
      <div class="cabinet-stat"><span>Needs action</span><strong>${requests.filter((item) => item.status === "New" || item.status === "Under review").length}</strong></div>
      <div class="cabinet-stat"><span>Confirmed</span><strong>${requests.filter((item) => item.status === "Confirmed").length}</strong></div>
      <div class="cabinet-stat"><span>Declined</span><strong>${requests.filter((item) => item.status === "Declined").length}</strong></div>
    `;
    list.innerHTML = requests.length ? requests.map((request) => `
      <article class="cabinet-item cabinet-item-request">
        <span class="cabinet-avatar">${escapeHTML(initials(request.name || "Guest"))}</span>
        <div class="cabinet-request-main">
          <div class="cabinet-item-copy">
            <strong>${escapeHTML(request.name || "Website lead")} · ${escapeHTML(request.service)}</strong>
            <span>${escapeHTML(request.phone || "No phone")} · ZIP ${escapeHTML(request.zip || "—")} · ${escapeHTML(request.date || "No date")} · ${escapeHTML(request.time || "")}</span>
          </div>
          <div class="cabinet-request-meta">
            <span class="cabinet-status ${requestStatusClass(request.status)}">${escapeHTML(request.status || "New")}</span>
            <span class="cabinet-quote">${request.price ? `Estimate ${formatPrice(request.price)}` : `Suggested ${formatPrice(getPriceGuide(request.service).suggested)}`}</span>
          </div>
        </div>
        <div class="cabinet-request-actions" aria-label="Request actions">
          <button class="request-action" type="button" data-request-id="${escapeHTML(request.id)}" data-next-status="Confirmed">Confirm</button>
          <button class="request-action" type="button" data-request-id="${escapeHTML(request.id)}" data-next-status="Under review">Under review</button>
          <button class="request-action" type="button" data-request-id="${escapeHTML(request.id)}" data-next-status="Declined">Decline</button>
        </div>
      </article>
    `).join("") : '<p class="cabinet-item-empty">No service requests yet.</p>';
  }
}
