import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const demo = readFileSync('public/demonstracao.html', 'utf8');
const production = readFileSync('public/funil.html', 'utf8');

describe('Isolamento da demonstração', () => {
  it('não oferece links ou formulários de compra', () => {
    expect(demo).not.toMatch(/<a\b|<form\b|checkout\.wiven/i);
    expect(demo).toContain('form-action &#39;none&#39;'.replaceAll('&#39;', "'"));
  });
  it('mantém checkout de produção com os textos autorizados pelo proprietário', () => {
    expect(production).toContain('https://checkout.wiven.com.br/checkout/');
    expect(production).toContain('4.000 pessoas já trataram seu ronco');
    expect(production).toContain('Método validado em 2023');
  });
});
