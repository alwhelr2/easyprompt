import type { Application as App } from '#/generated/prisma/browser';
import { Copy, Pencil, SquareArrowOutUpRight } from 'lucide-react';
import Button from './controls/Button';
import { Link } from '@tanstack/react-router';
import type { EnvTenantApp } from '#/types/misc';

type ApplicationProps = Partial< App > & Omit< EnvTenantApp, 'app' >;

function Application( { name, description, architecture, applicationImage, env, tenant }: ApplicationProps ) {

	return (
		<div className='shadow-[0_4px_8px_0_rgba(0,0,0,0.2)] border-2 border-[darkgray] rounded-[15px] border-separate p-[.45rem] text-center'>
			<Link params={ { env, tenant_app: `${ tenant }_${ name }` } } to='/IDEv2/$env/$tenant_app/Page/Home' className='no-underline text-black hover:underline inline-block w-fit'>
				<h4>{ name }</h4>
			</Link>
			<h6>{ description } ({ architecture })</h6>
			<div className='border-b border-black w-8/10 inline-block bottom-2.5'>&nbsp;</div>
			<div className='flex items-center'>
				<div className='w-1/5 ml-3.75 mr-6.25 my-6.25 hover:opacity-80'>
					<a><img alt={ name ?? '' } className='w-25 h-25 max-w-max' src={ `https://easyprocess.krisesystems.com/DT_DVIDEv2/${ applicationImage?.substring( 1 ) }` } /></a>
				</div>
				<div className='w-4/5 p-3.75 text-center'>
					<div className='flex items-center gap-3.75 mb-2.5'>
						<Link className='no-underline' params={ { env, tenant_app: `${ tenant }_${ name }` } } to='/IDEv2/$env/$tenant_app/Page/Home'>
							<Button title='Open IDE' buttonType='white' className='flex! items-center'>IDE<SquareArrowOutUpRight className='inline-block ml-1' size={ 24 } /></Button>
						</Link>
						<Link className='no-underline' params={ { env, tenant_app: `${ tenant }_${ name }` } } to='/$env/$tenant_app/Page/login'>
							<Button title='Open RunTime' buttonType='white' className='flex! items-center'>RunTime<SquareArrowOutUpRight className='inline-block ml-1' size={ 24 } /></Button>
						</Link>
						<span title='Copy RT Url' onClick={ () => navigator.clipboard.writeText( `${ window.location.origin }/${ env }/${ tenant }_${ name }/Page/login` ) }><Copy className='*:[rect]:fill-black cursor-pointer' size={ 25 } /></span>
					</div>
					<div className='flex gap-3.75 mb-2.5'>
						<Button title='Edit Application' buttonType='white' className='flex! items-center'>Edit<Pencil className='inline-block ml-1' size={ 20 } /></Button>
					</div>
				</div>
			</div>
		</div>
	);

}

export default Application;