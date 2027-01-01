import { videoStart } from './course.js';

// Lecteur intégré construit uniquement à partir de l'identifiant présent dans l'URL fournie.
export function embedUrl(video) {
  const url = new URL(video.url);
  const id =
    url.hostname === 'youtu.be'
      ? url.pathname.slice(1)
      : url.pathname.startsWith('/embed/')
        ? url.pathname.split('/')[2]
        : url.searchParams.get('v');
  const list = url.searchParams.get('list');
  if (!id && !list) return null;

  const embed = new URL(`https://www.youtube-nocookie.com/embed/${id || 'videoseries'}`);
  if (!id) embed.searchParams.set('list', list);
  const start = videoStart(video);
  if (start) embed.searchParams.set('start', start);
  return embed.href;
}

// Lien sortant : l'URL fournie, avec le timecode s'il existe.
export function watchUrl(video) {
  const start = videoStart(video);
  if (!start) return video.url;
  const url = new URL(video.url);
  url.searchParams.set(url.pathname.startsWith('/embed/') ? 'start' : 't', start);
  return url.href;
}

export function splitVideos(videos = []) {
  const usable = videos.filter((video) => video?.url);
  return {
    lesson: usable
      .filter((video) => video.role !== 'backing')
      .sort((a, b) => (b.role === 'principale') - (a.role === 'principale')),
    backing: usable.filter((video) => video.role === 'backing'),
  };
}
