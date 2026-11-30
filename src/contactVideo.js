const CONTACT_VIDEO = '/contact-loop.mp4';
let preparedVideo;

export function prepareContactVideo() {
  if (preparedVideo) return preparedVideo;
  const video = document.createElement('video');
  video.src = CONTACT_VIDEO;
  video.preload = 'auto';
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.disablePictureInPicture = true;
  video.setAttribute('playsinline', '');
  video.setAttribute('aria-hidden', 'true');
  video.load();
  preparedVideo = video;
  return video;
}
