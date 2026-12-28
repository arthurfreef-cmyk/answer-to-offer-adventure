import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const production = readFileSync('public/funil.html', 'utf8');

describe('Preço do Plano Completo', () => {
  it('mostra R$ 27,00 em todos os pontos de preço da página', () => {
    expect(production).toContain('<div class="price"><small>R$</small> 27,00</div>');
    expect(production).toContain('Pagamento único de R$ 27,00');
    expect(production).toContain('Veja tudo o que está incluído por R$ 27,00.');
    expect(production).toContain('Quero o Plano Completo por R$ 27');
    expect(production).toContain('Ver o Plano Completo — R$ 27,00');
  });

  it('envia 27.00 aos eventos de pixel e não mantém o preço antigo', () => {
    expect(production.match(/value:27\.00,/g)).toHaveLength(2);
    expect(production).not.toContain('47,00');
    expect(production).not.toContain('value:47.00');
  });
});
