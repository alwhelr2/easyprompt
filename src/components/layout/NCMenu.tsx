import {
	menuLinks,
	menuSections
} from '@/constants/misc';
import { useEASYProcessStore } from '@/stores/easyprocess';
import { useShallow } from 'zustand/react/shallow';
import MenuSection from './MenuSection';
import { useParams } from '@tanstack/react-router';
import { Trash2 } from 'lucide-react';

const NCMenu = () => {

	const { recentLinks, deleteLink, clearLinks } = useEASYProcessStore(
		useShallow( ( { recentLinks, deleteLink, clearLinks } ) => ( { recentLinks, deleteLink, clearLinks } ) )
	);
	const { env, tenant_app } = useParams( { from: '/IDEv2/$env/$tenant_app' } );
	const tenant = tenant_app?.split( '_' )[ 0 ],
		app = tenant_app?.split( '_' )[ 1 ];

	return (
		<div className='flex max-sm:flex-col max-w-400 px-5 justify-center' id='ncMenu'>
			<div className='basis-75 shrink-0 *:w-75'>
				<MenuSection
					onDelete={ deleteLink }
					deletable={ true }
					imgClassName='my-2.5'
					width={ 55 }
					height={ 55 }
					iconSrc='/Icons/Recent.svg'
					links={ ( recentLinks[ `${ env }_${ tenant }_${ app }` ] ?? [] )
						.sort( ( { lastVisited: lVA }, { lastVisited: lVB } ) => new Date( lVB ).getTime() - new Date( lVA ).getTime() )
						.map( ( { path, linkText } ) => ( {
							link: path,
							text: linkText
						} ) )
					}
					title='Recent'
					titleIcon={ (
						<Trash2
							onClick={ clearLinks }
							className='cursor-pointer stroke-red-600 hover:stroke-red-500 mr-0.5 inline-block min-w-6'
						/>
					) }
				/>
			</div>
			<div className='basis-300'>
				<section className='grid grid-cols-[repeat(auto-fit,300px)] max-md:justify-start md:justify-center'>
					{ menuSections.map( ( section ) => (
						<MenuSection
							key={ section }
							title={ section }
							imgClassName='h-17.5 w-17.5 py-3 pr-3'
							iconSrc={ `/Icons/${ section.replace( ' ', '_' ) }.svg` }
							links={ menuLinks[ section ] }
						/>
					) ) }
				</section>
			</div>
		</div>
	);

};

export default NCMenu;