const notification = document.querySelector('#notification');
function notify(text, error = false) {
  notification.hidden = false;
  notification.textContent = text;
  notification.classList.toggle('failed', error);
  notification.scrollIntoView({ block: 'nearest' });
}
const message = sessionStorage.getItem('sms-notice');
if (message) {
  sessionStorage.removeItem('sms-notice');
  notify(message);
}
for (const form of document.querySelectorAll('form[data-api]')) {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (form.dataset.confirm && !confirm(form.dataset.confirm)) return;
    const method = form.dataset.method;
    const button = form.querySelector('button');
    button.disabled = true;
    try {
      const response = await fetch(form.dataset.api, {
        method, headers: {'Content-Type':'application/json', 'X-SMS-Client':'dashboard'},
        body: method === 'DELETE' ? undefined : JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      const result = response.status === 204 ? null : await response.json();
      if (!response.ok) return notify(result.error.message, true);
      sessionStorage.setItem('sms-notice', method === 'DELETE' ? 'Жазба жойылды.' : 'Өзгерістер сақталды.');
      const resource = form.dataset.api.split('/')[2];
      location.assign('/' + resource + (resource === 'students' && result ? '/' + result.id : ''));
    } catch {
      notify('Сервер жауабын алу мүмкін болмады. Бетті жаңартыңыз.', true);
    } finally { button.disabled = false; }
  });
}
