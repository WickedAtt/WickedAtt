const DEFAULT_VOLUME = 25;

const ICONS = {
  prev: '<svg viewBox="0 0 24 24"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
  soundOn: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',
  soundOff: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9zm18.6 1.4-1.4-1.4L18 11.2 15.8 9l-1.4 1.4 2.2 2.2-2.2 2.2 1.4 1.4 2.2-2.2 2.2 2.2 1.4-1.4-2.2-2.2z"/></svg>'
};

const audio = new Audio();
let currentSong = -1;

function formatTime(seconds) {
  if (!isFinite(seconds)) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const rest = String(Math.floor(seconds % 60)).padStart(2, '0');
  return `${minutes}:${rest}`;
}

function playerTemplate(song) {
  return `
    <img src="${song.cover}" alt="">
    <div class="pl-main">
      <div class="pl-title">${song.title}<small>${song.artist}</small></div>
      <div class="pl-bar">
        <span class="pl-time cur">0:00</span>
        <div class="pl-track"><div class="pl-line"><div class="pl-fill"></div></div></div>
        <span class="pl-time dur">0:30</span>
        <div class="pl-controls">
          <button class="prev">${ICONS.prev}</button>
          <button class="play">${ICONS.play}</button>
          <button class="next">${ICONS.next}</button>
        </div>
      </div>
    </div>`;
}

function nextIndex(index, step) {
  return (index + step + songs.length) % songs.length;
}

function seek(event, index) {
  if (currentSong !== index || !audio.duration) return;
  const track = event.currentTarget.getBoundingClientRect();
  audio.currentTime = (event.clientX - track.left) / track.width * audio.duration;
}

const playersBox = document.getElementById('players');

songs.forEach((song, index) => {
  const row = document.createElement('div');
  row.className = 'player';
  row.innerHTML = playerTemplate(song);

  row.querySelector('.prev').addEventListener('click', () => playSong(nextIndex(index, -1)));
  row.querySelector('.next').addEventListener('click', () => playSong(nextIndex(index, 1)));
  row.querySelector('.play').addEventListener('click', () => playSong(index));
  row.querySelector('.pl-track').addEventListener('click', event => seek(event, index));

  song.row = row;
  playersBox.appendChild(row);
});

function deezerPreview(trackId) {
  return new Promise((resolve, reject) => {
    const callbackName = 'deezer' + trackId + Date.now();
    const script = document.createElement('script');

    window[callbackName] = data => {
      resolve(data.preview);
      delete window[callbackName];
      script.remove();
    };

    script.onerror = reject;
    script.src = `https://api.deezer.com/track/${trackId}?output=jsonp&callback=${callbackName}`;
    document.head.appendChild(script);
  });
}

function fileExists(path) {
  return new Promise(resolve => {
    const test = new Audio();
    test.preload = 'metadata';
    test.onloadedmetadata = () => resolve(true);
    test.onerror = () => resolve(false);
    test.src = path;
  });
}

function setPlaying(index, isPlaying) {
  const row = songs[index].row;
  row.querySelector('.play').innerHTML = isPlaying ? ICONS.pause : ICONS.play;
  row.classList.toggle('playing', isPlaying);
}

function resetProgress(index) {
  const row = songs[index].row;
  row.querySelector('.pl-fill').style.width = '0';
  row.querySelector('.cur').textContent = '0:00';
}

async function playSong(index) {
  if (index === currentSong) {
    if (audio.paused) {
      audio.play();
    } else {
      audio.pause();
    }
    return;
  }

  if (currentSong >= 0) {
    audio.pause();
    setPlaying(currentSong, false);
    resetProgress(currentSong);
  }

  currentSong = index;
  const song = songs[index];

  if (song.hasFile === undefined) {
    song.hasFile = await fileExists(song.file);
  }

  try {
    audio.src = song.hasFile ? song.file : await deezerPreview(song.deezer);
    await audio.play();
  } catch (error) {
    console.warn('Не вдалося відтворити', song.title, error);
  }
}

audio.addEventListener('play', () => {
  if (currentSong >= 0) setPlaying(currentSong, true);
});

audio.addEventListener('pause', () => {
  if (currentSong >= 0) setPlaying(currentSong, false);
});

audio.addEventListener('loadedmetadata', () => {
  songs[currentSong].row.querySelector('.dur').textContent = formatTime(audio.duration);
});

audio.addEventListener('timeupdate', () => {
  if (currentSong < 0 || !audio.duration) return;
  const row = songs[currentSong].row;
  const percent = audio.currentTime / audio.duration * 100;
  row.querySelector('.pl-fill').style.width = percent + '%';
  row.querySelector('.cur').textContent = formatTime(audio.currentTime);
});

audio.addEventListener('ended', () => playSong(nextIndex(currentSong, 1)));

const volumeSlider = document.getElementById('volume');
const volumeLabel = document.getElementById('vol-val');
const volumeIcon = document.getElementById('vol-icon');
let volumeBeforeMute = DEFAULT_VOLUME;

function setVolume(value) {
  value = Math.max(0, Math.min(100, Math.round(value)));

  audio.volume = value / 100;
  volumeSlider.value = value;
  volumeSlider.style.setProperty('--fill', value + '%');
  volumeLabel.textContent = value + '%';
  volumeIcon.innerHTML = value === 0 ? ICONS.soundOff : ICONS.soundOn;

  saveSetting('volume', value);
}

function toggleMute() {
  const volume = Number(volumeSlider.value);
  if (volume > 0) {
    volumeBeforeMute = volume;
    setVolume(0);
  } else {
    setVolume(volumeBeforeMute || DEFAULT_VOLUME);
  }
}

volumeSlider.addEventListener('input', () => setVolume(Number(volumeSlider.value)));
volumeIcon.addEventListener('click', toggleMute);

const savedVolume = loadSetting('volume');
setVolume(savedVolume !== null ? Number(savedVolume) : DEFAULT_VOLUME);
