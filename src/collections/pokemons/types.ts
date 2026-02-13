/*
 * This file is meant to be shareable by both the client and the server
 */

console.debug( 'defining PokemonFetchItem' );

// the minimal item when accessing the list
export interface PokemonFetchItem {
    name: string;
    url: string;
}

console.debug( 'defining IPokemonFetchResponse' );

export interface PokemonFetchResponse {
    count: number;  // total count of Pokemon items in the PokeApi database
    next: string;   // next url if we want continue
    previous: null | undefined | string; // previous url (maybe?)
    results: PokemonFetchItem[]
}

console.debug( 'defining PokemonItem' );

export interface PokemonItem {
    name: string;
    url: string;
    id: number | null;
    weight: number | null;
    height: number | null;
    image: string | null;
}

console.debug( 'defining IPokemonsInterface' );

export interface IPokemonsInterface {
}

console.debug( 'defining IPokemonsServerInterface' );

export interface IPokemonsServerInterface extends IPokemonsInterface {
    fetch: FetchFn;
    init: InitFn;
}

type FetchFn = undefined | (( offset: number, limit: number ) => Promise<PokemonFetchResponse> );

type InitFn = undefined | (() => Promise<void> );
