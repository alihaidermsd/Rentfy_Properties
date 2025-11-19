import { NextRequest } from 'next/server'

export async function GET(req: NextRequest) {
	return new Response(JSON.stringify({ ok: true, message: 'nextauth placeholder' }), {
		status: 200,
		headers: { 'Content-Type': 'application/json' }
	})
}
