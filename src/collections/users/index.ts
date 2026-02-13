/*
 * This file is meant to be shareable by both the client and the server
 */

export interface UsersInterface {
}

export interface UserItem {
    id: string;
    email: string;
    passwordHash: string;
    createdAt: Date;
}

export const Users: UsersInterface = {
};
