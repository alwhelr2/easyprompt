import { type FC, type PropsWithChildren } from 'react';
import BaseModal from './BaseModal';

type ConfirmProps = {
	options?: string[];
	cancel: () => void;
	close: ( option: string ) => void;
};

const Confirm: FC< PropsWithChildren< ConfirmProps > > = ( {
	children,
	cancel,
	close,
	options = [ 'OK' ]
} ) => {

	return (
		<BaseModal cancel={ cancel }>
			<div className='flex-auto p-8'>{ children }</div>
			<div className='flex flex-wrap items-center justify-end p-3 border-t-[#DEE2E6] border-t'>
				{ options.map( ( option ) => (
					<button
						key={ option }
						onClick={ () => close( option ) }
						className='m-1 py-1 px-2 text-sm rounded-[.2rem] border-[#6C757D] border hover:bg-[#6C757D] active:bg-[#6C757D] hover:text-white active:text-white focus:shadow-[0_0_0_0.25rem_rgba(108,117,125,0.5)] active:shadow-[0_0_0_0.25rem_rgba(108,117,125,0.5)] not-disabled:cursor-pointer'
					>
						{ option }
					</button>
				) ) }
			</div>
		</BaseModal>
	);

};

export default Confirm;