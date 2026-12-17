import { Fragment, type ReactNode } from 'react';

type BPObjectProps = {
	body: Record< string, string | null | undefined >;
	icons?: ReactNode[];
};

function BPObject( { body, icons }: BPObjectProps ) {

	return (
		<div>
			<div className='border-[3px] rounded-[10%] flex flex-col bg-[#D9D9D9] p-4 [text-align-last:center] h-full'>
				{ Object.keys( body ).map( ( key ) =>
					<div key={ key } className='flex flex-col pb-2.5'>
						<div className='text-cyan'>{ key }</div>
						<span className='font-bold break-all'>{ body[ key ] }</span>
					</div>
				) }
				<div className='flex justify-center *:m-1 items-end grow'>{ icons?.map( ( icon, i ) => <Fragment key={ i }>{ icon }</Fragment> ) }</div>
			</div>
		</div>
	);

}

export default BPObject;