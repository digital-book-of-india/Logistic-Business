import { NextResponse } from 'next/server';
import axios from 'axios';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const response = await axios.get('https://api.ipify.org?format=json');
        return NextResponse.json({ ip: response.data.ip });
    } catch (err: any) {
        return NextResponse.json({ error: "Could not fetch IP", details: err.message }, { status: 500 });
    }
}
