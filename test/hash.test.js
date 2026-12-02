const assert = require('node:assert');
const { describe, it } = require('node:test');
const path = require('path');

// Import the hash function from the main file
const hashFactoryPath = path.join(__dirname, '..', 'index.js');
const hashFactory = require(hashFactoryPath);

describe('Hash Factory Tests', function() {
  describe('Default configuration', function() {
    it('should generate a numeric hash with default settings', function() {
      const hash = hashFactory();
      const result = hash('test string');
      
      assert.strictEqual(typeof result, 'string');
      assert.match(result, /^\d+$/); // Should be only digits
    });
    
    it('should generate consistent hashes for the same input', function() {
      const hash = hashFactory();
      const result1 = hash('hello world');
      const result2 = hash('hello world');
      
      assert.strictEqual(result1, result2);
    });
    
    it('should generate different hashes for different inputs', function() {
      const hash = hashFactory();
      const result1 = hash('hello world');
      const result2 = hash('hello universe');
      
      assert.notStrictEqual(result1, result2);
    });
  });
  
  describe('Alphanumeric configuration', function() {
    it('should generate an alphanumeric hash when alpha=true', function() {
      const hash = hashFactory({ alpha: true });
      const result = hash('test string');
      
      assert.strictEqual(typeof result, 'string');
      assert.match(result, /^[a-z0-9]+$/i); // Should be alphanumeric
    });
  });
  
  describe('Word extraction', function() {
    it('should include words from the input when words=true', function() {
      const hash = hashFactory({ words: true, wcount: 2, wlen: 3 });
      const result = hash('Hello World');
      
      assert.ok(result.includes('hel'));
      assert.ok(result.includes('wor'));
    });
    
    it('should honor word count limit', function() {
      const hash = hashFactory({ words: true, wcount: 1, wlen: -1 });
      const result = hash('Hello World Test');
      const wordParts = result.split('_');
      
      // Should have the word "hello" plus the hash
      assert.strictEqual(wordParts.length, 2);
      assert.strictEqual(wordParts[0], 'hello');
    });
    
    it('should honor word length limit', function() {
      const hash = hashFactory({ words: true, wcount: -1, wlen: 2 });
      const result = hash('Hello World');
      const wordParts = result.split('_');
      
      assert.strictEqual(wordParts[0], 'he');
      assert.strictEqual(wordParts[1], 'wo');
    });
  });
  
  describe('Delimiter configuration', function() {
    it('should use the specified delimiter', function() {
      const hash = hashFactory({ words: true, delimiter: '-' });
      const result = hash('Hello World');
      
      assert.ok(result.includes('-'));
      assert.ok(!result.includes('_'));
    });
  });
  
  describe('Maximum length configuration', function() {
    it('should honor maximum length limit', function() {
      const hash = hashFactory({ words: true, maxlen: 15 });
      const result = hash('A very long string that should be truncated');
      
      assert.ok(result.length <= 15);
    });
  });
  
  describe('Padding configuration', function() {
    it('should pad the result when padding is specified', function() {
      const hash = hashFactory({ words: true, maxlen: 20, padding: 'x' });
      const result = hash('Short');
      
      assert.strictEqual(result.length, 20);
      assert.ok(result.includes('x'));
    });
    
    it('should use delimiter when padding=true', function() {
      const hash = hashFactory({ words: true, maxlen: 20, padding: true });
      const result = hash('Short');
      
      assert.strictEqual(result.length, 20);
      assert.strictEqual(result.endsWith('_'.repeat(20 - result.replace(/_+$/, '').length - 1)), true);
    });
  });
  
  describe('Special cases', function() {
    it('should handle empty strings', function() {
      const hash = hashFactory();
      const result = hash('');
      
      assert.strictEqual(typeof result, 'string');
    });
    
    it('should handle unicode characters', function() {
      const hash = hashFactory({ words: true });
      const result = hash('Héllò Wórld');
      
      assert.ok(result.includes('hello'));
      assert.ok(result.includes('world'));
    });
  });
  
  describe('Timestamp functionality', function() {
    it('should add timestamp prefix when now=true', function() {
      const hash = hashFactory({ now: true });
      const result = hash('test string');
      
      const parts = result.split('_');
      assert.strictEqual(parts.length, 2);
      
      // First part should be a timestamp (numeric)
      assert.match(parts[0], /^\d+$/);
      
      // Second part should be the hash
      assert.match(parts[1], /^\d+$/);
    });
    
    it('should convert timestamp to base36 when now=true and alpha=true', function() {
      const hash = hashFactory({ now: true, alpha: true });
      const result = hash('test string');
      
      const parts = result.split('_');
      assert.strictEqual(parts.length, 2);
      
      // First part should be a timestamp in base36 (alphanumeric)
      assert.match(parts[0], /^[a-z0-9]+$/i);
      
      // Second part should be the hash in base36
      assert.match(parts[1], /^[a-z0-9]+$/i);
    });
    
    it('should maintain chronological sorting when now=true', function() {
      const hash = hashFactory({ now: true });
      
      // Introduce a small delay between hashes
      const result1 = hash('first');
      
      // Force a delay of at least 1ms
      const startTime = Date.now();
      while (Date.now() - startTime < 2) {
        // Wait for at least 2ms
      }
      
      const result2 = hash('second');
      
      const timestamp1 = parseInt(result1.split('_')[0]);
      const timestamp2 = parseInt(result2.split('_')[0]);
      
      assert.ok(timestamp2 > timestamp1);
    });
    
    it('should work with words option', function() {
      const hash = hashFactory({ now: true, words: true, wcount: 1, wlen: -1 });
      const result = hash('Hello World');
      
      const parts = result.split('_');
      assert.strictEqual(parts.length, 3);
      
      // First part should be a timestamp
      assert.match(parts[0], /^\d+$/);
      
      // Middle parts should be words
      assert.strictEqual(parts[1], 'hello');
      
      // Last part should be hash
      assert.match(parts[2], /^\d+$/);
    });
    
    it('should respect maxlen when now=true', function() {
      const hash = hashFactory({ now: true, maxlen: 25 });
      const result = hash('test string');
      
      assert.ok(result.length <= 25);
    });
  });
}); 