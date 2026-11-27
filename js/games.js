const STEAM_IMAGES = 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/';
const MIN_TOP_HOURS = 10;

function gameImage(id, image) {
  if (image === '') {
    return `${STEAM_IMAGES}${id}/header.jpg`;
  }
  if (/^[0-9a-f]{40}$/.test(image)) {
    return `${STEAM_IMAGES}${id}/${image}/header.jpg`;
  }
  return `${STEAM_IMAGES}${id}/${image}`;
}

function formatHours(hours) {
  if (hours >= 1) return Math.round(hours);
  if (hours > 0) return '< 1';
  return '0';
}

function gameCard([id, name, hours, image], extraInfo = '') {
  return `
    <a class="card" href="https://store.steampowered.com/app/${id}/" target="_blank">
      <img src="${gameImage(id, image)}" alt="" loading="lazy">
      <div class="name">
        ${name}
        <small class="hours">
          ${extraInfo}
          <span class="uk">${formatHours(hours)} год загалом</span>
          <span class="en">${formatHours(hours)} h total</span>
        </small>
      </div>
    </a>`;
}

function recentInfo(minutes) {
  const hours = formatHours(minutes / 60);
  return `
    <span class="recent-h">
      <span class="uk">${hours} год за 2 тижні ·</span>
      <span class="en">${hours} h last 2 weeks ·</span>
    </span>`;
}

const gamesById = Object.fromEntries(steamGames.map(game => [game[0], game]));
const topGames = steamGames
  .filter(game => game[2] >= MIN_TOP_HOURS)
  .sort((a, b) => b[2] - a[2]);
const gamesByName = steamGames
  .slice()
  .sort((a, b) => a[1].localeCompare(b[1]));

const categories = {
  recent: () => recentGames.map(([id, minutes]) => gameCard(gamesById[id], recentInfo(minutes))),
  top: () => topGames.map(game => gameCard(game)),
  all: query => gamesByName
    .filter(game => !query || game[1].toLowerCase().includes(query))
    .map(game => gameCard(game))
};

document.getElementById('n-recent').textContent = `(${recentGames.length})`;
document.getElementById('n-top').textContent = `(${topGames.length})`;
document.getElementById('n-all').textContent = `(${steamGames.length})`;

const gamesList = document.getElementById('games-list');
const gameSearch = document.getElementById('game-search');

function searchQuery() {
  return gameSearch.value.trim().toLowerCase();
}

function showCategory(category) {
  document.querySelectorAll('.subtabs button').forEach(button => {
    button.classList.toggle('active', button.dataset.cat === category);
  });

  gameSearch.hidden = category !== 'all';
  gamesList.innerHTML = categories[category](searchQuery()).join('');

  gamesList.classList.remove('swap');
  void gamesList.offsetWidth;
  gamesList.classList.add('swap');
}

document.querySelectorAll('.subtabs button').forEach(button => {
  button.addEventListener('click', () => showCategory(button.dataset.cat));
});

gameSearch.addEventListener('input', () => {
  gamesList.innerHTML = categories.all(searchQuery()).join('');
});

showCategory('recent');

const totalHours = steamGames.reduce((sum, game) => sum + game[2], 0);
document.getElementById('st-games').textContent = steamGames.length;
document.getElementById('st-hours').textContent = Math.round(totalHours);
