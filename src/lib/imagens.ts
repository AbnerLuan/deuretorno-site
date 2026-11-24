/** Resolve imagens de src/assets pelo caminho escrito em src/config.ts (ex.: "pessoas/equipe.jpg"). */
import type { ImageMetadata } from 'astro';

const todas = import.meta.glob<{ default: ImageMetadata }>('/src/assets/**/*.{jpg,jpeg,png,webp,avif}', { eager: true });

export function imagem(caminho: string): ImageMetadata | undefined {
  const limpo = caminho.trim().replace(/^\/+/, '').replace(/^src\/assets\//, '');
  if (!limpo) return undefined;
  const achada = todas[`/src/assets/${limpo}`];
  if (!achada) throw new Error(`Imagem não encontrada em src/assets/: "${limpo}" (veja src/config.ts).`);
  return achada.default;
}
