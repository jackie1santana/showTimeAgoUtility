(() => {
  const field = document.querySelector('#timestamp');
  const result = document.querySelector('.result');
  function format() {
    const value = field.value.trim();
    if (Number.isNaN(new Date(value).getTime())) {
      result.textContent = 'Enter a valid date, such as 2026-01-01T12:00:00Z.';
    } else if (new Date(value).getTime() > Date.now()) {
      result.textContent = 'Choose a timestamp in the past.';
    } else {
      result.textContent = window.showTimeAgo(value);
    }
  }
  function preset(seconds) {
    field.value = new Date(Date.now() - Number(seconds) * 1000).toISOString();
    format();
  }
  document.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    format();
  });
  document.querySelectorAll('[data-seconds]').forEach((button) => {
    button.addEventListener('click', () => preset(button.dataset.seconds));
  });
  preset(30);
})();
