import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import axios from 'axios';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
    try {
        const refid = Math.floor(Date.now() / 1000).toString();
        const host = req.headers.get('host');
        const protocol = host?.includes('localhost') ? 'http' : 'https';
        const redirectUrl = process.env.DIGILOCKER_REDIRECT_URL || `${protocol}://${host}/api/digilocker/callback`;

        const token = process.env.DIGILOCKER_TOKEN || 'UTA5U1VEQXdNREF5TlRFMVQxUmplRTFVYTNwTmVtc3hUMEU5UFE9PQ==';
        const partnerId = process.env.GST_PARTNER_ID || 'CORP00002515';
        const apiBase = process.env.DIGILOCKER_API_BASE || 'https://api.verifya2z.com/api/v1/verification/digilocker';

        const timestamp = Math.floor(Date.now() / 1000);
        const jwtPayload = {
            timestamp: timestamp,
            partnerId: partnerId,
            reqid: refid
        };

        const dynamicToken = jwt.sign(jwtPayload, token, { algorithm: 'HS256', noTimestamp: true });

        const params = new URLSearchParams();
        params.append('refid', refid);
        params.append('redirect_url', redirectUrl);

        const response = await axios.post(`${apiBase}/initiate_session`, params, {
            headers: {
                'Token': dynamicToken,
                'User-Agent': 'PaySprint',
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });

        return NextResponse.json({ ...response.data, refid });

    } catch (error: any) {
        console.error('Vercel Proxy DigiLocker Error:', error.response?.data || error.message);
        return NextResponse.json({ 
            success: false, 
            message: error.message,
            details: error.response?.data 
        }, { status: error.response?.status || 500 });
    }
}
