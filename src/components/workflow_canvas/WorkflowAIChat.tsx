import { MessageSchema } from '#/schemas/ai';
import { workflowSchema, type Workflow } from '#/server/AI/schemas';
import type { StructuredOutputCompleteEvent, UIMessage } from '@tanstack/ai';
import { fetchServerSentEvents } from '@tanstack/ai-client';
import { createChatHook } from '@tanstack/ai-react/ui';
import { useForm } from '@tanstack/react-form';
import { noop } from '@tanstack/react-query';
import clsx from 'clsx';
import { useRef, useEffect, useCallback, type PropsWithChildren, type RefObject } from 'react';
import Textbox from '../controls/Textbox';
import { useEASYProcessStore } from '#/stores/easyprocess';
import { useShallow } from 'zustand/react/shallow';
import WorkflowCanvas from './WorkflowCanvas';

const TypingIndicator = () => (
	<div className='flex items-center h-4.5'>
		<div className='animate-typing [animation-delay:200ms] bg-[#A7B3BF] rounded-full h-2 align-middle w-2 mr-1' />
		<div className='animate-typing [animation-delay:300ms] bg-[#A7B3BF] rounded-full h-2 align-middle w-2 mr-1' />
		<div className='animate-typing [animation-delay:400ms] bg-[#A7B3BF] rounded-full h-2 align-middle w-2' />
	</div>
);

const Message = ( { children, role }: PropsWithChildren< { role: 'system' | 'user' | 'assistant' | 'activity' } > ) => (
	<div className={ clsx( `py-2 px-4 m-4 max-w-2/3 w-fit shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden text-ellipsis rounded-t-[14px] border border-[#E3E7EC]`, role === 'user' ? 'ml-auto bg-cyan text-white rounded-bl-[14px]' : 'bg-white rounded-br-[14px]' ) }>
		{ children }
	</div>
);

const initialMessage = {
	id: `welcome-message`,
	parts: [ {
		type: 'text',
		content: `Hi!  I'm the EASYProcess AI.  How can I help you?`
	} ],
	role: 'assistant'
} satisfies UIMessage;

type WorkflowAIProps = {
	setWorkflowState: ( workflowState: Workflow ) => void;
	width: CSSStyleProperties[ 'width' ];
	chatRef: RefObject< HTMLDivElement | null >;
};

function WorkflowAIChat( { setWorkflowState, width, chatRef }: WorkflowAIProps ) {

	const { aiChatOpen, closeAIChat, user } = useEASYProcessStore( useShallow( ( { aiChatOpen, closeAIChat, user } ) => ( { aiChatOpen, closeAIChat, user } ) ) );
	const threadId = `${ user?.userId ?? 'EP' }-support-chat`;
	const shouldAutoScroll = useRef( true );
	const chatBodyRef = useRef< HTMLDivElement >( null );
	const { useAppChat, useChatContext } = createChatHook( {
		options: {
			connection: fetchServerSentEvents( '/api/workflowNoCodeAI' ),
			persistence: true,
			outputSchema: workflowSchema,
			onChunk( chunk: StructuredOutputCompleteEvent< Workflow > ) {
				if ( chunk.type === 'CUSTOM' && chunk.name === 'structured-output.complete' )
					setWorkflowState( chunk.value.object );
			}
		},
		components: {
			layout: ( { Messages } ) => {
				
				const { status, setMessages } = useChatContext();

				return (
					<>
						<div className='flex shrink-0 items-center gap-1 min-w-75 py-2.5 pr-3 pl-4 border-b border-[#E3E7EC] bg-white'>
							<span className='flex items-center gap-2 mr-auto font-semibold text-[1rem]'>EASYProcess AI</span>
							<button onClick={ () => {
								void fetch( `/api/deleteChat/${ threadId }`, { method: 'POST' } )
									.then( () => setMessages( [ initialMessage ] ) )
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
							<Messages />
							{ status === 'submitted' && (
								<Message role='assistant'>
									<TypingIndicator />
								</Message>
							) }
						</div>
					</>
				);

			},
			message: ( { message: { role, parts }, Parts } ) => (
				<Message role={ role }>
					{ parts.length === 0 || ( parts.length === 1 && parts[ 0 ].type === 'thinking' ) ? <TypingIndicator /> : <Parts /> }
				</Message>
			)
		},
		partsComponents: {
			text: ( { part: { content } } ) => <p>{ content }</p>,
			structuredOutput: ( { part: { data, partial } } ) => (
				<div
					style={ { width: '365px', height: '365px' } }
				>
					<WorkflowCanvas
						statusPaths={ ( data?.statusPaths ?? partial?.statusPaths ?? [] ).map( ( statusPath ) => ( {
							fromStatus: statusPath.fromStatus ?? 'FCO-100000101',
							toStatus: statusPath.toStatus ?? 'FCO-100000101',
							breakPoints: statusPath.breakPoints ?? '',
							fromSide: statusPath.fromSide ?? 0,
							toSide: statusPath.toSide ?? 0,
							id: statusPath.id ?? 0,
							name: statusPath.name ?? ''
						} ) ) }
						statuses={ ( data?.statuses ?? partial?.statuses ?? [] ).map( ( status ) => ( {
							statusId: status.statusId ?? 'FCO-100000101',
							statusName: status.statusName ?? 'EP_Status',
							statusType: status.statusType ?? 'FormStatus',
							xPos: status.xPos ?? 0,
							yPos: status.yPos ?? 0
						} ) ) }
						statusActions={ ( data?.statusActions ?? partial?.statusActions ?? [] ).map( ( statusAction ) => ( {
							action: statusAction.action ?? '',
							statusId: statusAction.statusId ?? ''
						} ) ) }
					/>
				</div>
			),
			fallback: () => null
		}
	} );

	const chat = useAppChat( {
		threadId,
		initialMessages: [ initialMessage ]
	} );
	const previousMessages = useRef( chat.messages );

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
			( prevMessages.length + 1 === chat.messages.length && chat.messages[ chat.messages.length - 1 ].role === 'user' ) || shouldAutoScroll.current
		) )
			chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;

		previousMessages.current = chat.messages;

	}, [ chat.messages ] );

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
			void chat.sendMessage( message );
		}
	} );
	
	const ref = useCallback( ( node: HTMLInputElement | null ) => {
		if ( aiChatOpen )
			node?.focus();
	}, [ aiChatOpen ] );

	return (
		<main
			ref={ chatRef }
			className='[box-shadow:rgba(0,0,0,0.4)_0px_2px_4px,rgba(0,0,0,0.3)_0px_7px_13px_-3px,rgba(0,0,0,0.2)_0px_-3px_0px_inset] border-l shrink-0 border-[#E0E0E0] flex flex-col bg-[#F8F9FA]'
			style={ { width } }
		>
			<chat.AppChat />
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
		</main>
	);

}

export default WorkflowAIChat;