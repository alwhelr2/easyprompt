import type { Option } from '#/types/controls';
import { skipToken, useQuery, type UseQueryOptions } from '@tanstack/react-query';
import clsx from 'clsx';
import type { SelectHTMLAttributes } from 'react';

type DropdownProps = SelectHTMLAttributes< HTMLSelectElement > & {
	queryOptions?: UseQueryOptions< any, Error, Option[], any[] >;
	title?: string;
	options?: Option[];
	showDefault?: boolean;
	instanceId?: string;
};

function Dropdown( {
	title,
	className,
	options,
	queryOptions,
	instanceId,
	showDefault = true,
	...rest
}: DropdownProps ) {

	const { data: asyncOptions } = useQuery(
		queryOptions ?? {
			queryKey: [ 'async_data_dropdown' ],
			enabled: false,
			queryFn: skipToken
		}
	);

	return (
		<label className={ clsx( 'rounded-lg mt-1.25 relative block bg-white', className ) }>
			<select className='border-[#D9D9D9] border rounded-lg text-[#707070] p-2.5 w-full' { ...rest }>
				{ showDefault && <option value=''>- Select -</option> }
				{ ( options ?? asyncOptions ?? [] ).map( ( { label, value } ) => (
					<option key={ `${ value }${ instanceId ? `_${ instanceId }` : '' }` } value={ value }>
						{ label }
					</option>
				) ) }
			</select>
			<span className='whitespace-nowrap absolute -top-3 left-5 block px-1 font-bold text-sm text-blue bg-white'>
				{ title }
			</span>
		</label>
	);

}

export default Dropdown;