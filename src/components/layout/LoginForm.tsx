import Button from '../controls/Button';
import Textbox from '../controls/Textbox';
import { type SubmitEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouteContext } from '@tanstack/react-router';
import { loginMutationOptions, googleLoginMutationOptions } from '#/server/Auth/mutations';
import { formDataToObject } from '#/utilities/misc';
import { Lock } from 'lucide-react';
import Loading from '../Loading';

const LoginForm = () => {

	const queryClient = useQueryClient();
	const params = useRouteContext( {
		from: '/IDEv2/$env/$tenant_app/Page/Login',
		select: ( { env, tenant, app } ) => ( { env, tenant, app } )
	} );
	const { mutate: login, isPending } = useMutation( {
		...loginMutationOptions,
		onSuccess: ( { User } ) => queryClient.setQueryData( [ 'session', params ], User )
	} );
	const { mutate: googleLogin } = useMutation( {
		...googleLoginMutationOptions
		// onSuccess: ( { User } ) => queryClient.setQueryData( [ 'session', params ], User )
	} );

	const onSubmit = async ( event: SubmitEvent< HTMLFormElement > ) => {
		event.preventDefault();
		const { UserId: username, Password: password } = formDataToObject( new FormData( event.target ) );
		if ( !username || !password ) return;
		login( { data: { username, password, sessionType: params } } );
	};

	return (
		<>
			<form
				onSubmit={ onSubmit }
				className='flex flex-col max-w-150 *:w-full items-center mx-auto gap-4'
			>
				<h2 className='flex gap-2'><Lock size={ 32 } strokeWidth={ 4 } className='inline-block [&>rect]:fill-black' />Account Login</h2>
				<Textbox title='UserId' name='UserId' autoComplete='username' autoFocus />
				<Textbox title='Password' name='Password' type='password' autoComplete='current-password' />
				<Button type='submit' className='mt-4'>Login</Button>
				<hr />
				<h6 className='font-semibold w-fit! bg-white relative -top-7 px-2.5'>Or log in with</h6>
				<Button buttonType='gray' className='-mt-9' onClick={ () => googleLogin() }>Google</Button>
			</form>
			{ isPending && (
				<div className='dialog absolute! z-10 left-[50vw] top-[50vh] -translate-1/2 bg-white rounded-lg'>
					<Loading className='m-8' />
				</div>
			) }
		</>
	);

};

export default LoginForm;