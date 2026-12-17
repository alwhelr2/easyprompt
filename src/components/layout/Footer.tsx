import { Link } from '@tanstack/react-router';

function Footer() {

	return (
		<footer className='px-2 py-4 bg-eerie-black text-white text-sm group-has-[.canvas]:hidden'>
			Powered by <Link to='.'>EASYProcess™</Link> © 2026 K-Rise Systems.{ ' ' }
			<span className='max-sm:hidden'>
				All rights reserved. <a href='Privacy'>Privacy</a> | <a href='Terms'>Terms</a>
			</span>
		</footer>
	);

}

export default Footer;