import type { Option } from '#/types/controls';
import type { UseQueryOptions } from '@tanstack/react-query';
import * as z from 'zod';

export const optionSchema = z.object( {
	label: z.string(),
	value: z.union( [ z.string(), z.number() ] )
} );

const QueryOptionsSchema = z.custom< UseQueryOptions< any, Error, Option[], string[] > >( () => true );

const CommonFieldsSchema = z.object( {
	filterName: z.string(),
	filterOnChange: z.boolean().default( true ).optional(),
	title: z.string().optional()
} );

const TextboxSchema = z
	.object( {
		type: z.literal( 'Textbox' )
	} )
	.merge( CommonFieldsSchema );

const NumericSchema = z
	.object( {
		type: z.literal( 'Numeric' )
	} )
	.merge( CommonFieldsSchema );

const SwitchSchema = z
	.object( {
		type: z.literal( 'Switch' )
	} )
	.merge( CommonFieldsSchema );

const DropdownSchema = z
	.object( {
		type: z.literal( 'Dropdown' ),
		options: z.array( optionSchema ).optional(),
		queryOptions: QueryOptionsSchema.optional(),
		defaultValue: z.string().optional(),
		showDefault: z.boolean().default( true ).optional()
	} )
	.merge( CommonFieldsSchema );

const RadioButtonListSchema = z
	.object( {
		type: z.literal( 'RadioButtonList' ),
		options: z.array( optionSchema ).optional(),
		queryOptions: QueryOptionsSchema.optional(),
		defaultValue: z.string().optional()
	} )
	.merge( CommonFieldsSchema );

export const FilterSchema = z.discriminatedUnion( 'type', [
	TextboxSchema,
	NumericSchema,
	SwitchSchema,
	DropdownSchema,
	RadioButtonListSchema
] );

export type Filter = z.infer< typeof FilterSchema >;