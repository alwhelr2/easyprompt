import type { ScmNoCodeProjectPathHistory } from '#/generated/prisma/browser';
import clsx from 'clsx';
import { Fragment } from 'react/jsx-runtime';

const Arrow = () => <div className='inline-block text-xl'>&#10157;</div>;

function ProjectHistory( { history }: { history: ScmNoCodeProjectPathHistory[] } ) {

	return (
		<div className='flex flex-wrap items-center'>
			{ history.length > 15 && (
				<>
					<div className='text-black bg-white p-1 w-37.5 text-center inline-block border border-dashed m-1.25 cursor-pointer rounded-lg'>
						{ history.length - 14 } earlier steps
					</div>
					<Arrow />
				</>
			) }
			{ history
				.slice( -14 )
				.map( ( { pathHistoryId, createdBy, createdOn, updatedBy, updatedOn, path } ) => (
					<Fragment key={ pathHistoryId }>
						<div
							className={ clsx(
								'text-white p-1.25 w-37.5 text-center inline-block m-1.25 rounded-lg',
								pathHistoryId === history[ history.length - 1 ].pathHistoryId
									? 'bg-[red]'
									: 'bg-[green]'
							) }
							title={ `Path History Id: ${ pathHistoryId }\nCreated By: ${ createdBy }\nCreated On: ${ createdOn }\nUpdated By: ${ updatedBy }\nUpdated On: ${ updatedOn }` }
						>
							{ path }
						</div>
						{ pathHistoryId !== history[ history.length - 1 ].pathHistoryId && <Arrow /> }
					</Fragment>
				) ) }
		</div>
	);

}

export default ProjectHistory;