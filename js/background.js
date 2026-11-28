const SLIDE_DURATION = 8000;
const FADE_DURATION = 2500;
const LOCAL_VIDEO = 'video/trains.mp4';
const YOUTUBE_VIDEO = 'VzgchU0HSLk';

const background = document.getElementById('bg');

function startSlideshow() {
  const slides = backgroundPhotos.map(src => {
    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    background.appendChild(img);
    return img;
  });

  let current = 0;
  slides[current].classList.add('show');

  setInterval(() => {
    const previous = slides[current];
    current = (current + 1) % slides.length;

    slides[current].classList.remove('show');
    void slides[current].offsetWidth;
    slides[current].classList.add('show');

    setTimeout(() => previous.classList.remove('show'), FADE_DURATION);
  }, SLIDE_DURATION);
}

function startLocalVideo(onMissing) {
  const video = document.createElement('video');
  video.className = 'bg-video';
  video.autoplay = true;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;

  video.addEventListener('playing', () => video.classList.add('on'));
  video.addEventListener('error', () => {
    video.remove();
    onMissing();
  });

  video.src = LOCAL_VIDEO;
  background.appendChild(video);
  video.play().catch(() => {});
}

function startYouTubeVideo() {
  if (location.protocol === 'file:') return;

  const placeholder = document.createElement('div');
  placeholder.id = 'yt-bg';
  background.appendChild(placeholder);

  window.onYouTubeIframeAPIReady = () => {
    new YT.Player('yt-bg', {
      host: 'https://www.youtube-nocookie.com',
      videoId: YOUTUBE_VIDEO,
      playerVars: {
        autoplay: 1,
        mute: 1,
        controls: 0,
        loop: 1,
        playlist: YOUTUBE_VIDEO,
        playsinline: 1,
        rel: 0,
        disablekb: 1,
        iv_load_policy: 3,
        fs: 0,
        start: 5
      },
      events: {
        onReady: event => {
          event.target.mute();
          event.target.playVideo();
        },
        onStateChange: event => {
          if (event.data === YT.PlayerState.PLAYING) {
            event.target.getIframe().classList.add('on');
          }
        }
      }
    });
  };

  const script = document.createElement('script');
  script.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(script);
}

startSlideshow();
startLocalVideo(startYouTubeVideo);
