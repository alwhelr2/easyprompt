import type { EnvTenantApp } from '#/types/misc';
import { Link, useParams } from '@tanstack/react-router';
import { Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';

type MenuSectionProps = {
	title: string;
	iconSrc: string;
	links: ( string | { text: string; link: string; betaFeature?: boolean } )[];
	width?: number;
	height?: number;
	imgClassName?: string;
	deletable?: boolean;
	onDelete?: ( path: string, envTenantApp: EnvTenantApp ) => void;
	titleIcon?: ReactNode;
};

const MenuSection = ( {
	title,
	iconSrc,
	links,
	imgClassName,
	width = 75,
	height = 75,
	onDelete,
	deletable = false,
	titleIcon
}: MenuSectionProps ) => {

	const { env, tenant_app } = useParams( { from: '/IDEv2/$env/$tenant_app' } );
	const tenant = tenant_app?.split( '_' )[ 0 ],
		app = tenant_app?.split( '_' )[ 1 ];

	return (
		<div className='select-none'>
			<img alt={ iconSrc } width={ width } height={ height } src={ iconSrc } className={ imgClassName } fetchPriority='high' />
			<div>
				<h5 className='text-cyan mb-2 flex items-center'>{ title }{ titleIcon }</h5>
				{ links.map( ( link ) => (
					<div
						key={ typeof link === 'string' ? link : `${ link.text }${ link.link }` }
						className='flex items-center'
					>
						{ deletable && onDelete && (
							<Trash2
								onClick={ () =>
									onDelete( typeof link === 'string' ? link : link.link, {
										env,
										tenant,
										app
									} )
								}
								className='cursor-pointer stroke-red-600 hover:stroke-red-500 mr-0.5 inline-block min-w-6'
							/>
						) }
						<Link
							className='text-black no-underline w-fit hover:text-gray-500 block text-ellipsis overflow-hidden'
							to={ typeof link === 'string' || !env || !app || !tenant ? '.' : `${ deletable ? `/${ link.link }` : ( link.link === '.' ? link.link : `/IDEv2/${ env }/${ tenant }_${ app }/Page/${ link.link }` ) }` }
						>
							{ typeof link === 'string' ? link : link.text }
						</Link>
					</div>
				) ) }
			</div>
		</div>
	);

};

export default MenuSection;