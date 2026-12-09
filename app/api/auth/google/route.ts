import { NextRequest,NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
export async function GET(req:NextRequest){
 const clientId=process.env.GOOGLE_CLIENT_ID;const clientSecret=process.env.GOOGLE_CLIENT_SECRET;
 if(!clientId||!clientSecret)return NextResponse.redirect(new URL('/auth/login?oauth=not-configured',req.url));
 const state=randomBytes(24).toString('hex');const redirectUri=`${process.env.APP_URL||req.nextUrl.origin}/api/auth/google/callback`;
 const url=new URL('https://accounts.google.com/o/oauth2/v2/auth');url.searchParams.set('client_id',clientId);url.searchParams.set('redirect_uri',redirectUri);url.searchParams.set('response_type','code');url.searchParams.set('scope','openid email profile');url.searchParams.set('state',state);url.searchParams.set('prompt','select_account');
 const res=NextResponse.redirect(url);res.cookies.set('banyurejo_oauth_state',state,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:600});return res;
}
