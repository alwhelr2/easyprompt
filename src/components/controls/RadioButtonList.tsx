import type { Option } from '#/types/controls';
import { skipToken, useQuery, type UseQueryOptions } from '@tanstack/react-query';
import type { InputHTMLAttributes } from 'react';

type RadioButtonListProps = {
	options?: Option[];
	queryOptions?: UseQueryOptions< any, Error, Option[], any[] >;
} & InputHTMLAttributes< HTMLInputElement >;

const RadioButtonList = ( {
	options,
	className,
	name,
	queryOptions,
	defaultValue,
	...rest
}: RadioButtonListProps ) => {

	const { data: asyncOptions } = useQuery(
		queryOptions ?? {
			queryKey: [ 'async_data_dropdown' ],
			enabled: false,
			queryFn: skipToken
		}
	);

	return (
		<div className={ className }>
			{ ( options ?? asyncOptions ?? [] ).map( ( { label, value }, i ) => (
				<span key={ value } className='whitespace-nowrap'>
					<input
						id={ `${ name }_${ i }` }
						type='radio'
						className='ml-4'
						value={ value }
						name={ name }
						defaultChecked={ defaultValue === value }
						{ ...rest }
					/>
					<label htmlFor={ `${ name }_${ i }` } className='ml-1 select-none'>
						{ label }
					</label>
				</span>
			) ) }
		</div>
	);

};

export default RadioButtonList;