import { describe, expect, it } from 'vitest';
import {
  cardDate,
  cardTitle,
  defaultCard,
  renderSocialCard,
  socialCardAlt,
  socialCardPath,
} from '../src/lib/social-card';

const CARD_WIDTH = 1200;
const CARD_HEIGHT = 630;
const PNG_SIGNATURE = '89504e470d0a1a0a';
const PNG_SIGNATURE_LENGTH = 8;
const PNG_WIDTH_OFFSET = 16;
const PNG_HEIGHT_OFFSET = 20;

describe('social cards', () => {
  it('formats Italian dates and ranges', () => {
    expect(cardDate(new Date('2026-05-22'))).toBe('22 maggio 2026');
    expect(cardDate(new Date('2026-05-22'), new Date('2026-05-23'))).toBe(
      '22 maggio 2026 – 23 maggio 2026',
    );
  });

  it('keeps short titles and truncates exceptionally long titles', () => {
    expect(cardTitle('Comunità & tecnologia')).toBe('Comunità & tecnologia');
    const result = cardTitle('Tecnologia '.repeat(40));
    expect(result.endsWith('…')).toBe(true);
    expect(result.length).toBeLessThan(201);
  });

  it('describes cancelled events for screen readers', () => {
    expect(
      socialCardAlt({
        title: 'Tecnologia e comunità',
        date: '22 maggio 2026',
        cancelled: true,
      }),
    ).toBe('Tecnologia e comunità — 22 maggio 2026 — Evento annullato');
  });

  it('uses deterministic content-specific image paths', () => {
    const card = {
      title: 'Comunità',
      date: '22 maggio 2026',
      cancelled: false,
    };
    expect(socialCardPath('evento', card)).toBe(
      socialCardPath('evento', { ...card }),
    );
    expect(socialCardPath('evento', card)).not.toBe(
      socialCardPath('evento', { ...card, cancelled: true }),
    );
  });

  it('renders 1200x630 PNG social cards using the bundled WOFF2 font', async () => {
    const cards = [
      defaultCard,
      {
        title: 'Comunità & tecnologia: novità',
        date: '22 maggio 2026',
        cancelled: true,
      },
    ];
    for (const card of cards) {
      const png = Buffer.from(await renderSocialCard(card));
      expect(png.subarray(0, PNG_SIGNATURE_LENGTH).toString('hex')).toBe(
        PNG_SIGNATURE,
      );
      expect(png.readUInt32BE(PNG_WIDTH_OFFSET)).toBe(CARD_WIDTH);
      expect(png.readUInt32BE(PNG_HEIGHT_OFFSET)).toBe(CARD_HEIGHT);
    }
  });
});
