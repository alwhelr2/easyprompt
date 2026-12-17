import clsx from 'clsx';
import {
	Ban,
	CircleStop,
	Menu,
	NotepadText,
	Pencil,
	Play,
	Search,
	Settings,
	Sheet,
	SquareArrowOutUpRight,
	SquarePen,
	Trash2,
	Users
} from 'lucide-react';
import type { MouseEventHandler } from 'react';

type IconType = 'Delete' | 'Search' | 'Play' | 'Stop' | 'Settings' | 'Notes' | 'Edit' | 'AltEdit' | 'Table' | 'Hamburger' | 'Open' | 'Users' | 'Cancel';

type IconProps = {
	type: IconType;
	className?: string;
	size?: number;
	onClick?: MouseEventHandler< SVGSVGElement >;
};

const Icon = ( { type, className, ...props }: IconProps ) => {

	const cName = clsx( className, type === 'Delete' && 'stroke-red-700' );

	switch ( type ) {
		case 'Delete':
			return <Trash2 { ...props } className={ cName } />;
		case 'Search':
			return <Search { ...props } className={ cName } />;
		case 'Play':
			return <Play { ...props } className={ cName } />;
		case 'Stop':
			return <CircleStop { ...props } className={ cName } />;
		case 'Settings':
			return <Settings { ...props } className={ cName } />;
		case 'Notes':
			return <NotepadText { ...props } className={ cName } />;
		case 'Edit':
			return <Pencil { ...props } className={ cName } />;
		case 'AltEdit':
			return <SquarePen { ...props } className={ cName } />;
		case 'Table':
			return <Sheet { ...props } className={ cName } />;
		case 'Hamburger':
			return <Menu { ...props } className={ cName } />;
		case 'Open':
			return <SquareArrowOutUpRight { ...props } className={ cName } />;
		case 'Users':
			return <Users { ...props } className={ cName } />;
		case 'Cancel':
			return <Ban { ...props } className={ cName } />;
		default:
			return undefined;
	}

};

export default Icon;