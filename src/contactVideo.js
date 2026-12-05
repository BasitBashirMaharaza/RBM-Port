const preparedVideos = new Map();

export function prepareContactVideo() {
  const source = matchMedia('(min-width:721px)').matches ? '/contact-desktop-loop.mp4' : '/contact-loop.mp4';
  if (preparedVideos.has(source)) return preparedVideos.get(source);
  const video = document.createElement('video');
  video.src = source;
  video.preload = 'auto';
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.disablePictureInPicture = true;
  video.setAttribute('playsinline', '');
  video.setAttribute('aria-hidden', 'true');
  video.load();
  preparedVideos.set(source, video);
  return video;
}
