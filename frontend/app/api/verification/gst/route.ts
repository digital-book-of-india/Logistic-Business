import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import axios from 'axios';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
    try {
        const { id_number } = await req.json();

        if (!id_number) {
            return NextResponse.json({ success: false, message: "GST number is required" }, { status: 400 });
        }

        // Use standard credentials from env
        const gstSecretKey = process.env.GST_SECRET_KEY || 'UTA5U1VEQXdNREF5TlRFMVQxUmplRTFVYTNwTmVtc3hUMEU5UFE9PQ==';
        const gstPartnerId = process.env.GST_PARTNER_ID || 'CORP00002515';
        const gstApiUrl = process.env.GST_API_URL || 'https://api.verifya2z.com/api/v1/verification/gst_verify';

        const refid = Math.floor(Date.now() / 1000).toString();
        const timestamp = Math.floor(Date.now() / 1000);
        
        const jwtPayload = {
            timestamp: timestamp,
            partnerId: gstPartnerId,
            reqid: refid
        };

        const dynamicToken = jwt.sign(jwtPayload, gstSecretKey, { algorithm: 'HS256', noTimestamp: true });

        const headers = {
            'Token': dynamicToken,
            'User-Agent': "PaySprint",
            'Content-Type': 'application/json'
        };

        const payload = {
            id_number: id_number,
            partnerId: gstPartnerId,
            reqid: refid
        };

        const response = await axios.post(gstApiUrl, payload, {
            headers: headers,
            timeout: 15000
        });

        return NextResponse.json(response.data);

    } catch (error: any) {
        console.error('Vercel Proxy GST Error:', error.response?.data || error.message);
        return NextResponse.json({ 
            success: false, 
            message: error.message,
            details: error.response?.data 
        }, { status: error.response?.status || 500 });
    }
}
