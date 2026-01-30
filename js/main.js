class TravelApp {
  constructor() {
    this.ui = {
      countryHead: document.querySelector("#dropdown-header"),
      countryMenu: document.querySelector("#dropdown-body"),
      countryInp: document.querySelector("#country-search"),
      countryUl: document.querySelector("#countries-list"),
      cityHead: document.querySelector("#city-header"),
      cityMenu: document.querySelector("#city-body"),
      cityUl: document.querySelector("#cities-list"),
      cityInp: document.querySelector("#city-search"),
      exploreBtn: document.querySelector("#global-search-btn"),
      dashboardContent: document.querySelector("#dynamic-dashboard-content"),
      selectedCountryText: document.querySelector("#selected-country-text"),
      selectedCityText: document.querySelector("#selected-city-text"),
      selectedFlag: document.querySelector("#selected-flag"),
      hiddenCountryInput: document.querySelector("#global-country"),
      
    };
    this.allCountries = [];
    this.allCities = [];
    this.clockInterval = null;
    this.start();
  this.setupNavigation();

    
}
setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const views = document.querySelectorAll('.view');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();

            const viewId = item.getAttribute('data-view');
            
            
            views.forEach(view => {
                view.classList.remove('active');
                view.style.display = 'none'; 
            });

            navItems.forEach(nav => nav.classList.remove('active'));

            // 3. إظهار الصفحة اللي دوسنا عليها
            const targetView = document.getElementById(viewId);
            if (targetView) {
                targetView.classList.add('active');
                targetView.style.display = 'block'; 
                item.classList.add('active');
            }


        });
    });
}
  async start() {
    this.addEvents();
    await this.getCountries();
  }

  addEvents() {
    this.ui.countryHead.onclick = (e) => {
      e.stopPropagation();
      this.ui.countryMenu.classList.toggle("hidden");
      this.ui.cityMenu.classList.add("hidden");
    };

    this.ui.cityHead.onclick = (e) => {
      e.stopPropagation();
      if (this.allCities.length > 0) {
        this.ui.cityMenu.classList.toggle("hidden");
        this.ui.countryMenu.classList.add("hidden");
      }
    };

    this.ui.countryInp.onclick = (e) => e.stopPropagation();
    this.ui.cityInp.onclick = (e) => e.stopPropagation();

    window.onclick = () => {
      this.ui.countryMenu.classList.add("hidden");
      this.ui.cityMenu.classList.add("hidden");
    };

    this.ui.countryInp.oninput = (e) => {
      let val = e.target.value.toLowerCase();
      let filtered = this.allCountries.filter((c) =>
        c.name.toLowerCase().includes(val),
      );
      this.showCountries(filtered);
    };

    this.ui.exploreBtn.onclick = () => {
      let code = this.selectedCountryCode;
      let countryName = this.ui.selectedCountryText.innerText;
      let cityName = this.ui.selectedCityText.innerText;

      if (code && countryName !== "Select Country") {
        let finalCity =
          cityName === "Select City" || cityName === "Not specified"
            ? ""
            : `, ${cityName}`;
        this.showSuccessToast(countryName, finalCity);
        this.renderCountryDashboard(code);
      } else {
        this.showWarningToast("Please select a country first ✈️");
      }
    };
  }

  async getCountries() {
    try {
      let res = await fetch("https://date.nager.at/api/v3/AvailableCountries");
      let data = await res.json();
      this.allCountries = data.sort((a, b) => a.name.localeCompare(b.name));
      this.showCountries(this.allCountries);
    } catch (err) {
      console.log("Error countries:", err);
    }
  }

  showCountries(data) {
    this.ui.countryUl.innerHTML = data
      .map((item) => {
        let code = item.countryCode;
        return `
                <li data-code="${code}" data-name="${item.name}" style="padding: 10px; border-bottom: 1px solid #f0f0f0; cursor:pointer;">
                    <div style="display: flex; align-items: center; width: 100%;">
                        <img src="https://flagcdn.com/w20/${code.toLowerCase()}.png" style="margin-right: 12px; flex-shrink: 0;">
                        <span style="flex-grow: 1; text-align: left;">${item.name}</span>
                        <span style="color: #bbb; font-size: 0.8rem; font-weight: bold; width: 35px; text-align: right;">${code}</span>
                    </div>
                </li>
            `;
      })
      .join("");
    this.chooseCountry();
  }

  chooseCountry() {
    this.ui.countryUl.querySelectorAll("li").forEach((li) => {
      li.onclick = (e) => {
        e.stopPropagation();
        const name = li.dataset.name;
        const code = li.dataset.code;
        this.selectedCountryCode = code;
        this.ui.selectedCountryText.innerText = name;
        this.ui.selectedFlag.src = `https://flagcdn.com/w40/${code.toLowerCase()}.png`;
        this.ui.selectedFlag.classList.remove("hidden");
        this.ui.hiddenCountryInput.value = code;
        this.ui.countryMenu.classList.add("hidden");
        this.renderSelectionCard(name, code, "Select City (Optional)");
        this.getCities(name);
      };
    });
  }

  async getCities(country) {
    try {
      this.ui.cityUl.innerHTML = "<li>Loading...</li>";
      let res = await fetch(
        "https://countriesnow.space/api/v0.1/countries/cities",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ country }),
        },
      );
      let json = await res.json();
      this.allCities = json.data || [];
      this.showCities(this.allCities);
    } catch {
      this.ui.cityUl.innerHTML = "<li>No cities found</li>";
    }
  }

  showCities(data) {
    let limitedCities = data.slice(0, 3);
    this.ui.cityUl.innerHTML = limitedCities
      .map(
        (city) =>
          `<li class="city-item" style="padding: 12px 15px; border-bottom: 1px solid #f5f5f5; cursor: pointer;">${city}</li>`,
      )
      .join("");
    this.chooseCity();
  }

  chooseCity() {
    this.ui.cityUl.querySelectorAll(".city-item").forEach((li) => {
      li.onclick = () => {
        const cityName = li.innerText.trim();
        this.ui.selectedCityText.innerText = cityName;
        this.ui.cityMenu.classList.add("hidden");
        this.renderSelectionCard(
          this.ui.selectedCountryText.innerText,
          this.selectedCountryCode,
          cityName,
        );
      };
    });
  }

  renderSelectionCard(countryName, code, cityName) {
    const container = document.getElementById("selection-card-container");
    if (!container || !code) return;
    const displayCity =
      cityName && cityName !== "Select City"
        ? cityName
        : "Select City (Optional)";
    container.innerHTML = `
            <div class="selection-result-card animate__animated animate__fadeInUp"
                 style="border:2px solid #0d6efd; border-radius:14px; padding:15px 22px; display:flex; align-items:center; justify-content:space-between; background:#fff; margin-top:20px; box-shadow:0 6px 16px rgba(0,0,0,0.08);">
                <div style="display:flex; align-items:center; gap:18px;">
                    <img src="https://flagcdn.com/w80/${code.toLowerCase()}.png" style="border-radius:6px; width: 50px;">
                    <div>
                        <h3 style="margin:0; color:#0b2e59;">${countryName}</h3>
                        <p style="margin:4px 0 0; color:#0d6efd; font-weight:600;"><i class="fa-solid fa-location-dot"></i> ${displayCity}</p>
                    </div>
                </div>
                <button id="remove-card-btn" style="background:none; border:none; color:#cbd5e1; font-size:1.2rem; cursor:pointer;"><i class="fa-solid fa-xmark"></i></button>
            </div>
        `;
    document.getElementById("remove-card-btn").onclick = () => this.resetApp();
  }

  resetApp() {
    document.getElementById("selection-card-container").innerHTML = "";
    this.selectedCountryCode = null;
    this.ui.selectedCountryText.innerText = "Select Country";
    this.ui.selectedCityText.innerText = "Select City";
    this.ui.selectedFlag.classList.add("hidden");
    if (this.clockInterval) clearInterval(this.clockInterval);
    this.ui.dashboardContent.innerHTML = `
            <div class="initial-message-box" style="display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 300px; color: #b0b0b0;">
                <i class="fa-solid fa-globe" style="font-size: 22px;"></i>
                <p>Select a country to view detailed information</p>
            </div>
        `;
  }

  async renderCountryDashboard(code) {
    
    try {
      let res = await fetch(`https://restcountries.com/v3.1/alpha/${code}`);
      let data = await res.json();
      let country = data[0];

      const timezone = country.timezones ? country.timezones[0] : "UTC+00:00";
      const currencies =
        Object.values(country.currencies || {})
          .map((c) => `${c.name} (${c.symbol})`)
          .join(", ") || "N/A";
      const languages =
        Object.values(country.languages || {}).join(", ") || "N/A";
      const neighbors = country.borders ? country.borders.join(" ") : "None";

      this.ui.dashboardContent.innerHTML = `
                <div class="animate__animated animate__fadeIn">
                    <div id="clock-container" style="display: flex; justify-content: center; margin-bottom: 25px;">
                        <div style="background: #0b2e59; color: white; padding: 10px 30px; border-radius: 30px; display: flex; align-items: center; gap: 15px;">
                            <i class="fa-regular fa-clock"></i>
                            <span id="real-time-clock" style="font-size: 1.5rem; font-weight: 700;">00:00:00 PM</span>
                            <span style="font-size: 0.7rem; opacity:0.8;">${timezone}</span>
                        </div>
                    </div>

                    <div style="background:#fff; padding:20px; border-radius:14px; display:flex; align-items:center; gap:20px; margin-bottom:25px; border: 1px solid #f0f4f8;">
                        <img src="${country.flags.svg}" style="width:70px; border-radius:6px;">
                        <div style="text-align: left;">
                            <h2 style="margin:0; color:#0b2e59;">${country.name.common}</h2>
                            <p style="color:#64748b; margin-top:5px;"><i class="fa-solid fa-location-dot"></i> ${country.region} • ${country.subregion}</p>
                        </div>
                    </div>

                    <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:15px; margin-bottom:15px;">
                        ${this.createStatCard("CAPITAL", country.capital ? country.capital[0] : "N/A", "fa-landmark")}
                        ${this.createStatCard("POPULATION", country.population.toLocaleString(), "fa-users")}
                        ${this.createStatCard("AREA", country.area.toLocaleString() + " km²", "fa-expand")}
                        ${this.createStatCard("CONTINENT", country.continents[0], "fa-globe")}
                    </div>
                    <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:15px; margin-bottom:25px;">
                        ${this.createStatCard("CALLING CODE", country.idd.root + (country.idd.suffixes ? country.idd.suffixes[0] : ""), "fa-phone")}
                        ${this.createStatCard("DRIVING SIDE", country.car.side, "fa-car")}
                        ${this.createStatCard("WEEK STARTS", country.startOfWeek, "fa-calendar-day")}
                    </div>

                    <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:15px; margin-bottom: 25px;">
                        ${this.createInfoBox("Currency", currencies, "fa-coins")}
                        ${this.createInfoBox("Languages", languages, "fa-language")}
                        ${this.createInfoBox("Neighbors", neighbors, "fa-people-group")}
                    </div>

                    <a href="${country.maps.googleMaps}" target="_blank" style="text-decoration:none;">
                        <button class="btn-map-link" style="background:#084887; color:white; border:none; padding:12px 25px; border-radius:8px; cursor:pointer; display:flex; align-items:center; gap:10px;">
                            <i class="fa-solid fa-map-location-dot"></i> View on Google Maps
                        </button>
                    </a>
                </div>
            `;
      this.startClock(timezone);

const countryName = country.name.common;
const shortCode = country.cca2; 

this.updateHolidaysPage(shortCode, countryName);
    } catch (err) {
      console.error(err);
    }

const capital = country.capital ? country.capital[0] : country.name.common;
const shortCode = country.cca2;

this.updateEventsPage(shortCode, capital);

  }

  createStatCard(title, value, icon) {
    return `
            <div class="stat-card-hover" style="background:#F8FAFC; padding:20px; border-radius:12px; border: 1px solid #f0f4f8; display:flex; flex-direction:column; align-items:center; text-align:center; transition:0.3s;">
                <i class="fa-solid ${icon}" style="color:#084887; font-size:1.3rem; margin-bottom:10px;"></i>
                <span style="font-size:0.7rem; color:#94a3b8; font-weight:700;">${title}</span>
                <h4 style="margin-top:5px; color:#1e293b;">${value}</h4>
            </div>
        `;
  }

  createInfoBox(title, value, icon) {
    let content = "";

    if (title === "Neighbors" && value !== "None") {
      const codes = value.split(" ");
      content = codes
        .map(
          (code) => `
            <span onclick="window.app.renderCountryDashboard('${code.trim()}')" 
                  class="neighbor-btn"
                  style="background:#fff; border:1px solid #e2e8f0; padding:4px 12px; border-radius:20px; 
                         font-size:0.8rem; cursor:pointer; transition:0.2s; display:inline-block; margin:2px;">
                ${code}
            </span>
        `,
        )
        .join("");
    } else {
      content = `<span style="background:#fff; border:1px solid #e2e8f0; padding:4px 12px; border-radius:20px; font-size:0.8rem;">${value}</span>`;
    }

    return `
        <div style="background:#F8FAFC; padding:15px; border-radius:12px; border: 1px solid #f0f4f8;">
            <div style="color:#64748b; font-size:0.8rem; font-weight:600; margin-bottom:8px;">
                <i class="fa-solid ${icon}" style="color:#084887;"></i> ${title}
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:5px;">
                ${content}
            </div>
        </div>
    `;
  }

  startClock(timezoneStr) {
    if (this.clockInterval) clearInterval(this.clockInterval);
    const updateTime = () => {
      const clockEl = document.getElementById("real-time-clock");
      if (!clockEl) return;
      let offset = 0;
      if (timezoneStr.includes("+") || timezoneStr.includes("-")) {
        const parts = timezoneStr.replace("UTC", "").split(":");
        offset = parseInt(parts[0]) + (parts[1] ? parseInt(parts[1]) / 60 : 0);
      }
      const now = new Date();
      const targetDate = new Date(
        now.getTime() + now.getTimezoneOffset() * 60000 + offset * 3600000,
      );
      clockEl.innerText = targetDate.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });
    };
    updateTime();
    this.clockInterval = setInterval(updateTime, 1000);
  }

  showSuccessToast(country, city) {
    const toast = document.createElement("div");
    toast.className = "animate__animated animate__fadeInRight";
    toast.style.cssText = `position:fixed; bottom:30px; right:30px; background:#00875a; color:white; padding:15px 25px; border-radius:12px; display:flex; align-items:center; gap:15px; z-index:9999;`;
    toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> Exploring ${country}${city}!`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  showWarningToast(message) {
    const toast = document.createElement("div");
    toast.className = "animate__animated animate__fadeInRight";
    toast.style.cssText = `position:fixed; bottom:30px; right:30px; background:#242a31; color:white; padding:15px 25px; border-radius:12px; display:flex; align-items:center; gap:15px; z-index:9999;`;
    toast.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

async updateHolidaysPage(countryCode, countryName) {
    const container = document.getElementById('holidays-content');
    const selection = document.getElementById('holidays-selection');
    const description = document.getElementById('holidays-description');

    if (!container) return;

    if (!countryCode) {
        container.classList.remove('holidays-grid-layout'); 
        container.innerHTML = `
            <div class="no-selection-wrapper">
                <div class="no-selection-icon"><i class="fa-solid fa-calendar-xmark"></i></div>
                <h2>No Country Selected</h2>
                <p>Select a country from the dashboard to explore public holidays</p>
                <button class="btn-go-dashboard" onclick="document.querySelector('[data-view=\'dashboard\']').click()">
                    <i class="fa-solid fa-globe"></i> Go to Dashboard
                </button>
            </div>`;
        return;
    }

    container.classList.add('holidays-grid-layout'); 
    container.innerHTML = '<div class="loader" style="grid-column: 1/-1;">Loading 2026 Holidays...</div>';

    if (selection) {
        selection.innerHTML = `
            <div class="current-selection-badge">
                <img src="https://flagcdn.com/w40/${countryCode.toLowerCase()}.png" class="selection-flag">
                <span>${countryName}</span>
                <span class="selection-year">2026</span>
            </div>`;
    }
    if (description) description.innerText = `Browse public holidays for ${countryName} and plan your trips`;

    try {
        const res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/2026/${countryCode}`);
        const holidays = await res.json();
        container.innerHTML = ''; 

        holidays.forEach(h => {
            const date = new Date(h.date);
            container.innerHTML += `
                <div class="holiday-card animate__animated animate__fadeIn">
                    <div class="holiday-card-header">
                        <div class="holiday-date-box">
                            <span class="day">${date.getDate()}</span>
                            <span class="month">${date.toLocaleString('en', {month:'short'})}</span>
                        </div>
                        <button class="holiday-action-btn"><i class="fa-regular fa-heart"></i></button>
                    </div>
                    <h3>${h.localName}</h3>
                    <p class="holiday-name">${h.name}</p>
                    <div class="holiday-card-footer">
                        <span class="holiday-day-badge"><i class="fa-regular fa-calendar"></i> ${date.toLocaleString('en', {weekday:'long'})}</span>
                        <span class="holiday-type-badge">${h.types[0]}</span>
                    </div>
                </div>`;
        });
    } catch (err) {
        container.innerHTML = `<p style="grid-column: 1/-1;">Couldn't load holidays. Please try again.</p>`;
    }
}
renderStatusMessage(containerId, mode) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.classList.remove('events-grid-layout', 'holidays-grid-layout');
    
    let content = '';
    
    if (mode === 'no-country') {
        content = `
            <div class="empty-state-container">
                <div class="empty-state-icon"><i class="fa-solid fa-earth-americas"></i></div>
                <h2>No Country Selected</h2>
                <p>Select a country from the dashboard to explore local data</p>
                <button class="btn-empty-state" onclick="app.showView('dashboard')">
                    <i class="fa-solid fa-house"></i> Go to Dashboard
                </button>
            </div>`;
    } else if (mode === 'no-data') {
        content = `
            <div class="empty-state-container">
                <div class="empty-state-icon"><i class="fa-solid fa-ticket"></i></div>
                <h2>No Events Found</h2>
                <p>No events found for this location</p>
            </div>`;
    }

    container.innerHTML = content;
}
async updateEventsPage(countryCode, cityName) {
    if (!countryCode) {
        this.renderStatusMessage('events-content', 'no-country');
        return;
    }

    try {
        const res = await fetch(`https://app.ticketmaster.com/discovery/v2/events.json?apikey=VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y&city=${cityName}&countryCode=${countryCode}`);
        const data = await res.json();

        if (data._embedded && data._embedded.events) {
            document.getElementById('events-content').classList.add('events-grid-layout');
        } else {
            this.renderStatusMessage('events-content', 'no-data');
        }
    } catch (e) {
        this.renderStatusMessage('events-content', 'no-data');
    }
}

