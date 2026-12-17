import { CKEditor } from '@ckeditor/ckeditor5-react';
import { ClientOnly } from '@tanstack/react-router';
import {
	ClassicEditor,
	Essentials,
	Paragraph,
	Bold,
	Italic,
	AccessibilityHelp,
	BlockQuote,
	GeneralHtmlSupport,
	Heading,
	HorizontalLine,
	ImageBlock,
	ImageInsertViaUrl,
	ImageToolbar,
	Indent,
	IndentBlock,
	Link,
	ListProperties,
	PasteFromOffice,
	RemoveFormat,
	SelectAll,
	SourceEditing,
	Strikethrough,
	Table,
	TableToolbar,
	Underline
} from 'ckeditor5';
import 'ckeditor5/ckeditor5.css';
import type { Ref } from 'react';

type EditorProps = {
	ref?: Ref< CKEditor< ClassicEditor > >;
};

function Editor( { ref }: EditorProps ) {

	return (
		<ClientOnly>
			<CKEditor
				ref={ ref }
				editor={ ClassicEditor }
				config={ {
					licenseKey: 'GPL',
					plugins: [
						AccessibilityHelp,
						Bold,
						BlockQuote,
						Essentials,
						GeneralHtmlSupport,
						Heading,
						HorizontalLine,
						ImageBlock,
						ImageInsertViaUrl,
						ImageToolbar,
						Indent,
						IndentBlock,
						Italic,
						Link,
						ListProperties,
						Paragraph,
						PasteFromOffice,
						RemoveFormat,
						SelectAll,
						SourceEditing,
						Strikethrough,
						Table,
						TableToolbar,
						Underline
					],
					toolbar: [
						'undo',
						'redo',
						'|',
						'link',
						'|',
						'insertImageViaUrl',
						'insertTable',
						'horizontalLine',
						'sourceEditing',
						'|',
						'bold',
						'italic',
						'strikethrough',
						'underline',
						'|',
						'removeformat',
						'|',
						'numberedList',
						'bulletedList',
						'|',
						'outdent',
						'indent',
						'|',
						'blockQuote',
						'|',
						'heading',
						'|',
						'accessibilityHelp'
					]
				} }
			/>
		</ClientOnly>
	);

}

export default Editor;