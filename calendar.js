const calendar = document.querySelector('.calendar');

// ===============================
// DATE STATE
// ===============================
let currentDate = new Date();
let currentMonth = currentDate.getMonth(); // 0–11
let currentYear = currentDate.getFullYear();

// ===============================
// GOOGLE SHEET CONFIG
// ===============================
const SHEET_ID = '16nbAR20INmfNgd_RRsgbt6ag9dSe5-5YF-3kK1YsrV4';
const SHEET_NAME = 'Sheet1';
const monthNames = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];
const url = `https://opensheet.elk.sh/${SHEET_ID}/${SHEET_NAME}`;

let allEvents = [];

// Events for one date. The sheet's Month must match; a Year column is optional.
// Rows with no Month repeat every month.
function eventsOn(day) {
  return allEvents.filter(e =>
    e.day === day &&
    (e.month === '' || e.month === monthNames[currentMonth].toLowerCase()) &&
    (e.year === '' || e.year === String(currentYear))
  );
}

// Text from the sheet is shown as plain text, never as HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

renderCalendar(); // show the month straight away, events fill in once loaded

// ===============================
// FETCH EVENTS
// ===============================
fetch(url)
  .then(res => res.json())
  .then(data => {
    data.forEach(row => {
      const day = parseInt(row.Day);
      if (isNaN(day)) return;

      const normalizedTitle = (row.Event || '')
        .trim()
        .toLowerCase();

      allEvents.push({
        day,
        month: (row.Month || '').trim().toLowerCase(),
        year: String(row.Year || '').trim(),
        title: normalizedTitle,                 // for grouping
        displayTitle: (row.Event || '').trim(), // for UI
        language: row.Language || '',
        time: row.Time || '',
        location: row.Location || '',
        notes: row.Details || ''
      });
    });

    renderCalendar();
  })
  .catch(err => console.error('Error loading events:', err));

// ===============================
// CALENDAR RENDER
// ===============================
function renderCalendar() {
  calendar.innerHTML = '';

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  // Monday-based offset
  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const startOffset = (firstDay + 6) % 7;

  // Empty cells
  for (let i = 0; i < startOffset; i++) {
    const empty = document.createElement('div');
    empty.classList.add('day', 'empty');
    calendar.appendChild(empty);
  }

  // Days
  for (let day = 1; day <= daysInMonth; day++) {
    const dayDiv = document.createElement('div');
    dayDiv.classList.add('day');

    // Today highlight
    const today = new Date();
    if (
      day === today.getDate() &&
      currentMonth === today.getMonth() &&
      currentYear === today.getFullYear()
    ) {
      dayDiv.classList.add('today');
    }

    const dateDiv = document.createElement('div');
    dateDiv.classList.add('date');
    dateDiv.textContent = day;
    dayDiv.appendChild(dateDiv);

    const dayEvents = eventsOn(day);
    if (dayEvents.length) {
      // Unique event headings
      const uniqueTitles = [
        ...new Map(
          dayEvents.map(e => [e.title, e.displayTitle])
        ).values()
      ];

      uniqueTitles.forEach(title => {
        const eventDiv = document.createElement('div');
        eventDiv.classList.add('event');
        eventDiv.textContent = title;
        dayDiv.appendChild(eventDiv);
      });

      dayDiv.classList.add('has-events');
      dayDiv.tabIndex = 0;
      dayDiv.setAttribute('role', 'button');
      dayDiv.addEventListener('click', () => openEventModal(day, dayEvents));
      dayDiv.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openEventModal(day, dayEvents);
        }
      });
    }

    calendar.appendChild(dayDiv);
  }

  updateMonthLabel();
}

// ===============================
// MONTH LABEL
// ===============================
function updateMonthLabel() {
  const label = document.getElementById('monthLabel');
  if (!label) return;

  label.textContent = `${monthNames[currentMonth]} ${currentYear}`;
}

// ===============================
// MONTH NAVIGATION
// ===============================
const prevBtn = document.getElementById('prevMonth');
const nextBtn = document.getElementById('nextMonth');

if (prevBtn) {
  prevBtn.addEventListener('click', () => {
    currentMonth--;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear--;
    }
    renderCalendar();
  });
}

if (nextBtn) {
  nextBtn.addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear++;
    }
    renderCalendar();
  });
}

// ===============================
// MODAL LOGIC
// ===============================
function openEventModal(day, dayEvents) {
  const modal = document.getElementById('eventModal');
  const modalDate = document.getElementById('modalDate');
  const modalEvents = document.getElementById('modalEvents');

  modalDate.textContent = `${monthNames[currentMonth]} ${day}`;
  modalEvents.innerHTML = '';

  // Group by normalized title
  const grouped = {};
  dayEvents.forEach(e => {
    if (!grouped[e.title]) {
      grouped[e.title] = {
        displayTitle: e.displayTitle,
        entries: []
      };
    }
    grouped[e.title].entries.push(e);
  });

  Object.values(grouped).forEach(group => {
    const block = document.createElement('div');
    block.style.marginBottom = '16px';

    let html = `<strong>${escapeHtml(group.displayTitle)}</strong><br>`;

    group.entries.forEach(entry => {
      html += `${escapeHtml(entry.language ? entry.language + ' – ' : '')}${escapeHtml(entry.time)}<br>`;
    });

    const first = group.entries[0];
    if (first.location) html += `📍 ${escapeHtml(first.location)}<br>`;
    if (first.notes) html += `<small>${escapeHtml(first.notes)}</small>`;

    block.innerHTML = html;
    modalEvents.appendChild(block);
  });

  modal.style.display = 'flex';
}

// ===============================
// CLOSE MODAL
// ===============================
const eventModal = document.getElementById('eventModal');
const closeEventModal = () => { eventModal.style.display = 'none'; };

eventModal.addEventListener('click', e => {
  if (e.target === eventModal || e.target.closest('.event-modal-close')) closeEventModal();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeEventModal();
});
