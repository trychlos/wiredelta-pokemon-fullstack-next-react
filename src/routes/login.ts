import { FastifyPluginAsync } from 'fastify';

// must be replaced with a real check against the user database
// must check the authentication username vs password
// must check the permissions as: allowed hours, allowed actions, token lifetime, etc.
async function checkAuth( username: string, password: string ){
    return ( username === "admin" && password === "admin" );
}

interface LoginResponse {
    token: string;
    message: string;
}

async function getToken( app: any, username: string ): Promise<LoginResponse>{
    const token = app.jwt.sign({
        sub: username,
        role: 'admin',
    });
    if( token ){
        return { token, message: 'ok' };
    }
    throw new Error( 'Unable to compute the requested token' );
}

export const loginRoutes: FastifyPluginAsync = async ( app ) => {
    app.post( '/login', async ( request, reply ) => {
        const { username, password } = request.body as any;
        const res = await checkAuth( username, password );
        if( res ){
            try {
                const token = await getToken( app, username );
                return token;
            } catch( e ){
                reply.code( 501 ).send({ error: e.message });
                return;
            }
        }
        reply.code( 401 ).send({ error: 'Invalid credentials' });
        return;
    });
};
