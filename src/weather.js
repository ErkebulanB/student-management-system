const { HttpError } = require('./errors');

const url = new URL('https://api.open-meteo.com/v1/forecast');
url.search = new URLSearchParams({
  latitude: '43.2389', longitude: '76.8897', timezone: 'Asia/Almaty',
  current: 'temperature_2m,wind_speed_10m,weather_code'
}).toString();

const conditions = {
  0: 'Ашық', 1: 'Көбіне ашық', 2: 'Ала бұлтты', 3: 'Бұлтты',
  45: 'Тұман', 48: 'Қыраулы тұман', 51: 'Сіркіреме', 53: 'Сіркіреме', 55: 'Қатты сіркіреме',
  56: 'Мұзды сіркіреме', 57: 'Мұзды сіркіреме', 61: 'Жаңбыр', 63: 'Жаңбыр', 65: 'Қатты жаңбыр',
  66: 'Мұзды жаңбыр', 67: 'Мұзды жаңбыр', 71: 'Қар', 73: 'Қар', 75: 'Қалың қар',
  77: 'Қар түйіршіктері', 80: 'Нөсер', 81: 'Нөсер', 82: 'Қатты нөсер', 85: 'Қарлы нөсер',
  86: 'Қарлы нөсер', 95: 'Найзағай', 96: 'Бұршақты найзағай', 99: 'Бұршақты найзағай'
};

function weatherService(fetchWeather = fetch, timeoutMs = 4500) {
  let cached;
  let pending;
  async function load() {
    try {
      const response = await fetchWeather(url, { signal: AbortSignal.timeout(timeoutMs), redirect: 'error' });
      if (!response.ok) throw new Error('Open-Meteo HTTP ' + response.status);
      const { current } = await response.json();
      if (!current || !Number.isFinite(current.temperature_2m) || !Number.isFinite(current.wind_speed_10m) ||
          !Number.isInteger(current.weather_code) || typeof current.time !== 'string') throw new Error('Invalid weather data');
      const data = {
        city: 'Алматы', temperature: current.temperature_2m, windSpeed: current.wind_speed_10m,
        observedAt: current.time, timezone: 'Asia/Almaty', fetchedAt: new Date().toISOString(),
        condition: conditions[current.weather_code] || 'Белгісіз', weatherCode: current.weather_code
      };
      cached = { data, expires: Date.now() + 60_000 };
      return data;
    } catch {
      throw new HttpError(503, 'Ауа райы қызметі уақытша қолжетімсіз.');
    } finally {
      pending = undefined;
    }
  }

  return () => {
    if (cached?.expires > Date.now()) return cached.data;
    pending ??= Promise.resolve().then(load);
    return pending;
  };
}

module.exports = { weatherService };
