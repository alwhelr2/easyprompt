import type { HTMLAttributes } from 'react';

type LoadingProps = HTMLAttributes< HTMLImageElement >;

function Loading( { ...props }: LoadingProps ) {

	return <img { ...props } src='/EP_Loading.gif' />;

}

export default Loading;