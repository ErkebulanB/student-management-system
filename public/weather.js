const weather = document.querySelector('#weather');
fetch('/api/weather')
  .then(response => {
    if (!response.ok) throw new Error('Weather unavailable');
    return response.json();
  })
  .then(data => {
    const temperature = document.createElement('strong');
    temperature.className = 'temperature';
    temperature.textContent = data.temperature + ' °C';
    const details = document.createElement('p');
    details.textContent = data.condition + ' · Жел ' + data.windSpeed + ' км/сағ';
    const time = document.createElement('small');
    time.textContent = 'Өлшем уақыты · ' + data.observedAt.replace('T', ' ');
    weather.replaceChildren(temperature, details, time);
  })
  .catch(() => { weather.textContent = 'Ауа райы деректері уақытша қолжетімсіз.'; });
