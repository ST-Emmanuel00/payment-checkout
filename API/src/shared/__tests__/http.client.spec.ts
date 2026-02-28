import axios from 'axios';
import { HttpClient } from '../libs/http.client';

jest.mock('axios');
const mockedAxios = jest.mocked(axios, { shallow: true });

describe('HttpClient', () => {
  let client: HttpClient;

  beforeEach(() => {
    client = new HttpClient();
    jest.clearAllMocks();
  });

  describe('get()', () => {
    it('should return ok with data on success', async () => {
      mockedAxios.get = jest.fn().mockResolvedValue({ data: { id: '1' } });

      const result = await client.get('http://api.test/resource');

      expect(result.success).toBe(true);
      if (result.success) expect(result.data).toEqual({ id: '1' });
    });

    it('should return fail on axios error with response messages', async () => {
      const axiosError = Object.assign(new Error('Request failed'), {
        isAxiosError: true,
        response: { data: { error: { messages: ['Card declined'] } } },
      });
      mockedAxios.get = jest.fn().mockRejectedValue(axiosError);
      mockedAxios.isAxiosError = jest.fn().mockReturnValue(true);

      const result = await client.get('http://api.test/resource');

      expect(result.success).toBe(false);
      if (!result.success) expect(result.error.code).toBe('HTTP_ERROR');
    });

    it('should return fail on generic Error', async () => {
      mockedAxios.get = jest.fn().mockRejectedValue(new Error('Network Error'));
      mockedAxios.isAxiosError = jest.fn().mockReturnValue(false);

      const result = await client.get('http://api.test/resource');

      expect(result.success).toBe(false);
      if (!result.success) expect(result.error.message).toBe('Network Error');
    });

    it('should return fail on unknown error', async () => {
      mockedAxios.get = jest.fn().mockRejectedValue('unknown');
      mockedAxios.isAxiosError = jest.fn().mockReturnValue(false);

      const result = await client.get('http://api.test/resource');

      expect(result.success).toBe(false);
      if (!result.success) expect(result.error.message).toBe('Error desconocido en petición HTTP');
    });
  });

  describe('post()', () => {
    it('should return ok with data on success', async () => {
      mockedAxios.post = jest.fn().mockResolvedValue({ data: { created: true } });

      const result = await client.post('http://api.test/resource', { name: 'test' });

      expect(result.success).toBe(true);
      if (result.success) expect(result.data).toEqual({ created: true });
    });

    it('should pass body and config to axios', async () => {
      mockedAxios.post = jest.fn().mockResolvedValue({ data: {} });
      const config = { headers: { Authorization: 'Bearer token' } };

      await client.post('http://api.test/resource', { key: 'value' }, config);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'http://api.test/resource',
        { key: 'value' },
        config,
      );
    });

    it('should return fail on axios error', async () => {
      mockedAxios.post = jest.fn().mockRejectedValue(new Error('Post error'));
      mockedAxios.isAxiosError = jest.fn().mockReturnValue(false);

      const result = await client.post('http://api.test/resource', {});

      expect(result.success).toBe(false);
      if (!result.success) expect(result.error.code).toBe('HTTP_ERROR');
    });
  });
});
