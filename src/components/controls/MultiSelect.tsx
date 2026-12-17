import type { Option } from '#/types/controls';
import { useState } from 'react';
import { useClickOutside } from '#/hooks/useClickOutside';
import clsx from 'clsx';

type MultiselectProps = {
	title?: string;
	options?: Option[];
	className?: string;
};

function Multiselect( { title, options, className }: MultiselectProps ) {

	const [ _selected, setSelected ] = useState< string[] >( [] );
	const [ menuOpen, setMenuOpen ] = useState( false );
	const dropdownRef = useClickOutside< HTMLDivElement >( {
		enabled: menuOpen,
		onClickOutside: ( event ) => {
			if ( ( event.target as HTMLElement ).id !== 'multiselect' ) setMenuOpen( false );
		}
	} );

	return (
		<div className={ clsx( 'relative', className ) }>
			<div
				onClick={ () => setMenuOpen( ( prev ) => !prev ) }
				className='select-none rounded-lg mt-1.25 relative block bg-white'
			>
				<div
					id='multiselect'
					className='w-full border border-[#D9D9D9] rounded-lg text-[#707070] p-2.5 after:content-[""] after:absolute after:right-2.5 after:top-1/2 after:w-1.5 after:h-1.5 after:border-r-2 after:border-b-2 after:border-black after:-translate-y-1/2 after:rotate-45 mr-2.5'
				>
					All items selected
				</div>
				<span className='-top-2.5 left-4 block px-1.5 font-bold text-sm text-blue bg-white absolute'>
					{ title }
				</span>
			</div>
			<div
				ref={ dropdownRef }
				className={ clsx(
					'absolute w-full border border-[#ccc] bg-white max-h-75 overflow-y-auto',
					!menuOpen && 'hidden'
				) }
			>
				{ options?.map( ( { label, value } ) => (
					<label
						key={ value }
						className='block p-1.5 cursor-pointer hover:bg-[#1967D2] hover:text-white'
					>
						<input
							onChange={ ( event ) => {
								if ( event.target.checked ) setSelected( ( prev ) => [ ...prev, event.target.value ] );
								else
									setSelected( ( prev ) =>
										prev.filter( ( selection ) => selection != event.target.value )
									);
							} }
							className='me-2'
							type='checkbox'
							value={ value }
						/>
						{ label }
					</label>
				) ) }
			</div>
		</div>
	);

}

export default Multiselect;