/** Vídeo só carrega e toca no clique (nunca automático ao abrir a página). */
import { medir } from './medicao';

export function criarVideo(doc: Document, src: string, legenda: string): HTMLVideoElement {
  const video = doc.createElement('video');
  video.controls = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.src = src;
  if (legenda) {
    const track = doc.createElement('track');
    track.kind = 'captions';
    track.srclang = 'pt-BR';
    track.label = 'Português';
    track.src = legenda;
    track.default = true;
    video.append(track);
  }
  return video;
}

export function ativarVideo(botao: HTMLButtonElement): HTMLVideoElement | null {
  const src = botao.dataset.video;
  if (!src) return null;
  const video = criarVideo(botao.ownerDocument, src, botao.dataset.legenda ?? '');
  video.setAttribute('aria-label', botao.getAttribute('aria-label')?.replace(/^Tocar o vídeo: /, '') ?? 'Vídeo');
  botao.replaceWith(video);
  medir('video_play');
  const tocar = video.play?.();
  if (tocar && typeof tocar.catch === 'function') tocar.catch(() => { /* o navegador pode exigir outro clique: os controles ficam visíveis */ });
  video.focus();
  return video;
}

export function iniciarVideos(raiz: ParentNode): void {
  raiz.querySelectorAll<HTMLButtonElement>('button[data-video]').forEach((botao) => {
    botao.addEventListener('click', () => ativarVideo(botao), { once: true });
  });
}
