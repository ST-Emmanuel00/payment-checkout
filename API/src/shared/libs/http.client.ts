import axios, { AxiosRequestConfig } from 'axios';
import { Injectable } from '@nestjs/common';
import { Result, ok, fail } from '../result/result.type';
import { AppError } from '../errors/app.error';

@Injectable()
export class HttpClient {
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<Result<T>> {
    try {
      const { data } = await axios.get<T>(url, config);
      return ok(data);
    } catch (error: unknown) {
      return fail(new AppError('HTTP_ERROR', this.extractMessage(error)));
    }
  }

  async post<T>(url: string, body: unknown, config?: AxiosRequestConfig): Promise<Result<T>> {
    try {
      const { data } = await axios.post<T>(url, body, config);
      return ok(data);
    } catch (error: unknown) {
      return fail(new AppError('HTTP_ERROR', this.extractMessage(error)));
    }
  }

  private extractMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
      return (error.response?.data?.error?.messages) ?? error.message;
    }
    if (error instanceof Error) return error.message;
    return 'Error desconocido en petición HTTP';
  }
}
