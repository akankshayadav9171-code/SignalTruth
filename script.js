// ==========================================
// SIGNALTRUTH - CAMPUS CONNECTIVITY HEATMAP
// ==========================================

// 1. NETWORK STATUS

function checkNetwork() {
const status = document.getElementById("status");

if (navigator.onLine) {
    status.innerText = "Connected";
    status.style.color = "#22c55e";
} else {
    status.innerText = "Disconnected";
    status.style.color = "#ef4444";
}

}

checkNetwork();

window.addEventListener("online", checkNetwork);
window.addEventListener("offline", checkNetwork);

// 2. SUBMIT NETWORK REPORT

async function reportIssue() {

const location = document.getElementById("location").value.trim();
const provider = document.getElementById("provider").value;
const issue = document.getElementById("issue").value.trim();
const message = document.getElementById("message");

if (!location || !provider || !issue) {
    message.innerText = "Please fill all fields!";
    message.style.color = "red";
    return;
}

const report = {
    location: location,
    provider: provider,
    issue: issue,
    date: new Date().toLocaleString()
};

try {

    const response = await fetch("http://127.0.0.1:5000/report", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(report)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Report submission failed");
    }

    message.innerText = "Report saved successfully!";
    message.style.color = "#22c55e";

    document.getElementById("location").value = "";
    document.getElementById("provider").value = "";
    document.getElementById("issue").value = "";

    loadReports();

} catch (error) {

    message.innerText = "Backend error: " + error.message;
    message.style.color = "red";

}

}

// 3. INTERNET RESPONSE TEST

async function testSpeed() {

const result = document.getElementById("speedResult");

result.innerText = "Testing connection...";

const startTime = performance.now();

try {

    await fetch(
        "https://www.google.com/favicon.ico?time=" + Date.now(),
        {
            mode: "no-cors",
            cache: "no-store"
        }
    );

    const latency = performance.now() - startTime;

    result.innerText =
        "Connection response time: " +
        latency.toFixed(0) + " ms";

} catch (error) {

    result.innerText = "Connection test failed!";

}

}

// 4. CAMPUS NETWORK MAP

const map = L.map("map").setView([26.4499, 80.3319], 16);

// OpenStreetMap - No API Key Required

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
attribution: "© OpenStreetMap contributors",
maxZoom: 19
}).addTo(map);

// KIT Campus Marker

L.marker([26.4499, 80.3319])
.addTo(map)
.bindPopup("KIT Campus")
.openPopup();

// 5. NETWORK HEATMAP

const heatData = [
[26.4499, 80.3319, 0.9],
[26.4505, 80.3325, 0.7],
[26.4490, 80.3308, 0.4],
[26.4485, 80.3320, 0.2],
[26.4510, 80.3310, 0.8],
[26.4495, 80.3330, 0.3]
];

L.heatLayer(heatData, {
radius: 35,
blur: 25,
maxZoom: 17,
gradient: {
0.2: "red",
0.5: "yellow",
0.8: "lime"
}
}).addTo(map);

// 6. LOAD SUBMITTED REPORTS

async function loadReports() {

const reportsList = document.getElementById("reportsList");
const filter = document.getElementById("providerFilter");

if (!reportsList) return;

const selectedProvider = filter ? filter.value : "All";

try {

    const response = await fetch("http://127.0.0.1:5000/reports");

    if (!response.ok) {
        throw new Error("Unable to fetch reports");
    }

    const reports = await response.json();

    const filteredReports = selectedProvider === "All"
        ? reports
        : reports.filter(report => report[4] === selectedProvider);

    reportsList.innerHTML = "";

    if (filteredReports.length === 0) {
        reportsList.innerText = "No reports found.";
        return;
    }

    filteredReports.forEach(report => {

        const card = document.createElement("div");

        card.className = "report-card";

        const heading = document.createElement("h3");
        heading.innerText = "📍 " + report[1];

        const providerText = document.createElement("p");
        providerText.innerText = "📱 Provider: " + report[4];

        const issueText = document.createElement("p");
        issueText.innerText = "⚠️ Issue: " + report[2];

        const dateText = document.createElement("small");
        dateText.innerText = "🕒 " + report[3];

        card.appendChild(heading);
        card.appendChild(providerText);
        card.appendChild(issueText);
        card.appendChild(dateText);

        reportsList.appendChild(card);

    });

} catch (error) {

    reportsList.innerText = "Unable to load reports. Check backend connection.";

    console.error("Reports Error:", error);

}

}

// 7. INITIALIZE REPORTS

loadReports();