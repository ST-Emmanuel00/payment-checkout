import { of } from 'rxjs';
import { TransformInterceptor } from '../interceptors/transform.interceptor';

describe('TransformInterceptor', () => {
  let interceptor: TransformInterceptor<unknown>;

  beforeEach(() => {
    interceptor = new TransformInterceptor();
  });

  it('should wrap response with success envelope', (done) => {
    const mockCallHandler = { handle: () => of({ id: '1', name: 'Test' }) };

    interceptor.intercept({} as any, mockCallHandler).subscribe((result) => {
      expect(result.success).toBe(true);
      expect(result.data).toEqual({ id: '1', name: 'Test' });
      done();
    });
  });

  it('should include ISO timestamp in meta', (done) => {
    const mockCallHandler = { handle: () => of(null) };

    interceptor.intercept({} as any, mockCallHandler).subscribe((result) => {
      expect(result.meta.timestamp).toBeDefined();
      expect(new Date(result.meta.timestamp).toISOString()).toBe(result.meta.timestamp);
      done();
    });
  });

  it('should work with array data', (done) => {
    const mockCallHandler = { handle: () => of([1, 2, 3]) };

    interceptor.intercept({} as any, mockCallHandler).subscribe((result) => {
      expect(result.success).toBe(true);
      expect(result.data).toEqual([1, 2, 3]);
      done();
    });
  });

  it('should work with primitive data', (done) => {
    const mockCallHandler = { handle: () => of('ok') };

    interceptor.intercept({} as any, mockCallHandler).subscribe((result) => {
      expect(result.success).toBe(true);
      expect(result.data).toBe('ok');
      done();
    });
  });
});
