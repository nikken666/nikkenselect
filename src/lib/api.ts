// Helpers for the JSON API used by the Nikken Select mobile app.
import 'server-only';
import { NextResponse } from 'next/server';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
};
export const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: CORS });
export const preflight = () => new NextResponse(null, { status: 204, headers: CORS });

/** The public address of the shop, used to turn relative image paths into full URLs for the app. */
export function baseUrl(req: Request) {
  return (process.env.PUBLIC_URL || new URL(req.url).origin).replace(/\/$/, '');
}
export const absolute = (base: string, u: string) => (u && u.startsWith('/') ? base + u : u);
