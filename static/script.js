const zonesContainer = document.getElementById("zonesContainer");
const alertsContainer = document.getElementById("alertsContainer");
const finalRecommendation = document.getElementById("finalRecommendation");
const waterUsage = document.getElementById("waterUsage");
const wasteCost = document.getElementById("wasteCost");
const waterMessage = document.getElementById("waterMessage");
const aiConfidence = document.getElementById("aiConfidence");
const lastUpdated = document.getElementById("lastUpdated");
const refreshButton = document.getElementById("refreshButton");
const loadingOverlay = document.getElementById("loadingOverlay");

let trendChart;


function toggleLoading(show) {
    loadingOverlay.classList.toggle("hidden", !show);
}


function getStatusClass(status) {
    if (status === "Needs Water") {
        return "status-needs-water";
    }
    if (status === "Overwatered") {
        return "status-overwatered";
    }
    return "status-optimal";
}


function renderZones(zones) {
    zonesContainer.innerHTML = "";

    Object.entries(zones).forEach(([zoneName, zoneData]) => {
        const zoneCard = document.createElement("article");
        zoneCard.className = "zone-card";

        zoneCard.innerHTML = `
            <div class="zone-card-header">
                <h3>${zoneName}</h3>
                <span class="status-pill ${getStatusClass(zoneData.status)}">${zoneData.status}</span>
            </div>
            <div class="moisture-value">${zoneData.value}%</div>
            <div class="progress-track">
                <div class="progress-fill" style="width: ${zoneData.value}%"></div>
            </div>
            <p class="zone-footer">${zoneData.action}</p>
        `;

        zonesContainer.appendChild(zoneCard);
    });
}


function renderAlerts(alerts) {
    alertsContainer.innerHTML = "";

    alerts.forEach((alert) => {
        const alertCard = document.createElement("article");
        alertCard.className = `alert-card alert-${alert.type}`;
        alertCard.innerHTML = `
            <h3>${alert.title}</h3>
            <p>${alert.message}</p>
        `;
        alertsContainer.appendChild(alertCard);
    });
}


function renderRecommendation(message) {
    finalRecommendation.innerHTML = `
        <h3>Suggested Next Step</h3>
        <p>${message}</p>
    `;
}


function renderWaterInsights(usage, waste) {
    waterUsage.textContent = `${usage} L`;
    wasteCost.textContent = waste > 0 ? `Rs. ${waste.toFixed(2)}` : "Rs. 0.00";

    if (waste > 0) {
        waterMessage.textContent = "Water use is above the safe threshold today. Reduce unnecessary irrigation cycles to avoid avoidable cost loss.";
    } else {
        waterMessage.textContent = "Water usage is efficient today and remains within the recommended operating range.";
    }
}


function renderTrendChart(trend) {
    const labels = trend.map((entry) => entry.day);
    const zoneA = trend.map((entry) => entry["Zone A"]);
    const zoneB = trend.map((entry) => entry["Zone B"]);
    const zoneC = trend.map((entry) => entry["Zone C"]);

    const config = {
        type: "line",
        data: {
            labels,
            datasets: [
                {
                    label: "Zone A",
                    data: zoneA,
                    borderColor: "#1f8a52",
                    backgroundColor: "rgba(31, 138, 82, 0.12)",
                    borderWidth: 3,
                    tension: 0.35,
                    fill: false
                },
                {
                    label: "Zone B",
                    data: zoneB,
                    borderColor: "#f0a11b",
                    backgroundColor: "rgba(240, 161, 27, 0.12)",
                    borderWidth: 3,
                    tension: 0.35,
                    fill: false
                },
                {
                    label: "Zone C",
                    data: zoneC,
                    borderColor: "#d85c4d",
                    backgroundColor: "rgba(216, 92, 77, 0.12)",
                    borderWidth: 3,
                    tension: 0.35,
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: "top"
                }
            },
            scales: {
                y: {
                    min: 0,
                    max: 100,
                    ticks: {
                        callback: (value) => `${value}%`
                    }
                }
            }
        }
    };

    if (trendChart) {
        trendChart.data = config.data;
        trendChart.options = config.options;
        trendChart.update();
        return;
    }

    const chartContext = document.getElementById("trendChart").getContext("2d");
    trendChart = new Chart(chartContext, config);
}


async function fetchDashboardData() {
    toggleLoading(true);

    try {
        const response = await fetch("/data");
        const data = await response.json();

        renderZones(data.zones);
        renderAlerts(data.alerts);
        renderRecommendation(data.final_recommendation);
        renderWaterInsights(data.water_usage, data.waste_cost);
        renderTrendChart(data.trend);

        aiConfidence.textContent = `${data.ai_confidence}%`;
        lastUpdated.textContent = data.last_updated;
    } catch (error) {
        alertsContainer.innerHTML = `
            <article class="alert-card alert-error">
                <h3>Connection Error</h3>
                <p>Unable to load farm data right now. Please try refreshing again.</p>
            </article>
        `;
    } finally {
        toggleLoading(false);
    }
}


refreshButton.addEventListener("click", fetchDashboardData);
window.addEventListener("load", fetchDashboardData);
