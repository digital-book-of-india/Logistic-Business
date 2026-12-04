import { NextResponse } from 'next/server';
import axios from 'axios';
import jwt from 'jsonwebtoken';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const refid = searchParams.get('refid');

    if (!refid) {
        return NextResponse.json({ success: false, message: "Missing refid" }, { status: 400 });
    }

    try {
        const token = process.env.DIGILOCKER_TOKEN;
        const partnerId = process.env.GST_PARTNER_ID;
        const apiBase = process.env.DIGILOCKER_API_BASE;
        const renderBackendUrl = process.env.NEXT_PUBLIC_API_URL;

        if (!token || !partnerId || !apiBase) {
            console.error('Missing Digilocker environment variables');
            return NextResponse.redirect(new URL('/community/register?digilocker=config_error', req.url));
        }

        const timestamp = Math.floor(Date.now() / 1000);
        const jwtPayload = {
            timestamp: timestamp,
            partnerId: partnerId,
            reqid: refid
        };

        const dynamicToken = jwt.sign(jwtPayload, token, { algorithm: 'HS256', noTimestamp: true });

        const params = new URLSearchParams();
        params.append('refid', refid);

        console.log('Vercel Proxy: Getting DigiLocker Access Token for refid:', refid);

        // 1. Get Access Token from PaySprint (using India IP)
        const response = await axios.post(`${apiBase}/get_access_token`, params, {
            headers: {
                'Token': dynamicToken,
                'User-Agent': 'PaySprint',
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });

        // 2. Forward the result to Render Backend to handle database/session
        // Note: We'll redirect the user back to the frontend success page eventually, 
        // but first Render needs to know about it.
        try {
            await axios.post(`${renderBackendUrl}/api/digilocker/callback-proxy`, {
                refid,
                data: response.data
            });
        } catch (err) {
            console.error('Error forwarding to Render:', err);
        }

        // 3. Final Redirect to the frontend registration page with success
        return NextResponse.redirect(new URL('/community/register?digilocker=success', req.url));

    } catch (error: any) {
        console.error('Vercel Proxy Callback Error:', error.response?.data || error.message);
        return NextResponse.redirect(new URL('/community/register?digilocker=error', req.url));
    }
}
