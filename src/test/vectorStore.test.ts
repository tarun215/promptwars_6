import { describe, it, expect } from 'vitest';
import {
  dotProduct,
  euclideanNorm,
  cosineSimilarity,
  generateDeterministicEmbedding,
  VectorStore,
} from '../services/vectorStore';
import { DocumentChunk } from '../types';

describe('VectorStore and Vector Mathematics', () => {
  it('calculates accurate dot product of Float32Array vectors', () => {
    const a = new Float32Array([1.0, 2.0, 3.0]);
    const b = new Float32Array([4.0, 5.0, 6.0]);
    // 1*4 + 2*5 + 3*6 = 4 + 10 + 18 = 32
    expect(dotProduct(a, b)).toBeCloseTo(32.0);
  });

  it('throws error when vector dimensions mismatch in dot product', () => {
    const a = new Float32Array([1.0, 2.0]);
    const b = new Float32Array([1.0, 2.0, 3.0]);
    expect(() => dotProduct(a, b)).toThrow(/Vector dimension mismatch/);
  });

  it('calculates Euclidean norm correctly', () => {
    const v = new Float32Array([3.0, 4.0]);
    expect(euclideanNorm(v)).toBeCloseTo(5.0);
  });

  it('computes cosine similarity correctly', () => {
    const a = new Float32Array([1.0, 0.0, 0.0]);
    const b = new Float32Array([1.0, 0.0, 0.0]);
    const c = new Float32Array([0.0, 1.0, 0.0]);

    // Identical vectors -> 1.0
    expect(cosineSimilarity(a, b)).toBeCloseTo(1.0);
    // Orthogonal vectors -> 0.0
    expect(cosineSimilarity(a, c)).toBeCloseTo(0.0);
  });

  it('generates normalized Float32Array deterministic embeddings', () => {
    const text = 'Winter smog thermal inversion in Delhi';
    const emb = generateDeterministicEmbedding(text, 128);

    expect(emb).toBeInstanceOf(Float32Array);
    expect(emb.length).toBe(128);
    // Should be normalized to unit length
    expect(euclideanNorm(emb)).toBeCloseTo(1.0, 3);
  });

  it('indexes documents and performs top-K semantic search in VectorStore', () => {
    const store = new VectorStore(128);

    const doc1: DocumentChunk = {
      id: 'doc-1',
      sourceTitle: 'Corsi Rosenthal Purifier',
      sourceCategory: 'iaq_mitigation',
      content: 'Corsi-Rosenthal box uses four MERV-13 filters and a box fan to clean particulate smog.',
    };

    const doc2: DocumentChunk = {
      id: 'doc-2',
      sourceTitle: 'Thermal Inversion Meteorology',
      sourceCategory: 'inversion_safety',
      content: 'Winter thermal inversion traps particulate pollution in the atmospheric boundary layer.',
    };

    store.addDocument(doc1);
    store.addDocument(doc2);

    expect(store.count()).toBe(2);

    // Query for filter CADR should rank doc1 higher
    const results = store.searchText('filter purifier fan CADR', 2);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].chunk.id).toBe('doc-1');
    store.clear();
    expect(store.count()).toBe(0);
  });
});
