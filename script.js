const events = [
  {id:1,name:"The Indie Music Evening",category:"Music",date:"20 JAN 2027",place:"Indiranagar",city:"Bengaluru",price:499,mood:"Social",image:"photo-1501386761578-eac5c94b800a",description:"An intimate evening of independent music, live performances and unforgettable melodies."},
  {id:2,name:"Creative Art Workshop",category:"Art",date:"24 JAN 2027",place:"Koramangala",city:"Bengaluru",price:299,mood:"Creative",image:"photo-1513364776144-60967b0f800f",description:"Explore your creativity through painting, colours and hands-on artistic activities."},
  {id:3,name:"Future Tech Summit",category:"Technology",date:"28 JAN 2027",place:"Whitefield",city:"Bengaluru",price:799,mood:"Learning",image:"photo-1540575467063-178a50c2df87",description:"Discover emerging technology, meet innovators and explore the future of digital ideas."},
  {id:4,name:"The Foodie Social",category:"Food",date:"02 FEB 2027",place:"Indiranagar",city:"Bengaluru",price:399,mood:"Social",image:"photo-1555939594-58d7cb561ad1",description:"A lively food experience featuring delicious flavours, local favourites and new connections."},
  {id:5,name:"Mindful Morning Retreat",category:"Lifestyle",date:"06 FEB 2027",place:"Jayanagar",city:"Bengaluru",price:0,mood:"Relaxing",image:"photo-1506126613408-eca07ce68773",description:"Slow down with a peaceful morning of mindfulness, gentle movement and relaxation."},
  {id:6,name:"Design Your Future",category:"Learning",date:"12 FEB 2027",place:"MG Road",city:"Bengaluru",price:249,mood:"Learning",image:"photo-1524178232363-1fb2b075b655",description:"Learn practical creative thinking and discover fresh ways to approach everyday challenges."}
];

const imageUrl = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

let activeCategory = "All";
let currentEvent = null;
let selectedSeats = [];
let promoApplied = false;

const bookedSeats = JSON.parse(localStorage.getItem("eventiqSeats") || "{}");

function getBookings() {
  return JSON.parse(localStorage.getItem("eventiqBookings") || "[]");
}

function renderEvents() {
  const search = document.getElementById("searchInput").value.toLowerCase();
  const location = document.getElementById("locationFilter").value;

  const filtered = events.filter(event => {
    const text = `${event.name} ${event.category} ${event.place}`.toLowerCase();
    return text.includes(search) &&
      (activeCategory === "All" || event.category === activeCategory) &&
      (location === "All" || event.place === location);
  });

  document.getElementById("resultCount").textContent =
    `${String(filtered.length).padStart(2,"0")} experiences`;

  document.getElementById("emptyMessage").hidden = filtered.length > 0;

  document.getElementById("eventGrid").innerHTML = filtered.map(event => `
    <article class="event-card">
      <div class="event-image" style="background-image:url('${imageUrl(event.image)}')">
        <span class="event-tag">${event.category}</span>
      </div>
      <div class="event-info">
        <span class="event-date">${event.date}</span>
        <h3>${event.name}</h3>
        <p class="event-place">⌖ ${event.place}, ${event.city}</p>
        <div class="event-bottom">
          <span class="event-price">${event.price ? "₹"+event.price : "FREE"}</span>
          <button class="event-button" data-book="${event.id}">Book now ↗</button>
        </div>
      </div>
    </article>
  `).join("");
}

document.getElementById("eventGrid").addEventListener("click", e => {
  const button = e.target.closest("[data-book]");
  if (!button) return;
  const event = events.find(item => item.id === Number(button.dataset.book));
  showEvent(event);
});

document.getElementById("searchInput").addEventListener("input", renderEvents);
document.getElementById("locationFilter").addEventListener("change", renderEvents);
document.getElementById("searchBtn").addEventListener("click", renderEvents);

document.querySelectorAll(".category").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    activeCategory = button.dataset.category;
    renderEvents();
  });
});

function showEvent(event) {
  currentEvent = event;

  document.getElementById("eventDetails").innerHTML = `
    <span class="overline">${event.category.toUpperCase()} EXPERIENCE</span>
    <img class="modal-image" src="${imageUrl(event.image)}" alt="${event.name}">
    <span class="event-date">${event.date}</span>
    <h2>${event.name}</h2>
    <p class="modal-description">${event.description}</p>
    <div class="modal-meta">
      <div>⌖ ${event.place}, ${event.city}</div>
      <div>Ticket price: <b>${event.price ? "₹"+event.price : "Free"}</b></div>
    </div>
    <button class="main-btn wide" id="selectSeats">Select seats →</button>
  `;

  openModal("eventModal");
  document.getElementById("selectSeats").addEventListener("click", () => {
    closeModal("eventModal");
    openSeats(event);
  });
}

document.getElementById("surpriseBtn").addEventListener("click", () => {
  const event = events[Math.floor(Math.random() * events.length)];
  showEvent(event);
});

document.querySelectorAll("[data-mood]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-mood]").forEach(item => item.classList.remove("active"));
    button.classList.add("active");

    const matches = events.filter(event => event.mood === button.dataset.mood);
    const match = matches[Math.floor(Math.random() * matches.length)];

    const result = document.getElementById("vibeResult");
    result.textContent = `✦ Your match: ${match.name} — ${match.price ? "₹"+match.price : "Free"} · Tap to explore`;
    result.onclick = () => showEvent(match);
  });
});

