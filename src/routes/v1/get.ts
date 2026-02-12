import { FastifyPluginAsync } from 'fastify';

export const v1GetRoutes: FastifyPluginAsync = async ( app ) => {
    app.get(
        '/poke',
        {
            preHandler: [app.authenticate],
        },
        async () => {
            return { message: "Hello world" };
        }
    );
};
