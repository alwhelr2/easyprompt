import clsx from 'clsx';
import Textbox from '../controls/Textbox';
import { fetchServerSentEvents, useChat, type UIMessage } from '@tanstack/ai-react';
import { useForm } from '@tanstack/react-form';
import { MessageSchema } from '#/schemas/ai';
import { useCallback, useEffect, useRef, type PropsWithChildren } from 'react';
import { useEASYProcessStore } from '#/stores/easyprocess';
import { useShallow } from 'zustand/react/shallow';
import { useClickOutside } from '#/hooks/useClickOutside';
import type { MessagePart } from '@tanstack/ai';
import type { SessionData } from '#/server/Auth/session';
import { noop } from '@tanstack/react-query';
import { generateImageToolDef } from '#/server/AI/tools';

const initialMessage: UIMessage = {
	id: `welcome-message`,
	parts: [ {
		type: 'text',
		content: `Hi!  I'm the EASYProcess AI.  How can I help you?`
	} ],
	role: 'assistant'
};

function TypingIndicator() {

	return (
		<div className='flex items-center h-4.5'>
			<div className='animate-typing [animation-delay:200ms] bg-[#A7B3BF] rounded-full h-2 align-middle w-2 mr-1' />
			<div className='animate-typing [animation-delay:300ms] bg-[#A7B3BF] rounded-full h-2 align-middle w-2 mr-1' />
			<div className='animate-typing [animation-delay:400ms] bg-[#A7B3BF] rounded-full h-2 align-middle w-2' />
		</div>
	);

};

const Part = ( part: MessagePart ) => {

	const { type } = part;
	switch ( type ) {

		case 'text': {
			const { content } = part;
			return <p>{ content }</p>;
		}
		case 'subagent':{
			const { subagent: { name, status } } = part;
			if ( name === 'imageGenerator' && status === 'running' )
				return <TypingIndicator />;
			return null;
		}
		case 'tool-call': {
			const { name, state } = part;
			if ( state === 'complete' ) {
				if ( name === 'imageGenerator' )
					return <img src={ part.output.result.url } />;
			}
			return null;
		}
		default:
			return null;

	}

}

const Parts = ( { parts }: { parts: MessagePart[]; } ) => {

	if ( parts.length === 0 || (
		parts.length === 1 && parts[ 0 ].type === 'thinking'
	) ) return <TypingIndicator />;

	return (
		parts.map( ( part, i ) => (
			<Part
				key={ i }
				{ ...part }
			/>
		) )
	);

}

function Message( { role, children }: PropsWithChildren< Partial< UIMessage > > ) {

	return (
		<div className={ clsx( `py-2 px-4 m-4 max-w-2/3 w-fit shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden text-ellipsis rounded-t-[14px] border border-[#E3E7EC]`, role === 'user' ? 'ml-auto bg-cyan text-white rounded-bl-[14px]' : 'bg-white rounded-br-[14px]' ) }>
			{ children }
		</div>
	);

}

const chatOptions = {
	connection: fetchServerSentEvents( '/api/chat' ),
	initialMessages: [ initialMessage ],
	persistence: true,
	tools: [ generateImageToolDef ]
};

export type ChatOptions = typeof chatOptions;

