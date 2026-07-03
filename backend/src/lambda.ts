/**
 * AWS Lambda entrypoint for the Fastify API.
 * Local dev continues to use `src/index.ts` (app.listen).
 *
 * API Gateway should forward requests with the /api prefix intact, or strip a stage
 * and set basePath — see docs/deployment/lambda-phase2.md.
 */
import type { APIGatewayProxyEventV2, Context } from 'aws-lambda';
import awsLambdaFastify from '@fastify/aws-lambda';
import { buildApp } from './index';
import { getDatabaseUrl } from './config/env';
import { getPool } from './db';

/** Promise-style API Gateway handler (v2 overload of @fastify/aws-lambda). */
type LambdaProxy = (event: APIGatewayProxyEventV2, context: Context) => Promise<unknown>;

let proxy: LambdaProxy | undefined;

async function warmDatabaseConnection(): Promise<void> {
  if (!getDatabaseUrl()) {
    return;
  }

  try {
    await getPool().query('SELECT 1 AS ok');
  } catch {
    // First request may retry; avoid failing cold start on transient Neon wake-up.
  }
}

async function getProxy(): Promise<LambdaProxy> {
  if (!proxy) {
    const app = await buildApp();
    // Must register @fastify/aws-lambda decorators before app.ready() (FST_ERR_DEC_AFTER_START).
    proxy = awsLambdaFastify(app, {
      callbackWaitsForEmptyEventLoop: false,
    }) as LambdaProxy;
    await app.ready();
    await warmDatabaseConnection();
  }
  return proxy;
}

export const handler: LambdaProxy = async (event, context) => {
  const lambdaProxy = await getProxy();
  return lambdaProxy(event, context);
};
