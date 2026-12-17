import { mergeRefs } from '#/utilities/misc';
import clsx from 'clsx';
import {
	useEffect,
	type FC,
	type PropsWithChildren,
	type RefObject,
	useRef,
	useState
} from 'react';

type CollapseProps = {
	open: boolean;
	dimension?: 'width' | 'height';
	ref?: RefObject< HTMLDivElement | null >;
	expandSize?: number;
	animationEnd?: ( event: TransitionEvent ) => void;
	menuVisibleClassName?: string;
} & React.HTMLAttributes< HTMLDivElement >;

const Collapse: FC< PropsWithChildren< CollapseProps > > = ( {
	children,
	menuVisibleClassName,
	open,
	dimension = 'height',
	className,
	ref,
	expandSize,
	animationEnd,
	...props
} ) => {

	const height = dimension === 'height';
	const ref2 = useRef< HTMLDivElement | null >( null );
	const [ menuVisible, setMenuVisible ] = useState( open );

	useEffect( () => {
		if ( open ) setMenuVisible( open );
	}, [ open ] );

	useEffect( () => {
		const el = ref2.current;
		if ( !el ) return;

		const propName = height ? 'max-height' : 'max-width';
		const handleEnd = ( event: TransitionEvent ) => {
			if ( event.propertyName !== propName ) return;

			if ( open ) {
				if ( height ) el.style.maxHeight = 'none';
				else el.style.maxWidth = 'none';
			} else {
				el.style.display = 'none';
				// el.style.visibility = 'hidden';
				setMenuVisible( false );
			}

			animationEnd?.( event );
		};

		el.addEventListener( 'transitionend', handleEnd );

		return () => el.removeEventListener( 'transitionend', handleEnd );
	}, [ open, animationEnd, height ] );

	useEffect( () => {
		const el = ref2.current;
		if ( !el ) return;

		if ( open ) {
			if ( height ) el.style.maxHeight = '0';
			else el.style.maxWidth = '0';
			el.style.display = 'block';
			// el.style.visibility = 'visible';
			requestAnimationFrame( () => {
				if ( height ) el.style.maxHeight = `${ expandSize ?? el.scrollHeight }px`;
				else el.style.maxWidth = `${ expandSize ?? el.scrollWidth }px`;
			} );
		} else {
			if ( height ) el.style.maxHeight = `${ expandSize ?? el.scrollHeight }px`;
			else el.style.maxWidth = `${ expandSize ?? el.scrollWidth }px`;

			void el.offsetHeight;
			if ( height ) el.style.maxHeight = '0';
			else el.style.maxWidth = '0';
		}
	}, [ open, height ] );

	useEffect( () => {
		const el = ref2?.current;
		if ( !el ) return;

		// el.style.visibility = open ? 'visible' : 'hidden';
		el.style.display = open ? 'block' : 'none';
		if ( expandSize ) {
			if ( height ) el.style.height = `${ expandSize }px`;
			else el.style.width = `${ expandSize }px`;
		}
	}, [] );

	return (
		<div
			ref={ mergeRefs( ref ?? undefined, ref2 ) }
			className={ clsx(
				'overflow-hidden duration-300 ease-in-out',
				height ? 'transition-[max-height] max-h-0' : 'transition-[max-width] max-w-0',
				className,
				menuVisible && menuVisibleClassName
			) }
			{ ...props }
		>
			{ children }
		</div>
	);

};

export default Collapse;