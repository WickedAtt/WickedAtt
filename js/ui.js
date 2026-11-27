const TAB_NAMES = ['about', 'trains', 'hobbies', 'music', 'games', 'portfolio'];
const DISCORD_NICK = 'WickedAtt';

function loadSetting(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

function saveSetting(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {}
}

function isEnglish() {
  return document.documentElement.lang === 'en';
}

const langButtons = document.querySelectorAll('.lang button');

function setLanguage(lang) {
  document.documentElement.lang = lang;
  langButtons.forEach(button => {
    button.classList.toggle('active', button.dataset.lang === lang);
  });

  const gameSearch = document.getElementById('game-search');
  gameSearch.placeholder = lang === 'en' ? 'Search games…' : 'Пошук гри…';

  saveSetting('lang', lang);
}

langButtons.forEach(button => {
  button.addEventListener('click', () => setLanguage(button.dataset.lang));
});

setLanguage(loadSetting('lang') || 'uk');

function showTab(name, scrollToTop) {
  if (!TAB_NAMES.includes(name)) {
    name = 'about';
  }

  document.querySelectorAll('.tab').forEach(tab => {
    tab.classList.toggle('active', tab.id === 'tab-' + name);
  });
  document.querySelectorAll('.tabs button').forEach(button => {
    button.classList.toggle('active', button.dataset.tab === name);
  });

  history.replaceState(null, '', '#' + name);

  if (scrollToTop) {
    document.querySelector('.hero').scrollIntoView({ behavior: 'smooth' });
  }
}

document.querySelectorAll('[data-tab]').forEach(button => {
  const isHeroButton = button.classList.contains('btn');
  button.addEventListener('click', () => showTab(button.dataset.tab, isHeroButton));
});

showTab(location.hash.slice(1));

const discordButton = document.getElementById('copyDiscord');

discordButton.addEventListener('click', () => {
  navigator.clipboard.writeText(DISCORD_NICK).then(() => {
    discordButton.textContent = isEnglish() ? 'Copied!' : 'Скопійовано!';
    setTimeout(() => {
      discordButton.textContent = 'Discord: ' + DISCORD_NICK;
    }, 1500);
  });
});

function updateClock() {
  const time = new Date().toLocaleTimeString('uk-UA', {
    timeZone: 'Europe/Oslo',
    hour: '2-digit',
    minute: '2-digit'
  });
  document.getElementById('my-time').textContent = time;
}

updateClock();
setInterval(updateClock, 10000);