renderWeatherUI(data) {
    const current = data.current;
    const daily = data.daily;
    const hourly = data.hourly;
    const status = this.getWeatherDescription(current.weather_code);

    const heroCard = document.querySelector(".weather-hero-card");
    heroCard.className = `weather-hero-card ${status.class}`;

    document.getElementById("main-temp").innerText = Math.round(current.temperature_2m);
    document.getElementById("main-condition").innerText = status.text;
    document.getElementById("main-feels").innerText = `Feels like ${Math.round(current.apparent_temperature)}°C`;
    document.getElementById("main-high").innerHTML = `<i class="fa-solid fa-arrow-up"></i> ${Math.round(daily.temperature_2m_max[0])}°`;
    document.getElementById("main-low").innerHTML = `<i class="fa-solid fa-arrow-down"></i> ${Math.round(daily.temperature_2m_min[0])}°`;
    document.getElementById("main-icon").innerHTML = `<i class="fa-solid ${status.icon}"></i>`;
    
    document.getElementById("hero-date").innerText = new Date().toLocaleDateString('en-US', { 
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' 
    });

    
    document.getElementById("val-humidity").innerText = `${current.relative_humidity_2m}%`;
    document.getElementById("val-wind").innerText = `${current.wind_speed_10m} km/h`;
    
    const uvVal = current.uv_index;
    const uvLevel = this.getUVLevel(uvVal);
    const uvElement = document.getElementById("val-uv");
    uvElement.innerHTML = `${uvVal} <span class="uv-level ${uvLevel.class}">${uvLevel.text}</span>`;

    document.getElementById("val-precip").innerText = `${daily.precipitation_probability_max[0]}%`;

    const hourlyCont = document.getElementById("hourly-container");
    hourlyCont.innerHTML = hourly.time.slice(0, 15).map((time, i) => {
        const d = new Date(time);
        const h = d.getHours() % 12 || 12;
        const ampm = d.getHours() >= 12 ? 'PM' : 'AM';
        const hStatus = this.getWeatherDescription(hourly.weather_code[i]);
        const isNow = i === 0;
        return `
            <div class="hourly-item ${isNow ? 'now' : ''}">
                <span class="hourly-time">${isNow ? 'Now' : h + ampm}</span>
                <div class="hourly-icon"><i class="fa-solid ${hStatus.icon}"></i></div>
                <span class="hourly-temp">${Math.round(hourly.temperature_2m[i])}°</span>
            </div>`;
    }).join("");

    const dailyCont = document.getElementById("daily-container");
    dailyCont.innerHTML = daily.time.map((date, i) => {
        const d = new Date(date);
        const dayLabel = i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' });
        const dStatus = this.getWeatherDescription(daily.weather_code[i]);
        const precip = daily.precipitation_probability_max[i];
        return `
            <div class="forecast-day ${i === 0 ? 'today' : ''}">
                <div class="forecast-day-name">
                    <span class="day-label">${dayLabel}</span>
                    <span class="day-date">${d.getDate()} ${d.toLocaleString('en-US', { month: 'short' })}</span>
                </div>
                <div class="forecast-icon"><i class="fa-solid ${dStatus.icon}"></i></div>
                <div class="forecast-temps">
                    <span class="temp-max">${Math.round(daily.temperature_2m_max[i])}°</span>
                    <span class="temp-min">${Math.round(daily.temperature_2m_min[i])}°</span>
                </div>
                <div class="forecast-precip">
                    ${precip > 0 ? `<i class="fa-solid fa-droplet"></i><span>${precip}%</span>` : ''}
                </div>
            </div>`;
    }).join("");
}

getUVLevel(val) {
    if (val <= 2) return { text: "Low", class: "low" };
    if (val <= 5) return { text: "Moderate", class: "moderate" };
    if (val <= 7) return { text: "High", class: "high" };
    if (val <= 10) return { text: "Very High", class: "very-high" };
    return { text: "Extreme", class: "extreme" };
}

getWeatherDescription(code) {
    const mapping = {
        0: { text: "Clear Sky", icon: "fa-sun", class: "weather-sunny" },
        1: { text: "Mainly Clear", icon: "fa-cloud-sun", class: "weather-sunny" },
        2: { text: "Partly Cloudy", icon: "fa-cloud-sun", class: "weather-cloudy" },
        3: { text: "Overcast", icon: "fa-cloud", class: "weather-cloudy" },
        45: { text: "Foggy", icon: "fa-smog", class: "weather-foggy" },
        61: { text: "Rainy", icon: "fa-cloud-showers-heavy", class: "weather-rainy" },
        95: { text: "Stormy", icon: "fa-cloud-bolt", class: "weather-stormy" }
    };
    return mapping[code] || { text: "Default", icon: "fa-cloud", class: "weather-default" };
}
}
window.app = new TravelApp();