function AIChat( { user }: {
	user: NonNullable< SessionData[ 'User' ] >;
} ) {

	const threadId = `${ user.userId }-epchat`;
	const {
		messages,
		sendMessage,
		status,
		setMessages
	} = useChat( {
		...chatOptions,
		threadId
	} );
	const shouldAutoScroll = useRef( true );
	const chatBodyRef = useRef< HTMLDivElement >( null );
	const previousMessages = useRef( messages );

	const handleScroll = () => {

		const element = chatBodyRef.current;
		if ( !element ) return;

		const distanceFromBottom = 
			element.scrollHeight - element.scrollTop - element.clientHeight;

		shouldAutoScroll.current = distanceFromBottom < 100;

	};

	useEffect( () => {

		const prevMessages = previousMessages.current;

		if ( chatBodyRef.current && (
			( prevMessages.length + 1 === messages.length && messages[ messages.length - 1 ].role === 'user' ) || shouldAutoScroll.current
		) )
			chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;

		previousMessages.current = messages;

	}, [ messages ] );

	const form = useForm( {
		defaultValues: {
			message: ''
		},
		validators: {
			onChange: MessageSchema
		},
		onSubmit: async ( {
			value: { message },
			formApi: { reset }
		} ) => {
			reset();
			void sendMessage( message );
		}
	} );
	const { aiChatOpen, closeAIChat } = useEASYProcessStore(
		useShallow( ( { aiChatOpen, closeAIChat } ) => ( { aiChatOpen, closeAIChat } ) )
	);
	const chatRef = useClickOutside< HTMLDivElement >( {
		enabled: aiChatOpen,
		onClickOutside: closeAIChat
	} );
	const ref = useCallback( ( node: HTMLInputElement | null ) => {
		if ( aiChatOpen )
			node?.focus();
	}, [ aiChatOpen ] );
	
	return (
		<div
			ref={ chatRef }
			className={ clsx(
				'[box-shadow:rgba(0,0,0,0.4)_0px_2px_4px,rgba(0,0,0,0.3)_0px_7px_13px_-3px,rgba(0,0,0,0.2)_0px_-3px_0px_inset] transition-all duration-300 fixed border-l border-[#E0E0E0] top-16 bottom-0 flex flex-col bg-[#F8F9FA] w-100 z-2',
				aiChatOpen ? 'left-0 opacity-100' : '-left-full opacity-0'
			) }
		>
			<div className='flex shrink-0 items-center gap-1 min-w-75 py-2.5 pr-3 pl-4 border-b border-[#E3E7EC] bg-white'>
				<span className='flex items-center gap-2 mr-auto font-semibold text-[1rem]'>EASYProcess AI</span>
				<button onClick={ () => {
					fetch( `/api/deleteChat/${ threadId }`, {
						method: 'POST'
					} )
						.then( () => {
							setMessages( [ initialMessage ] );
						} )
						.catch( noop );
				} } type='button' className='cursor-pointer inline-flex items-center justify-center w-8.5 h-8.5 rounded-lg text-[#6B7864] bg-transparent hover:bg-[#EEF1F4] hover:text-[#212529]'>
					<span className='material-symbols-outlined'>delete_sweep</span>
				</button>
				<button onClick={ closeAIChat } type='button' className='cursor-pointer inline-flex items-center justify-center w-8.5 h-8.5 rounded-lg text-[#6B7864] bg-transparent hover:bg-[#EEF1F4] hover:text-[#212529]'>
					<span className='material-symbols-outlined'>close</span>
				</button>
			</div>
			<div
				ref={ chatBodyRef }
				onScroll={ handleScroll }
				className='grow overflow-y-auto'
			>
				{ messages.map( ( message ) => (
					<Message
						key={ message.id }
						{ ...message }
					>
						<Parts parts={ message.parts } />
					</Message>
				) ) }
				{ status === 'submitted' && (
					<Message id='submitted' role='assistant'>
						<TypingIndicator />
					</Message>
				) }
			</div>
			<form
				className='py-3.5 px-4 border-t border-[#E0E0E0]'
				onSubmit={ ( event ) => {
					event.preventDefault();
					void form.handleSubmit();
				} }
			>
				<form.Field name='message'>
					{ ( field ) => (
						<Textbox
							ref={ ref }
							className='w-full'
							placeholder='Ask AI...'
							name='message'
							required
							value={ field.state.value }
							onChange={ ( { target: { value } } ) => field.handleChange( value ) }
						/>
					) }
				</form.Field>
			</form>
		</div>
	);

}

export default AIChat;