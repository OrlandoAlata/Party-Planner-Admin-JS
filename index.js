const BASE = "https://fsa-crud-2aa9294fe819.herokuapp.com/api";
const COHORT = "510-ftb-et-web-ft";
const API = `${BASE}/${COHORT}`;

let parties = [];
let selectedParty;
let rsvps = [];
let guests = [];

async function getParties() {
  try {
    const res = await fetch(`${API}/events`);
    const result = await res.json();
    parties = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

async function getParty(id) {
  try {
    const res = await fetch(`${API}/events/${id}`);
    const result = await res.json();
    selectedParty = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

async function getRsvps() {
  try {
    const res = await fetch(`${API}/rsvps`);
    const result = await res.json();
    rsvps = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

async function getGuests() {
  try {
    const res = await fetch(`${API}/guests`);
    const result = await res.json();
    guests = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

async function newParty(party) {
  try {
    await fetch(`${API}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(party),
    });
    await getParties();
  } catch (e) {
    console.error(e);
  }
}

async function removeParty(id) {
  try {
    await fetch(`${API}/events/${id}`, { method: "DELETE" });
    selectedParty = undefined;
    await getParties();
  } catch (e) {
    console.error(e);
  }
}

function PartyListItem(party) {
  const $li = document.createElement("li");
  if (party.id === selectedParty?.id) $li.classList.add("selected");
  $li.textContent = party.name;
  $li.addEventListener("click", () => getParty(party.id));
  return $li;
}

function PartyList() {
  const $ul = document.createElement("ul");
  $ul.classList.add("parties");
  const $items = parties.map(PartyListItem);
  $ul.replaceChildren(...$items);
  return $ul;
}

function GuestList() {
  const $ul = document.createElement("ul");
  const guestsAtParty = guests.filter((guest) =>
    rsvps.find(
      (rsvp) => rsvp.guestId === guest.id && rsvp.eventId === selectedParty?.id
    )
  );

  const $items = guestsAtParty.map((guest) => {
    const $li = document.createElement("li");
    $li.textContent = guest.name;
    return $li;
  });

  $ul.replaceChildren(...$items);
  return $ul;
}

function SelectedParty() {
  if (!selectedParty) {
    const $p = document.createElement("p");
    $p.textContent = "Please select a party to learn more.";
    return $p;
  }

  const $section = document.createElement("section");

  const $title = document.createElement("h3");
  $title.textContent = `${selectedParty.name} #${selectedParty.id}`;

  const $date = document.createElement("time");
  $date.dateTime = selectedParty.date;
  $date.textContent = selectedParty.date.slice(0, 10);

  const $location = document.createElement("address");
  $location.textContent = selectedParty.location;

  const $desc = document.createElement("p");
  $desc.textContent = selectedParty.description;

  const $guests = GuestList();

  const $delete = document.createElement("button");
  $delete.textContent = "Delete Party";
  $delete.addEventListener("click", () => removeParty(selectedParty.id));

  $section.append($title, $date, $location, $desc, $guests, $delete);
  return $section;
}

function NewPartyForm() {
  const $form = document.createElement("form");

  $form.innerHTML = `
    <label>
      Name
      <input name="name" required />
    </label>
    <label>
      Description
      <input name="description" required />
    </label>
    <label>
      Date
      <input name="date" type="date" required />
    </label>
    <label>
      Location
      <input name="location" required />
    </label>
    <button>Add Party</button>
  `;

  $form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData($form);
    const date = new Date(data.get("date")).toISOString();
    newParty({
      name: data.get("name"),
      description: data.get("description"),
      date,
      location: data.get("location"),
    });
    $form.reset();
  });

  return $form;
}

function render() {
  const $app = document.querySelector("#app");
  $app.innerHTML = `<h1>Party Planner</h1>
    <main>
      <section id="party-list">
        <h2>Upcoming Parties</h2>
      </section>
      <section id="selected">
        <h2>Party Details</h2>
      </section>
      <section id="new-party">
        <h2>New Party</h2>
      </section>
    </main>`;

  $app.querySelector("#party-list").appendChild(PartyList());
  $app.querySelector("#selected").appendChild(SelectedParty());
  $app.querySelector("#new-party").appendChild(NewPartyForm());
}

async function init() {
  await getParties();
  await getRsvps();
  await getGuests();
  render();
}

init();
