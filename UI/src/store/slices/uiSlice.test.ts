import { describe, it, expect } from 'vitest';
import reducer, { setLoading, setError, clearError } from './uiSlice';

describe('uiSlice', () => {
  const initialState = { loading: false, error: null };

  it('returns initial state for unknown action', () => {
    expect(reducer(undefined, { type: '__unknown__' })).toEqual(initialState);
  });

  describe('setLoading', () => {
    it('sets loading to true', () => {
      expect(reducer(initialState, setLoading(true)).loading).toBe(true);
    });

    it('sets loading to false', () => {
      expect(reducer({ loading: true, error: null }, setLoading(false)).loading).toBe(false);
    });
  });

  describe('setError', () => {
    it('sets an error message', () => {
      const state = reducer(initialState, setError('Something went wrong'));
      expect(state.error).toBe('Something went wrong');
    });

    it('clears the error when set to null', () => {
      const state = reducer({ loading: false, error: 'old error' }, setError(null));
      expect(state.error).toBeNull();
    });
  });

  describe('clearError', () => {
    it('resets error to null', () => {
      const state = reducer({ loading: false, error: 'previous error' }, clearError());
      expect(state.error).toBeNull();
    });

    it('does not change loading when clearing error', () => {
      const state = reducer({ loading: true, error: 'err' }, clearError());
      expect(state.loading).toBe(true);
    });
  });
});
