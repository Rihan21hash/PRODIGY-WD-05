// =============================================
// WEATHER APP — app.js
// Uses OpenWeatherMap API
// =============================================

// ⚠️ Add your OpenWeatherMap API key here when ready:
const API_KEY = '04c3837f14df0ddc4c87613ad60c294b';

const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// ---- DOM References ----
const cityInput    = document.getElementById('city-input');
const searchBtn    = document.getElementById('search-btn');
const errorMsg     = document.getElementById('error-msg');
const cityName     = document.getElementById('city-name');
const countryName  = document.getElementById('country-name');
const weatherIcon  = document.getElementById('weather-icon');
const temperature  = document.getElementById('temperature');
const weatherDesc  = document.getElementById('weather-desc');
const feelsLike    = document.getElementById('feels-like');
const humidity     = document.getElementById('humidity');
const windSpeed    = document.getElementById('wind-speed');
const uvIndex      = document.getElementById('uv-index');
const forecastGrid = document.getElementById('forecast-grid');
const headerDate   = document.getElementById('header-date');

// ---- Init ----
setHeaderDate();

// ---- Event Listeners ----
searchBtn.addEventListener('click', handleSearch);
cityInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleSearch();
});

// ---- Functions ----

function setHeaderDate() {
  const now = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  headerDate.textContent = now.toLocaleDateString('en-US', options);
}

function handleSearch() {
  const city = cityInput.value.trim();
  if (!city) {
    showError('Please enter a city name.');
    return;
  }
  clearError();
  fetchWeather(city);
}

async function fetchWeather(city) {
  setLoading(true);
  try {
    // Current weather
    const weatherRes = await fetch(
      `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
    );

    if (!weatherRes.ok) {
      if (weatherRes.status === 404) throw new Error('City not found. Please check the spelling.');
      if (weatherRes.status === 401) throw new Error('API key not activated yet. New keys can take up to 2 hours to activate on OpenWeatherMap.');
      throw new Error('Failed to fetch weather data. Try again later.');
    }

    const weatherData = await weatherRes.json();

    // 5-day forecast
    const forecastRes = await fetch(
      `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
    );
    const forecastData = forecastRes.ok ? await forecastRes.json() : null;

    renderCurrentWeather(weatherData);
    if (forecastData) renderForecast(forecastData);

  } catch (err) {
    showError(err.message);
    resetUI();
  } finally {
    setLoading(false);
  }
}

function renderCurrentWeather(data) {
  cityName.textContent    = data.name;
  countryName.textContent = data.sys.country;
  temperature.textContent = Math.round(data.main.temp);
  weatherDesc.textContent = data.weather[0].description;
  feelsLike.textContent   = `${Math.round(data.main.feels_like)}°C`;
  humidity.textContent    = `${data.main.humidity}%`;
  windSpeed.textContent   = `${(data.wind.speed * 3.6).toFixed(1)} km/h`;
  uvIndex.textContent     = 'N/A'; // UV requires a separate OneCall API endpoint

  const iconCode = data.weather[0].icon;
  weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  weatherIcon.alt = data.weather[0].description;
}

function renderForecast(data) {
  // Filter: one entry per day (around 12:00)
  const daily = data.list.filter(item => item.dt_txt.includes('12:00:00')).slice(0, 5);

  if (!daily.length) {
    forecastGrid.innerHTML = '<div class="forecast-placeholder">No forecast data available.</div>';
    return;
  }

  forecastGrid.innerHTML = daily.map(day => {
    const date     = new Date(day.dt * 1000);
    const dayName  = date.toLocaleDateString('en-US', { weekday: 'short' });
    const iconCode = day.weather[0].icon;
    const high     = Math.round(day.main.temp_max);
    const low      = Math.round(day.main.temp_min);

    return `
      <div class="forecast-card">
        <p class="fc-day">${dayName}</p>
        <img src="https://openweathermap.org/img/wn/${iconCode}.png" alt="${day.weather[0].description}" />
        <p class="fc-high">${high}°</p>
        <p class="fc-low">${low}°</p>
      </div>
    `;
  }).join('');
}

function showError(message) {
  errorMsg.textContent = message;
}

function clearError() {
  errorMsg.textContent = '';
}

function setLoading(isLoading) {
  searchBtn.disabled = isLoading;
  searchBtn.textContent = isLoading ? 'Loading...' : 'Search';
}

function resetUI() {
  cityName.textContent    = '--';
  countryName.textContent = '--';
  temperature.textContent = '--';
  weatherDesc.textContent = '--';
  feelsLike.textContent   = '--';
  humidity.textContent    = '--';
  windSpeed.textContent   = '--';
  uvIndex.textContent     = '--';
  weatherIcon.src         = '';
  forecastGrid.innerHTML  = '<div class="forecast-placeholder">Search a city to see the forecast</div>';
}
