import { cartaPDF } from '../pdf/carta.js';

export const GET = async () => new Response(await cartaPDF(), { headers: { 'Content-Type': 'application/pdf' } });
