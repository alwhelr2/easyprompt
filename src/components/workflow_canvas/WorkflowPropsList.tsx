import type { Workflows } from '#/generated/prisma/browser';
import type { Option } from '#/types/controls';
import clsx from 'clsx';
import { useState, type Dispatch, type HTMLInputTypeAttribute, type SetStateAction } from 'react';

type ControlType = 'Textbox' | 'Dropdown' | 'Numeric';

type PropsItemsPropsBase = {
	title: string;
	readOnly?: boolean;
};

type PropsItemsPropsControl = {
	controlType: 'Textbox';
	value?: string | null;
} | {
	controlType: 'Numeric';
	value?: number | null;
} | {
	controlType: 'Dropdown';
	value?: string | null;
	dropdownOptions?: Option[];
};

type PropsItemsProps = PropsItemsPropsBase & PropsItemsPropsControl;

const InputControlType: Record< Exclude< ControlType, 'Dropdown' >, HTMLInputTypeAttribute > = {
	'Numeric': 'number',
	'Textbox': 'text'
};

const PropsItem = ( propsItems: PropsItemsProps ) => {

	const {
		title,
		value,
		readOnly = false,
		controlType
	} = propsItems;

	return (
		<label className='relative flex flex-col-reverse mt-1'>
			{ ( controlType === 'Numeric' || controlType === 'Textbox' ) && (
				<input
					className={ clsx( readOnly && 'text-[#999] border-dotted', 'border-b border-[#AAA] px-1 pb-0.75 h-10' ) }
					name={ title }
					defaultValue={ value ?? undefined }
					type={ InputControlType[ controlType ] }
				/>
			) }
			{ controlType === 'Dropdown' && (
				<select
					name={ title }
					className={ clsx( readOnly && 'text-[#999] border-dotted', 'border-b border-[#AAA] px-1 pb-0.75 h-10' ) }
					defaultValue={ value ?? undefined }
				>
					{ propsItems.dropdownOptions?.map( ( { label, value } ) => (
						<option key={ value } value={ value }>{ label }</option>
					) ) }
				</select>
			) }
			<span className='text-gray text-xs p-0.75'>{ title }</span>
		</label>
	);

};

const PROPS_TABS = [ 'Properties', 'Field Action', 'Mini Map' ] as const;
type PropsTab = ( typeof PROPS_TABS )[ number ];

type PropsTabProps = {
	tab: PropsTab;
	currentTab: PropsTab;
	setTab: Dispatch< SetStateAction< PropsTab > >;
};

const PropsTab = ( {
	tab,
	currentTab,
	setTab
}: PropsTabProps ) => {

	return (
		<span
			onClick={ () => setTab( tab ) }
			className={ clsx( currentTab === tab && 'bg-[#FCCE99]', 'hover:bg-[#FCCE9966] border-r border-[#BFBFBF] grow h-full flex justify-center items-center cursor-pointer transition-colors duration-100 font-bold' ) }
		>{ tab }</span>
	);

};

type WorkflowPropsListProps = Partial< Workflows >;

function WorkflowPropsList( {
	workflowId,
	workflowName,
	workflowDescription,
	autoAttendant
}: WorkflowPropsListProps ) {

	const [ tab, setTab ] = useState< PropsTab >( 'Properties' );

	return (
		<div className='w-62.5 border flex flex-col'>
			<div className='grow'>
				{ tab === 'Properties' && (
					<>
						<PropsItem
							controlType='Textbox'
							title='ID'
							value={ workflowId }
							readOnly
						/>
						<PropsItem
							controlType='Textbox'
							title='Name'
							value={ workflowName }
							readOnly
						/>
						<PropsItem
							controlType='Textbox'
							title='Description'
							value={ workflowDescription }
						/>
						<PropsItem
							controlType='Dropdown'
							title='AutoAttendant'
							value={ autoAttendant }
							dropdownOptions={ [ {
								label: 'System',
								value: 'False'
							}, {
								label: 'AutoAttendant',
								value: 'True'
							} ] }
						/>
						<PropsItem
							controlType='Numeric'
							title='Width'
							value={ 0 }
						/>
						<PropsItem
							controlType='Numeric'
							title='Height'
							value={ 0 }
						/>
					</>
				) }
			</div>
			<div className='flex justify-center items-center overflow-auto border-t border-[#BFBFBF]'>
				{ PROPS_TABS.map( ( propsTab ) => (
					<PropsTab
						key={ propsTab }
						tab={ propsTab }
						currentTab={ tab }
						setTab={ setTab }
					/>
				) ) }
			</div>
		</div>
	);

};

export default WorkflowPropsList;