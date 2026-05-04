// ✅ Allow only alphabets for Name
function validateName(input) {
    input.value = input.value.replace(/[^a-zA-Z ]/g, '');
}

// ✅ Allow only numbers for Age
function validateAge(input) {
    input.value = input.value.replace(/[^0-9]/g, '');
}
// -----------------------------
// PROFILE SAVE
// -----------------------------
function saveProfile() {
    let name = document.getElementById("name").value;
    let age = document.getElementById("age").value;
    let gender = document.getElementById("gender").value;

    if (!name || !age || !gender) {
        alert("Fill all fields");
        return;
    }

    localStorage.setItem("userProfile", JSON.stringify({name, age, gender}));
    window.location.href = "days.html";
}

// -----------------------------
// SAVE DAYS
// -----------------------------
function saveDays() {
    let num = document.getElementById("numDays").value;

    if (num < 1 || num > 7) {
        alert("Enter between 1 and 7");
        return;
    }

    localStorage.setItem("numDays", num);
    window.location.href = "sleep.html";
}

// -----------------------------
// LOAD PROFILE
// -----------------------------
function loadProfile() {
    let data = JSON.parse(localStorage.getItem("userProfile"));

    if (!data) {
        window.location.href = "profile.html";
        return;
    }

    document.getElementById("userInfo").innerHTML =
        `<b>Name:</b> ${data.name}<br>
         <b>Age:</b> ${data.age}<br>
         <b>Gender:</b> ${data.gender}`;
}

// -----------------------------
// CREATE DYNAMIC DAYS
// -----------------------------
const container = document.getElementById("days");

if (container) {
    let numDays = localStorage.getItem("numDays") || 7;

    for (let i = 1; i <= numDays; i++) {
        container.innerHTML += `
            <div class="card">
                <p>Day ${i}</p>
                Sleep: <input type="time" id="sleep${i}">
                Wake: <input type="time" id="wake${i}">
            </div>
        `;
    }
}

// -----------------------------
// CALCULATE DURATION
// -----------------------------
function calcDuration(sleep, wake) {
    let s = new Date(`2020-01-01T${sleep}`);
    let w = new Date(`2020-01-01T${wake}`);

    if (w < s) w.setDate(w.getDate() + 1);

    return (w - s) / (1000 * 60 * 60);
}

// -----------------------------
// RECOMMENDED
// -----------------------------
function getRecommended(age) {
    age = parseInt(age);
    if (age <= 5) return 12;
    else if (age <= 12) return 10;
    else if (age <= 18) return 9;
    else if (age <= 64) return 8;
    else return 6.5;
}

// -----------------------------
// ANALYZE
// -----------------------------
let chart;

function analyze() {
    let profile = JSON.parse(localStorage.getItem("userProfile"));
    let age = profile.age;

    let numDays = localStorage.getItem("numDays");
    let total = 0;
    let durations = [];
    let count = 0;

    for (let i = 1; i <= numDays; i++) {
        let sleep = document.getElementById(`sleep${i}`).value;
        let wake = document.getElementById(`wake${i}`).value;

        if (sleep && wake) {
            let dur = calcDuration(sleep, wake);
            total += dur;
            durations.push(dur);
            count++;
        } else {
            durations.push(0);
        }
    }

    if (count === 0) {
        alert("Enter at least one day");
        return;
    }

    let avg = (total / count).toFixed(2);
    let rec = getRecommended(age);

    let status = avg >= rec ? "Good ✅" :
                 avg >= rec - 1 ? "Modertae ⚠ (your body is unstble)" : "Bad ❌";

    document.getElementById("result").innerHTML =
        `Days Entered: ${count}/${numDays}<br>
         Avg Sleep: ${avg} hrs<br>
         Recommended: ${rec} hrs<br>
         Body Status: ${status}`;

    const ctx = document.getElementById("sleepChart").getContext("2d");

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
    type: 'bar',
    data: {
        labels: durations.map((_, i) => `Day ${i + 1}`),
        datasets: [{
            label: 'Sleep Hours',
            data: durations,
            backgroundColor: durations.map(d =>
                d === 0 ? 'rgba(255,255,255,0.05)' :
                d >= rec ? 'rgba(52,211,153,0.7)' :
                d >= rec - 1 ? 'rgba(167,139,250,0.7)' :
                'rgba(248,113,113,0.7)'
            ),
            borderColor: durations.map(d =>
                d === 0 ? 'transparent' :
                d >= rec ? '#34d399' :
                d >= rec - 1 ? '#a78bfa' : '#f87171'
            ),
            borderWidth: 2,
            borderRadius: 8,
        }]
    },
    options: {
        responsive: true,
        plugins: {
            legend: { labels: { color: 'rgba(255,255,255,0.6)', font: { family: 'Poppins' } } }
        },
        scales: {
            x: { ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { color: 'rgba(255,255,255,0.05)' } },
            y: { ticks: { color: 'rgba(255,255,255,0.5)' }, grid: { color: 'rgba(255,255,255,0.05)' } }
        }
    }
});
}

// -----------------------------
window.onload = function () {
    if (document.getElementById("userInfo")) {
        loadProfile();
    }
};