import Fastify from 'fastify';
import sensible from '@fastify/sensible';
import { authPlugin } from '../src/plugins/auth';
import { loginRoutes } from '../src/routes/login';
import { v1GetRoutes } from '../src/routes/v1/get';

async function start(){
    const fastify = Fastify({
        logger: true,
    });
    await fastify.register( sensible );

    // Auth must come before routes that rely on jwt/authenticate
    await fastify.register( authPlugin );

    await fastify.register( loginRoutes, { prefix: '/api' });
    await fastify.register( v1GetRoutes, { prefix: '/api/v1' });

    await fastify.listen({ port: 3001, host: '0.0.0.0' });
}

start().catch(( err ) => {
    console.error( err );
    process.exit( 1 );
});
