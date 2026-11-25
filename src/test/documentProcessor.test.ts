import { describe, it, expect } from 'vitest';
import {
  processAndIngestDocument,
} from '../services/documentProcessor';

describe('DocumentProcessor and Ingestion Authenticity', () => {
  it('correctly categorizes documents based on genuine content linguistics (not array index!)', () => {
    // Inversion text
    const inversionText = 'Severe atmospheric boundary layer thermal inversion traps PM2.5 within 100 meters above ground.';
    const res1 = processAndIngestDocument('Inversion Study', inversionText, 128);
    expect(res1.detectedCategory).toBe('inversion_safety');

    // IAQ filter text
    const iaqText = 'Building a Corsi-Rosenthal DIY box purifier using four MERV-13 filters and a fan achieves 280 CADR.';
    const res2 = processAndIngestDocument('DIY Purifier Guide', iaqText, 128);
    expect(res2.detectedCategory).toBe('iaq_mitigation');

    // Transit text
    const transitText = 'Staggered school hours and switching to electric metro reduced tailpipe exhaust and commute emissions.';
    const res3 = processAndIngestDocument('Transit Paper', transitText, 128);
    expect(res3.detectedCategory).toBe('sustainable_transit');
  });

  it('chunks documents on sentence and paragraph boundaries and computes vector embeddings', () => {
    const rawParagraphs = `First paragraph discusses WHO 2021 air quality targets and 24-hour limits.\n\nSecond paragraph explains the Corsi-Rosenthal box assembly with 4 filters and duct tape sealing.\n\nThird paragraph covers morning commute shift to avoid cold-engine particulate spikes.`;
    const result = processAndIngestDocument('Winter Air Policy', rawParagraphs, 128);

    expect(result.chunks.length).toBeGreaterThanOrEqual(3);
    for (const chunk of result.chunks) {
      expect(chunk.vector).toBeInstanceOf(Float32Array);
      expect(chunk.vector?.length).toBe(128);
      expect(chunk.sourceTitle).toBe('Winter Air Policy');
    }
  });

  it('extracts quantitative air quality metrics from raw text content', () => {
    const reportWithMetrics = 'Sensor reading from station: AQI = 380, PM2.5: 295 ug/m3. Inversion ceiling at 90m.';
    const result = processAndIngestDocument('Station Sensor Feed', reportWithMetrics, 128);

    expect(result.extractedMetrics.detectedAqi).toBe(380);
    expect(result.extractedMetrics.detectedPm25).toBe(295);
    expect(result.extractedMetrics.detectedKeywords).toContain('inversion');
  });
});
