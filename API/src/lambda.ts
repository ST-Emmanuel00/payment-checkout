import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { Context, APIGatewayProxyEvent } from 'aws-lambda';
import serverlessHttp from 'serverless-http';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './shared/filters/http-exception.filter';
import { TransformInterceptor } from './shared/interceptors/transform.interceptor';

type ServerlessHandler = (event: APIGatewayProxyEvent, context: Context) => Promise<unknown>;

let cachedHandler: ServerlessHandler;

async function bootstrap(): Promise<ServerlessHandler> {
  const app = await NestFactory.create(AppModule);

  const env = process.env.NODE_ENV ?? 'dev';
  app.setGlobalPrefix(`api/${env}`);

  app.use(
    helmet({
      contentSecurityPolicy: true,
      hsts: { maxAge: 31536000, includeSubDomains: true },
    }),
  );

  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    methods: ['GET', 'POST', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor());

  await app.init();

  const expressApp = app.getHttpAdapter().getInstance();
  return serverlessHttp(expressApp);
}

export const handler = async (
  event: APIGatewayProxyEvent,
  context: Context,
) => {
  if (!cachedHandler) {
    cachedHandler = await bootstrap();
  }
  return cachedHandler(event, context);
};
