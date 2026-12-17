import { defineAgent, type GeneratedImage } from '@tanstack/ai';
import { openaiImage } from '@tanstack/ai-openai';
import * as z from 'zod';

async function saveImage( { b64Json }: GeneratedImage, id: string ) {

	const { writeFile } = await import( 'fs/promises' );
	const path = await import( 'path' );
	const ROOT_DIR = path.resolve(
		process.cwd(),
		`${ process.env.BASE_PATH ?? `public/generated-images` }`
	);
    if ( !b64Json ) throw new Error( 'Failed to generate image!' );
    await writeFile( `${ ROOT_DIR }/${ id }.png`, Buffer.from( b64Json, 'base64' ) );
	return `/generated-images/${ id }.png`;

}

export const imageGenerator = defineAgent( {
	name: 'imageGenerator',
	description: 'Generates images based on prompts',
	inputSchema: z.object( {
		prompt: z.string(),
		baseImageId: z.string().optional().describe( 'ID of a previous image to revise' )
	} ),
	run: async ( { generateImage, input: { prompt, baseImageId } } ) => {

		const { images: [ img ], id: imageId } = await generateImage( {
			adapter: openaiImage( 'gpt-image-2.5-flare' ),
			threadId: 'image-agent',
			size: '1024x1024',
			prompt: baseImageId ? [ {
				type: 'text', content: prompt
			}, {
				type: 'image', source: {
					type: 'url', value: ''
				}
			} ] : prompt
		} );
		const url = await saveImage( img, imageId );
		return { imageId, url };

	}
	// run: ( { chat, input: { task }, forward } ) => chat( {
	// 	adapter: openaiText( 'gpt-5' ),
	// 	systemPrompts: [
	// 		'You make images with generate_image.  To revise, call it again with baseImageId set to the latest imageId and a prompt describing only the change.',
	// 	],
	// 	messages: [ {
	// 		role: 'user',
	// 		content: task
	// 	} ],
	// 	tools: [ generateImageTool ],
	// 	...forward
	// } )
} );