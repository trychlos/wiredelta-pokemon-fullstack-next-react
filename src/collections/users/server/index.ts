import 'server-only';

import { Users as BaseUsers, UsersInterface } from '../index';

// on server side, we extend the Users interface definition to handle server-specific data

interface UsersInterfaceServer extends UsersInterface {
}

export const User: UsersInterfaceServer = {
    ...BaseUsers
};

import './functions';
