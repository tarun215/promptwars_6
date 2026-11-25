/**
 * Vector Store and Similarity Engine for SmogShield AI.
 * Implements high-performance Float32Array vector operations, dot product,
 * Euclidean norm, and cosine similarity for grounding GenAI responses in authoritative air quality science.
 */

import { DocumentChunk, SearchResult } from '../types';

/**
 * Calculates the dot product of two Float32Array vectors.
 */
export function dotProduct(a: Float32Array, b: Float32Array): number {
  if (a.length !== b.length) {
    throw new Error(`Vector dimension mismatch: ${a.length} vs ${b.length}`);
  }
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

/**
 * Calculates the Euclidean norm (magnitude) of a Float32Array vector.
 */
export function euclideanNorm(vector: Float32Array): number {
  let sumSq = 0;
  for (let i = 0; i < vector.length; i++) {
    sumSq += vector[i] * vector[i];
  }
  return Math.sqrt(sumSq);
}

/**
 * Computes cosine similarity between two Float32Array vectors.
 * Returns a value between -1.0 and 1.0 (or 0.0 if either norm is zero).
 */
export function cosineSimilarity(a: Float32Array, b: Float32Array): number {
  const normA = euclideanNorm(a);
  const normB = euclideanNorm(b);

  if (normA === 0 || normB === 0) {
    return 0;
  }

  return dotProduct(a, b) / (normA * normB);
}

/**
 * Deterministic semantic character-n-gram and token frequency embedding generator.
 * Produces high-dimensional normalized Float32Array vector representations.
 * Ensures zero-external-dependency vector embedding calculation when running offline
 * while matching embedding dimension standards (e.g. 128 dimensions).
 */
export function generateDeterministicEmbedding(text: string, dimensions: number = 128): Float32Array {
  const vector = new Float32Array(dimensions);
  if (!text || text.trim().length === 0) {
    return vector;
  }

  const clean = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
  const words = clean.split(/\s+/).filter(Boolean);

  // Bag of words and character n-grams hashing
  for (let w = 0; w < words.length; w++) {
    const word = words[w];
    const weight = 1.0 + Math.log(1 + 1 / (w + 1));

    // Word hash
    let hash = 5381;
    for (let c = 0; c < word.length; c++) {
      hash = ((hash << 5) + hash) + word.charCodeAt(c);
      hash = hash & hash;
    }
    const idx = Math.abs(hash) % dimensions;
    vector[idx] += 1.5 * weight;

    // Trigram hashing for subword semantics
    for (let i = 0; i <= word.length - 3; i++) {
      const trigram = word.substring(i, i + 3);
      let triHash = 0;
      for (let j = 0; j < trigram.length; j++) {
        triHash = ((triHash << 5) - triHash) + trigram.charCodeAt(j);
        triHash |= 0;
      }
      const triIdx = Math.abs(triHash) % dimensions;
      vector[triIdx] += 0.5 * weight;
    }
  }

  // L2 Normalize
  const norm = euclideanNorm(vector);
  if (norm > 0) {
    for (let i = 0; i < dimensions; i++) {
      vector[i] /= norm;
    }
  }

  return vector;
}

/**
 * Client-Side In-Memory Vector Store for RAG (Retrieval-Augmented Generation).
 */
export class VectorStore {
  private documents: DocumentChunk[] = [];
  private readonly dimensions: number;

  constructor(dimensions: number = 128) {
    this.dimensions = dimensions;
  }

  /**
   * Adds a single document chunk, generating its vector if missing.
   */
  public addDocument(chunk: DocumentChunk): void {
    const vector = chunk.vector ?? generateDeterministicEmbedding(chunk.content, this.dimensions);
    this.documents.push({
      ...chunk,
      vector,
    });
  }

  /**
   * Adds multiple document chunks in batch.
   */
  public addDocuments(chunks: DocumentChunk[]): void {
    for (const chunk of chunks) {
      this.addDocument(chunk);
    }
  }

  /**
   * Searches for top-K most semantically similar documents to a query vector.
   */
  public search(queryVector: Float32Array, topK: number = 3, minSimilarity: number = 0.05): SearchResult[] {
    const results: SearchResult[] = [];

    for (const doc of this.documents) {
      if (!doc.vector) continue;
      const sim = cosineSimilarity(queryVector, doc.vector);
      if (sim >= minSimilarity) {
        results.push({
          chunk: doc,
          similarity: sim,
        });
      }
    }

    results.sort((a, b) => b.similarity - a.similarity);
    return results.slice(0, topK);
  }

  /**
   * Convenience search method taking raw query text.
   */
  public searchText(query: string, topK: number = 3, minSimilarity: number = 0.05): SearchResult[] {
    const queryVector = generateDeterministicEmbedding(query, this.dimensions);
    return this.search(queryVector, topK, minSimilarity);
  }

  /**
   * Returns total indexed document chunks.
   */
  public count(): number {
    return this.documents.length;
  }

  /**
   * Clears the index.
   */
  public clear(): void {
    this.documents = [];
  }
}