document.getElementById("nearbyBtn").addEventListener("click", () => {
  document.getElementById("locationFilter").value = "All";
  document.getElementById("searchInput").value = "";
  activeCategory = "All";
  document.querySelectorAll(".category").forEach(item => item.classList.toggle("active", item.dataset.category === "All"));
  renderEvents();
  document.getElementById("discover").scrollIntoView({behavior:"smooth"});
});

function openSeats(event) {
  currentEvent = event;
  selectedSeats = [];
  promoApplied = false;

  document.getElementById("seatEventName").textContent = event.name;
  document.getElementById("promoInput").value = "";
  document.getElementById("promoMessage").textContent = "";

  renderSeats();
  updateBill();
  openModal("seatModal");
}

function renderSeats() {
  const grid = document.getElementById("seatGrid");
  grid.innerHTML = "";

  for (let i = 1; i <= 40; i++) {
    const name = `S${i}`;
    const unavailable = (bookedSeats[currentEvent.id] || []).includes(name);

    const seat = document.createElement("button");
    seat.className = "seat";
    if (i > 20) seat.classList.add("premium");
    if (unavailable) seat.classList.add("booked");
    if (selectedSeats.includes(name)) seat.classList.add("selected");

    seat.textContent = i;
    seat.disabled = unavailable;

    seat.addEventListener("click", () => {
      if (selectedSeats.includes(name)) {
        selectedSeats = selectedSeats.filter(item => item !== name);
      } else {
        selectedSeats.push(name);
      }
      renderSeats();
      updateBill();
    });

    grid.appendChild(seat);
  }
}

function getSubtotal() {
  return selectedSeats.reduce((total, seat) => {
    return total + (Number(seat.slice(1)) <= 20 ? 299 : 499);
  }, 0);
}

function updateBill() {
  const subtotal = getSubtotal();
  const discount = promoApplied ? Math.round(subtotal * .10) : 0;

  document.getElementById("seatCount").textContent = selectedSeats.length;
  document.getElementById("subtotal").textContent = `₹${subtotal}`;
  document.getElementById("discount").textContent = `₹${discount}`;
  document.getElementById("total").textContent = `₹${subtotal-discount}`;
}

document.getElementById("applyPromo").addEventListener("click", () => {
  const code = document.getElementById("promoInput").value.trim().toUpperCase();
  const message = document.getElementById("promoMessage");

  promoApplied = code === "IQ10";
  message.textContent = promoApplied ? "10% discount successfully applied!" : "Invalid code. Try IQ10.";
  updateBill();
});

document.getElementById("confirmBooking").addEventListener("click", () => {
  if (!selectedSeats.length) {
    alert("Please select at least one seat.");
    return;
  }

  const alreadyBooked = bookedSeats[currentEvent.id] || [];

  if (selectedSeats.some(seat => alreadyBooked.includes(seat))) {
    alert("A selected seat is already booked. Please select again.");
    selectedSeats = [];
    renderSeats();
    updateBill();
    return;
  }

  const subtotal = getSubtotal();
  const discount = promoApplied ? Math.round(subtotal * .10) : 0;

  const booking = {
    id: "IQ" + Date.now().toString().slice(-7),
    event: currentEvent.name,
    date: currentEvent.date,
    place: currentEvent.place,
    seats: [...selectedSeats],
    total: subtotal - discount
  };

  bookedSeats[currentEvent.id] = [...alreadyBooked, ...selectedSeats];
  localStorage.setItem("eventiqSeats", JSON.stringify(bookedSeats));

  const bookings = getBookings();
  bookings.push(booking);
  localStorage.setItem("eventiqBookings", JSON.stringify(bookings));

  closeModal("seatModal");

  document.getElementById("successDetails").innerHTML = `
    <b>${booking.event}</b><br>
    Booking ID: ${booking.id}<br>
    Date: ${booking.date}<br>
    Location: ${booking.place}<br>
    Seats: ${booking.seats.join(", ")}<br>
    Total: ₹${booking.total}
  `;

  renderBookings();
  openModal("successModal");
});

function renderBookings() {
  const bookings = getBookings();
  document.getElementById("bookingCount").textContent = `${bookings.length} bookings`;

  const list = document.getElementById("bookingList");

  if (!bookings.length) {
    list.innerHTML = `<p class="booking-empty">No bookings yet. Your next experience is waiting for you.</p>`;
    return;
  }

  list.innerHTML = bookings.slice().reverse().map(booking => `
    <div class="booking-item">
      <div>
        <h3>${booking.event}</h3>
        <p>${booking.date} · ${booking.place}</p>
        <small>Booking ID: ${booking.id} · Seats: ${booking.seats.join(", ")}</small>
      </div>
      <b>₹${booking.total}</b>
    </div>
  `).join("");
}

function openModal(id) {
  document.getElementById(id).classList.add("show");
}

function closeModal(id) {
  document.getElementById(id).classList.remove("show");
}

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => closeModal(button.dataset.close));
});

document.querySelectorAll(".overlay").forEach(overlay => {
  overlay.addEventListener("click", e => {
    if (e.target === overlay) overlay.classList.remove("show");
  });
});

document.getElementById("doneBtn").addEventListener("click", () => {
  closeModal("successModal");
  document.getElementById("bookings").scrollIntoView({behavior:"smooth"});
});

renderEvents();
renderBookings();
