const SLIDE_DURATION = 8000;
const FADE_DURATION = 2500;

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

function startVideo() {
  const video = document.createElement('video');
  video.src = 'video/trains.mp4';
  video.className = 'bg-video';
  video.autoplay = true;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;

  video.addEventListener('playing', () => video.classList.add('on'));
  background.appendChild(video);
  video.play().catch(() => {});
}

startSlideshow();
startVideo();
