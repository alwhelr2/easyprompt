import type { BusinessProcess } from '#/generated/prisma/browser';
import { Link } from '@tanstack/react-router';

type NewRequestsProps = Partial< BusinessProcess >;

function NewRequests( { processName }: NewRequestsProps ) {

	return (
		<div className='flex items-center rounded-[5%] bg-[#D9D9D9] w-fit font-bold h-18.75 shrink-0'>
			<div className='px-2.5'>{ processName }</div>
			<Link to='.' className='text-cyan text-[48px] text-5xl w-12 text-center no-underline'>+</Link>
		</div>
	);

};

export default NewRequests;