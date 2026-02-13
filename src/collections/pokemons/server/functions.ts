import 'server-only';

import { prisma } from '@/lib/prisma';

import { Pokemons} from './index';         // server
import { PokemonFetchResponse } from '../types';

const pokeApi = 'https://pokeapi.co/api/v2';

console.debug( 'defining Pokemons.fetch()' );

let total = -1;

// fetch from pokeApi
// each item is first searched for in local DB, then requested from pokeApi if needed
Pokemons.fetch = async function( offset=0, limit=20 ): Promise<PokemonFetchResponse>{
    // get the total if not already done
    //const res = await prisma.pokemons.findMany();
    //console.debug( 'findMany', res );
    let items:any[] = [];
    if( true ){
        if( total === -1 ){
            console.debug( 'total=-1 fetch a list' );
            const response = await fetch( pokeApi+'/pokemon?offset=0&limit=5' );
            const json:PokemonFetchResponse = await response.json();
            total = json.count;
            console.log( 'got total='+total );
        }
        let count = 0;
        for( let id=offset; count<limit ; id++ ){
            console.debug( 'reading id='+id );
            if( id >= 1 ){
                let res:any = await prisma.pokemons.findUnique({ where: { id: id }});
                if( res ){
                    console.debug( 'got', res, 'from local cache: fine' );
                    res.from = 'cached';
                } else {
                    const pokeUrl = pokeApi+'/pokemon/'+id;
                    const itemResponse = await fetch( pokeUrl );
                    const itemJson = await itemResponse.json();
                    //console.debug( 'itemJson', itemJson );
                    let o:any = {
                        id: itemJson.id,
                        name: itemJson.name,
                        height: itemJson.height,
                        weight: itemJson.weight,
                        url: itemJson.url || pokeUrl
                    };
                    if( itemJson.sprites.front_default ){
                        const resp = await fetch( itemJson.sprites.front_default );
                        const buffer = await resp.arrayBuffer();
                        o.image = Buffer.from( buffer );
                    }
                    res = await prisma.pokemons.upsert({
                        where: { name: o.name },
                        update: o,
                        create: o
                    });
                    console.debug( 'fetched', res, 'from pokeApi: fine' );
                    res.from = 'fetched';
                }
                if( res ){
                    count += 1;
                    items.push( res );
                } else {
                    console.log( 'unable to read nor fetch id='+id );
                }
            }
        }
    }
    const response:PokemonFetchResponse = {
        count: total,
        next: '',
        previous: '',
        results: items
    };
    return response;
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
