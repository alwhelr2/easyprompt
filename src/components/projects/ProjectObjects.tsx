import type { ScmNoCodeProjectObjects } from '#/generated/prisma/browser';
import ProjectObject from './ProjectObject';

function ProjectObjects( { projectObjects }: { projectObjects: ScmNoCodeProjectObjects[] } ) {

	const UserId = 'Adrian_Rel';

	return (
		<>
			<section className='mb-3 flex flex-wrap *:flex-[0_0_auto] *:w-full *:xl:w-1/4 md:max-xl:*:w-1/2'>
				{ projectObjects
					.filter( ( { checkoutBy } ) => checkoutBy === UserId )
					.map( ( projectObject ) => (
						<ProjectObject key={ projectObject.objectId } { ...projectObject } />
					) ) }
			</section>
			<hr className='text-[rgb(200,200,200)]' />
			<section className='mt-3 mb-6 flex flex-wrap *:flex-[0_0_auto] *:w-full *:xl:w-1/4 md:max-xl:*:w-1/2'>
				{ projectObjects
					.filter( ( { checkoutBy } ) => checkoutBy !== UserId )
					.map( ( projectObject ) => (
						<ProjectObject key={ projectObject.objectId } { ...projectObject } />
					) ) }
			</section>
		</>
	);

}

export default ProjectObjects;