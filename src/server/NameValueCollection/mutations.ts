import { mutationOptions } from '@tanstack/react-query';
import { moveNameValue } from './functions';
import type { NameValueCollection } from '#/generated/prisma/client';

export const moveNameValueMutationOptions = mutationOptions( {
	mutationFn: ( data: Pick< NameValueCollection, 'name' | 'nameValue' > & { dragIndex: number; dropIndex: number; } ) => moveNameValue( { data } )
} );