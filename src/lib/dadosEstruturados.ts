/** Dados estruturados (schema.org) da página de nicho. */
import type { ConfigNicho, ConfigSite } from './tipos';

export function organizacao(site: ConfigSite): Record<string, unknown> {
  const org: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${site.dominio}/#organizacao`,
    name: site.nome,
    url: site.dominio,
    logo: `${site.dominio}/icon-512.png`,
    slogan: 'Atendimento que dá retorno.',
  };
  if (site.empresa.razaoSocial.trim()) org.legalName = site.empresa.razaoSocial.trim();
  if (site.empresa.cnpj.trim()) org.taxID = site.empresa.cnpj.trim();
  if (site.empresa.instagram.trim()) org.sameAs = [`https://www.instagram.com/${site.empresa.instagram.trim()}/`];
  if (site.empresa.cidade.trim()) {
    const [cidade, uf] = site.empresa.cidade.split(',').map((s) => s.trim());
    const rua = site.empresa.endereco.split(',').slice(0, 3).join(',').trim(); // "Av. ..., número, complemento"
    org.address = {
      '@type': 'PostalAddress',
      ...(rua ? { streetAddress: rua } : {}),
      addressLocality: cidade,
      addressRegion: uf,
      ...(site.empresa.cep.trim() ? { postalCode: site.empresa.cep.trim() } : {}),
      addressCountry: 'BR',
    };
  }
  if (site.empresa.emailContato.trim()) org.email = site.empresa.emailContato.trim();
  return org;
}

export function servico(site: ConfigSite, nicho: ConfigNicho, nome: string, publico: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: nome,
    serviceType: 'Atendimento com IA no WhatsApp',
    provider: { '@id': `${site.dominio}/#organizacao` },
    areaServed: { '@type': 'Country', name: 'Brasil' },
    audience: { '@type': 'BusinessAudience', name: publico },
    url: `${site.dominio}/${nicho.slug}/`,
    offers: {
      '@type': 'Offer',
      price: nicho.preco.mensal.toFixed(2),
      priceCurrency: 'BRL',
      description: '30 dias grátis para testar; depois, cobrança mensal.',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: nicho.preco.mensal.toFixed(2),
        priceCurrency: 'BRL',
        unitCode: 'MON',
      },
    },
  };
}

export function perguntasFrequentes(itens: { p: string; r: string }[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: itens.map((i) => ({
      '@type': 'Question',
      name: i.p,
      acceptedAnswer: { '@type': 'Answer', text: i.r },
    })),
  };
}
