import { ok, fail } from '../result/result.type';
import { AppError } from '../errors/app.error';

describe('Result type', () => {
  describe('ok()', () => {
    it('should return success result with data', () => {
      const result = ok({ id: '1', name: 'Test' });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual({ id: '1', name: 'Test' });
      }
    });

    it('should work with primitive values', () => {
      const result = ok(42);
      expect(result.success).toBe(true);
      if (result.success) expect(result.data).toBe(42);
    });

    it('should work with undefined', () => {
      const result = ok(undefined);
      expect(result.success).toBe(true);
    });
  });

  describe('fail()', () => {
    it('should return failure result with error', () => {
      const error = new AppError('TEST_ERROR', 'Test error message');
      const result = fail(error);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe(error);
        expect(result.error.code).toBe('TEST_ERROR');
        expect(result.error.message).toBe('Test error message');
      }
    });
  });
});

describe('AppError', () => {
  it('should store code and message', () => {
    const error = new AppError('SOME_CODE', 'Some message');
    expect(error.code).toBe('SOME_CODE');
    expect(error.message).toBe('Some message');
  });
});
