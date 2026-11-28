/**
 * Vitest config of `wp-scripts test-unit-js`.
 */
import { defineConfig } from 'vitest/config';

export default defineConfig( {
	test: {
		environment: 'node',
		include: [ 'src/**/test/*.test.js' ],
		// The variation is registered once, on import: keep that call for every test.
		clearMocks: false,
	},
} );
