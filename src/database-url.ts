export function getDatabaseUrl() {
	const { DATABASE_URL } = process.env;

	if ( !DATABASE_URL ) throw new Error( 'DATABASE_URL is required' );

	return DATABASE_URL;
}