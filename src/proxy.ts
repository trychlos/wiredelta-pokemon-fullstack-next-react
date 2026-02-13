import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

// at the moment, it is enough for our needs to declare here the protected routes
// all others are considered public
const myRoutes = [
    {
        path: '/items',
        protected: true
    },
    {
        path: '/api/items',
        protected: true
    }
];

export default async function proxy( req: NextRequest ){
    const { nextUrl } = req;

    // are we on a protected route ?
    let isProtected = false;
    for ( const it of myRoutes ){
        if( nextUrl.pathname.startsWith( it.path ) && it.protected === true ){
            isProtected = true;
            break;
        };
    }

    // let go if not identified as protected
    if( !isProtected ) return NextResponse.next();

    const token = await getToken({
        req,
        secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token) {
      if (nextUrl.pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      const url = new URL('/login', req.url);
      url.searchParams.set('next', nextUrl.pathname + nextUrl.search);
      return NextResponse.redirect(url);
    }
}

//export const config = {
//  matcher: ['/items/:path*', '/api/items/:path*'],
//};
