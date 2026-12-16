
const form = document.getElementById("weatherForm");
const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("searchBtn");
const statusText = document.getElementById("status");
const weatherResults = document.getElementById("weatherResults");
const forecastContainer = document.getElementById("forecastContainer");

// Weather code information
const weatherCodes = {
    0: { label: "Clear Sky", icon: "☀️" },
    1: { label: "Mainly Clear", icon: "🌤️" },
    2: { label: "Partly Cloudy", icon: "⛅" },
    3: { label: "Overcast", icon: "☁️" },
    45: { label: "Foggy", icon: "🌫️" },
    48: { label: "Rime Fog", icon: "🌫️" },
    51: { label: "Light Drizzle", icon: "🌦️" },
    53: { label: "Moderate Drizzle", icon: "🌦️" },
    55: { label: "Heavy Drizzle", icon: "🌧️" },
    61: { label: "Light Rain", icon: "🌧️" },
    63: { label: "Moderate Rain", icon: "🌧️" },
    65: { label: "Heavy Rain", icon: "🌧️" },
    71: { label: "Light Snow", icon: "🌨️" },
    73: { label: "Moderate Snow", icon: "❄️" },
    75: { label: "Heavy Snow", icon: "❄️" },
    77: { label: "Snow Grains", icon: "❄️" },
    80: { label: "Rain Showers", icon: "🌦️" },
    81: { label: "Moderate Showers", icon: "🌧️" },
    82: { label: "Heavy Showers", icon: "⛈️" },
    85: { label: "Snow Showers", icon: "🌨️" },
    86: { label: "Heavy Snow Showers", icon: "❄️" },
    95: { label: "Thunderstorm", icon: "⛈️" },
    96: { label: "Thunderstorm with Hail", icon: "⛈️" },
    99: { label: "Severe Thunderstorm", icon: "⛈️" }
};

// Find city using Geocoding API
async function findCity(name) {

    const url =
        "https://geocoding-api.open-meteo.com/v1/search?name=" +
        encodeURIComponent(name) +
        "&count=1&language=en&format=json";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("City search service is unavailable.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please try another city.");
    }

    const city = data.results[0];

    return {
        name: city.name,
        country: city.country,
        latitude: city.latitude,
        longitude: city.longitude
    };
}

// Fetch weather information
async function getWeather(latitude, longitude) {

    const url =
        "https://api.open-meteo.com/v1/forecast?" +
        "latitude=" + latitude +
        "&longitude=" + longitude +
        "&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m" +
        "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
        "&forecast_days=5&timezone=auto";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather information.");
    }

    return await response.json();
}

// Get weather description
function getWeatherInfo(code) {

    return weatherCodes[code] || {
        label: "Unknown Weather",
        icon: "🌡️"
    };
}

// Display current weather
function displayCurrentWeather(city, weather) {

    const current = weather.current;
    const weatherInfo = getWeatherInfo(current.weather_code);

    document.getElementById("cityName").textContent =
        city.name + ", " + city.country;

    document.getElementById("currentDate").textContent =
        new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    document.getElementById("currentIcon").textContent =
        weatherInfo.icon;

    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m) + "°C";

    document.getElementById("weatherDescription").textContent =
        weatherInfo.label;

    document.getElementById("feelsLike").textContent =
        Math.round(current.apparent_temperature) + "°C";

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("windSpeed").textContent =
        current.wind_speed_10m + " km/h";

    document.getElementById("precipitation").textContent =
        current.precipitation + " mm";
}

// Display five-day forecast
function displayForecast(weather) {

    forecastContainer.innerHTML = "";

    const daily = weather.daily;

    daily.time.forEach((date, index) => {

        const weatherInfo =
            getWeatherInfo(daily.weather_code[index]);

        const card = document.createElement("div");
        card.className = "forecast-card";

        const day = new Date(date + "T12:00:00").toLocaleDateString(
            "en-IN",
            { weekday: "short" }
        );

        const heading = document.createElement("h3");
        heading.textContent = day;

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = weatherInfo.icon;

        const condition = document.createElement("p");
        condition.className = "forecast-condition";
        condition.textContent = weatherInfo.label;

        const temperature = document.createElement("p");
        temperature.className = "forecast-temp";
        temperature.textContent =
            Math.round(daily.temperature_2m_max[index]) +
            "°C / " +
            Math.round(daily.temperature_2m_min[index]) +
            "°C";

        card.appendChild(heading);
        card.appendChild(icon);
        card.appendChild(condition);
        card.appendChild(temperature);

        forecastContainer.appendChild(card);
    });
}

// Main weather search function
async function searchWeather(cityName) {

    const name = cityName.trim();

    if (!name) {
        statusText.textContent = "Please enter a city name.";
        weatherResults.hidden = true;
        return;
    }

    searchBtn.disabled = true;
    statusText.textContent = "Loading weather information...";
    
    try {

        const city = await findCity(name);

        const weather = await getWeather(
            city.latitude,
            city.longitude
        );

        displayCurrentWeather(city, weather);

        displayForecast(weather);

        weatherResults.hidden = false;

        statusText.textContent =
            "Weather information loaded successfully.";

        // Remember last searched city
        localStorage.setItem("lastCity", name);

    } catch (error) {

        weatherResults.hidden = true;

        if (error instanceof TypeError) {
            statusText.textContent =
                "Network problem. Please check your internet connection.";
        } else {
            statusText.textContent = error.message;
        }

    } finally {

        searchBtn.disabled = false;

    }
}

// Search form submission
form.addEventListener("submit", function(event) {

    event.preventDefault();

    searchWeather(cityInput.value);

});

// Load last searched city
window.addEventListener("DOMContentLoaded", function() {

    const lastCity = localStorage.getItem("lastCity");

    if (lastCity) {
        cityInput.value = lastCity;
        searchWeather(lastCity);
    }

});
