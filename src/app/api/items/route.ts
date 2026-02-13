import 'server-only';

import { NextResponse } from 'next/server';
import { PokemonFetchItem, PokemonFetchResponse } from '@/collections/pokemons/types';
import { Pokemons } from '@/collections/pokemons/server/index';

export async function GET( req: Request ){
    // proxy.ts makes sure only allowed users come here
    //const session = await auth();
    //if( !session?.user ){
    //    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    //}

    const { searchParams } = new URL( req.url );
    const page = Math.max( 1, Number(searchParams.get( 'page' ) ?? '1' ));
    const pageSize = Math.min(
        200,
        Math.max( 1, Number( searchParams.get( 'pageSize' ) ?? '10' ))
    );

    const skip = ( page - 1 ) * pageSize;

    // get from the local database if already cached
    /*
    const [total, items] = await Promise.all([
        prisma.pokemons.count(),
        prisma.pokemons.findMany({
            orderBy: { name: 'asc' },
            skip,
            take: pageSize,
            select: { id: true, name: true, url: true, height: true, weight: true },
        }),
    ]);
    */
    let total = -1;
    let items:PokemonFetchItem[] = [];

    if( Pokemons.fetch ){
        console.debug( 'fetch() skip='+skip, 'pageSize='+pageSize );
        const pokemonJson:PokemonFetchResponse = await Pokemons.fetch( skip, pageSize );
        total = pokemonJson.count;
        items = pokemonJson.results;
    }

    // fetch from pokeApi and cache
    return NextResponse.json({
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
        items,
    });
}
