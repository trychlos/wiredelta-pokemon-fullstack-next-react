import 'server-only';

import { prisma } from '@/lib/prisma';

import { Pokemons} from './index';         // server
import { PokemonFetchResponse } from '../types';

const pokeApi = 'https://pokeapi.co/api/v2';

console.debug( 'defining Pokemons.fetch()' );

// fetch from pokeApi
Pokemons.fetch = async function( offset=0, limit=20 ): Promise<PokemonFetchResponse>{
    const listResponse = await fetch( pokeApi+'/pokemon?offset='+offset+'&limit='+limit );
    const listJson:PokemonFetchResponse = await listResponse.json();
    return listJson;
};

console.debug( 'defining Pokemons.init()' );

// load the database at nextJS startup
// this is just a try
// what we actually want is to drive that throuhg the UI
Pokemons.init = async function(){
    const listResponse = await fetch( pokeApi+'/pokemon' );
    const listJson = await listResponse.json();
    //console.debug( 'list', list );
    let count = 0;
    for ( const it of listJson.results ){
        //console.debug( 'it', it );
        const ret = await prisma.pokemons.upsert({
            where: { name: it.name },
            update: {},
            create: { name: it.name, url: it.url },
        });
        //console.debug( it.name, 'ret', ret );
        // at first time returns just the data we have send and that is written - but in case returned data would be the full record
        if( ret.id && ret.weight && ret.height ){
            console.debug( it.name, 'already here: fine' );
        } else {
            const characteristicsResponse = await fetch( pokeApi+'/pokemon/'+it.name );
            const characteristicsJson = await characteristicsResponse.json();
            //console.debug( it.name, 'characteristics', data );
            const id = characteristicsJson.id;
            const weight = characteristicsJson.weight;
            const height = characteristicsJson.height;
            await prisma.pokemons.update({
                where: { name: it.name },
                data: { id: it.id, name: it.name, url: it.url }
            });
        }
        count += 1;
        console.debug( 'count='+count, 'pokemon is \''+it.name+'\'' )
    }
};
