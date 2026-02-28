import { HttpException, HttpStatus } from '@nestjs/common';
import { HttpExceptionFilter } from '../filters/http-exception.filter';

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;
  let mockResponse: any;
  let mockRequest: any;
  let mockHost: any;

  beforeEach(() => {
    filter = new HttpExceptionFilter();
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    mockRequest = { url: '/api/test' };
    mockHost = {
      switchToHttp: () => ({
        getResponse: () => mockResponse,
        getRequest: () => mockRequest,
      }),
    };
  });

  it('should handle HttpException with object response', () => {
    const exception = new HttpException(
      { message: 'Not found', error: 'PRODUCT_NOT_FOUND' },
      HttpStatus.NOT_FOUND,
    );
    filter.catch(exception, mockHost);

    expect(mockResponse.status).toHaveBeenCalledWith(404);
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'PRODUCT_NOT_FOUND',
          message: 'Not found',
          path: '/api/test',
        }),
      }),
    );
  });

  it('should handle HttpException with string response', () => {
    const exception = new HttpException('Bad request', HttpStatus.BAD_REQUEST);
    filter.catch(exception, mockHost);

    expect(mockResponse.status).toHaveBeenCalledWith(400);
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false }),
    );
  });

  it('should handle generic Error with 500', () => {
    const exception = new Error('Unexpected error');
    filter.catch(exception, mockHost);

    expect(mockResponse.status).toHaveBeenCalledWith(500);
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: expect.objectContaining({ message: 'Unexpected error' }),
      }),
    );
  });

  it('should handle unknown exception with 500', () => {
    filter.catch('unknown string error', mockHost);
    expect(mockResponse.status).toHaveBeenCalledWith(500);
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false }),
    );
  });

  it('should include timestamp in response', () => {
    filter.catch(new HttpException('Error', 400), mockHost);
    const jsonCall = mockResponse.json.mock.calls[0][0];
    expect(jsonCall.error.timestamp).toBeDefined();
  });
});
