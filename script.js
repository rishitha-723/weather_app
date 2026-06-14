
// script.js

const API_KEY = "c8e38226a6d5cb87f8abf736af1f7104";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");

const weatherResult = document.getElementById("weatherResult");
const forecastContainer = document.getElementById("forecastContainer");
const recentSearches = document.getElementById("recentSearches");

// Initialize recent searches
loadRecentSearches();

// Search button
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();

    if (city === "") {
        weatherResult.innerHTML = `
            <p>⚠️ Please enter a city name.</p>
        `;
        return;
    }

    getWeatherByCity(city);
});

// Enter key support
cityInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        searchBtn.click();
    }
});

// My Location
locationBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
        weatherResult.innerHTML = `
            <p>❌ Geolocation is not supported by your browser.</p>
        `;
        return;
    }

    weatherResult.innerHTML = `
        <p>⏳ Detecting your location...</p>
    `;

    navigator.geolocation.getCurrentPosition(
        position => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            getWeatherByCoordinates(lat, lon);
        },
        () => {
            weatherResult.innerHTML = `
                <p>❌ Unable to retrieve your location.</p>
            `;
        }
    );
});

// Current weather by city
async function getWeatherByCity(city) {

    weatherResult.innerHTML = `
        <p>⏳ Loading weather data...</p>
    `;

    forecastContainer.innerHTML = "";

    try {

        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
        );

        const data = await response.json();

        if (data.cod !== 200) {
            weatherResult.innerHTML = `
                <p>❌ City not found.</p>
            `;
            return;
        }

        displayCurrentWeather(data);

        saveRecentSearch(city);

        getForecast(city);

    } catch (error) {

        weatherResult.innerHTML = `
            <p>⚠️ Something went wrong. Please try again.</p>
        `;

        console.error(error);
    }
}

// Current weather by coordinates
async function getWeatherByCoordinates(lat, lon) {

    try {

        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );

        const data = await response.json();

        displayCurrentWeather(data);

        saveRecentSearch(data.name);

        getForecast(data.name);

    } catch (error) {

        weatherResult.innerHTML = `
            <p>⚠️ Something went wrong.</p>
        `;

        console.error(error);
    }
}

// Display current weather
function displayCurrentWeather(data) {

    const iconCode = data.weather[0].icon;

    const iconUrl =
        `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    weatherResult.innerHTML = `
        <h2>📍 ${data.name}, ${data.sys.country}</h2>

        <img src="${iconUrl}" alt="Weather Icon">

        <p>🌡️ Temperature: ${data.main.temp}°C</p>

        <p>🥵 Feels Like: ${data.main.feels_like}°C</p>

        <p>💧 Humidity: ${data.main.humidity}%</p>

        <p>💨 Wind Speed: ${data.wind.speed} m/s</p>

        <p>☁️ Condition: ${data.weather[0].description}</p>
    `;
}

// 5-day forecast
async function getForecast(city) {

    try {

        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
        );

        const data = await response.json();

        forecastContainer.innerHTML = "";

        const dailyForecasts = data.list.filter(item =>
            item.dt_txt.includes("12:00:00")
        );

        dailyForecasts.forEach(day => {

            const date = new Date(day.dt_txt);

            const icon =
                `https://openweathermap.org/img/wn/${day.weather[0].icon}.png`;

            forecastContainer.innerHTML += `
                <div class="forecast-card">

                    <h4>
                        ${date.toLocaleDateString("en-US", {
                            weekday: "short"
                        })}
                    </h4>

                    <img src="${icon}" alt="Forecast Icon">

                    <p>${Math.round(day.main.temp)}°C</p>

                    <p>${day.weather[0].main}</p>

                </div>
            `;
        });

    } catch (error) {

        console.error(error);
    }
}

// Save recent searches
function saveRecentSearch(city) {

    let searches =
        JSON.parse(localStorage.getItem("recentSearches")) || [];

    searches = searches.filter(item => item !== city);

    searches.unshift(city);

    searches = searches.slice(0, 5);

    localStorage.setItem(
        "recentSearches",
        JSON.stringify(searches)
    );

    loadRecentSearches();
}

// Load recent searches
function loadRecentSearches() {

    const searches =
        JSON.parse(localStorage.getItem("recentSearches")) || [];

    recentSearches.innerHTML = "";

    searches.forEach(city => {

        const btn = document.createElement("button");

        btn.textContent = city;

        btn.addEventListener("click", () => {
            cityInput.value = city;
            getWeatherByCity(city);
        });

        recentSearches.appendChild(btn);
    });
}

