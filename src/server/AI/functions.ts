import { generateImage, type GeneratedImage } from '@tanstack/ai';
import { openaiImage } from '@tanstack/ai-openai';
import { generateImageToolDef } from './tools';

// export const genImage = generateImageToolDef.server( async ( { prompt } ) => {
// 	const { writeFile } = await import( 'fs/promises' );
// 	const path = await import( 'path' );
// 	const ROOT_DIR = path.resolve(
// 		process.cwd(),
// 		`${ process.env.BASE_PATH ?? `public/generated-images` }`
// 	);
// 	const result = await generateImage( {
// 		adapter: openaiImage( 'gpt-image-2.5-flare' ),
// 		threadId: 'generateImage',
// 		size: '1024x1024',
// 		prompt
// 	} );
// 	const { images: [ { b64Json } ], id } = result;
// 	if ( !b64Json ) throw new Error( 'Failed to generate image!' );
// 	await writeFile( `${ ROOT_DIR }/${ id }.png`, Buffer.from( b64Json, 'base64' ) );
// 	return `/generated-images/${ id }.png`;
// } )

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

export const generateImageTool = generateImageToolDef.server( async ( { prompt, baseImageId } ) => {
	try {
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
	} catch ( error ) {
		return {
			error: error instanceof Error ? error.message : 'Image generation failed'
		};
	}
} );