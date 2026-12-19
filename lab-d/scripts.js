const API_KEY = '3ddff50bc41ef1892d909f73089eb0f9';

const cityInput = document.getElementById('city');
const cityName = document.getElementById('city-name');
const weatherContainer = document.getElementById('weather');

document.getElementById('search-form').addEventListener('submit', function(event) {
  event.preventDefault();

  const city = cityInput.value.trim();
  if (city === '') {
    return;
  }

  getWeather(city);
});

function getWeather(city) {
  weatherContainer.innerHTML = '';

  const currentCard = document.createElement('div');
  currentCard.className = 'card';
  weatherContainer.appendChild(currentCard);

  const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=pl`;

  const req = new XMLHttpRequest();
  req.open('GET', currentUrl, true);
  req.addEventListener('load', function() {
    const data = JSON.parse(req.responseText);
    console.log(data);

    if (req.status !== 200) {
      cityName.innerText = 'Nie znaleziono miejscowości.';
      currentCard.remove();
      return;
    }

    cityName.innerText = `${data.name}, ${data.sys.country}`;
    currentCard.innerHTML = getCardHtml('Teraz', data);
  });
  req.send(null);

  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric&lang=pl`;

  fetch(forecastUrl)
    .then((response) => {
      return response.json();
    })
    .then((data) => {
      console.log(data);

      if (data.cod !== '200') {
        return;
      }

      const days = data.list.filter((item) => item.dt_txt.includes('12:00:00'));

      for (const item of days) {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = getCardHtml(item.dt_txt.substring(0, 10), item);
        weatherContainer.appendChild(card);
      }
    });
}

function getCardHtml(title, item) {
  return `
    <p><strong>${title}</strong></p>
    <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png" alt="">
    <p class="temp">${Math.round(item.main.temp)}°C</p>
    <p>${item.weather[0].description}</p>
    <p>Odczuwalna: ${Math.round(item.main.feels_like)}°C</p>
    <p>Wilgotność: ${item.main.humidity}%</p>
    <p>Ciśnienie: ${item.main.pressure} hPa</p>
  `;
}
