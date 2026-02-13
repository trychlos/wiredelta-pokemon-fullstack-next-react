
import { IPokemonsServerInterface } from "../types";
import { Pokemons as BasePokemons } from '../index';

console.debug( 'instanciating Pokemons as IPokemonsServerInterface' );

export const Pokemons:IPokemonsServerInterface = {
    ...BasePokemons,
    fetch: undefined,
    init: undefined
};
