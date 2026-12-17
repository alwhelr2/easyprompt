import type { ScmNoCodeProjectObjects } from '#/generated/prisma/browser';
import { EllipsisVertical } from 'lucide-react';

function ProjectObject( { objectId, objectType, checkoutBy, objectName }: ScmNoCodeProjectObjects ) {

	return (
		<>
			<div
				key={ objectId }
				className='my-3 px-3'
			>
				<div className='rounded-b-sm bg-white p-4 border border-[#DEE2E6] shadow-lg text-center relative'>
					<div className='absolute right-2 cursor-pointer'>
						<EllipsisVertical size={ 16 } />
					</div>
					<h5 className='mb-2 px-2 pb-2 text-ellipsis whitespace-nowrap overflow-hidden'>
						{ objectName }
					</h5>
					<div className='flex flex-col items-center whitespace-nowrap *:text-ellipsis *:overflow-hidden *:max-w-full'>
						<div>[ { objectType } ]</div>
						<div>{ checkoutBy }</div>
						<img
							src={ objectType === 'MVC_View' ? '/WebPartCanvas.png' : '/ProcessCanvas.png' }
							width='40px'
							height='40px'
						/>
					</div>
				</div>
			</div>
		</>
	);

}

export default ProjectObject;