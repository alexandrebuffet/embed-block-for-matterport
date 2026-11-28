/**
 * External dependencies
 */
import { describe, expect, it, vi } from 'vitest';

/**
 * WordPress dependencies
 */
import { registerBlockVariation } from '@wordpress/blocks';
import { applyFilters } from '@wordpress/hooks';

/**
 * Internal dependencies
 */
import '..';

// A global of the editor (wp.blocks), not a dependency of the plugin.
vi.mock( '@wordpress/blocks', () => ( { registerBlockVariation: vi.fn() } ) );
// The icon is JSX, which Vite does not parse in .js files.
vi.mock( '../../../../icons', () => ( { embedMatterportIcon: 'icon' } ) );

const getVariation = () => {
	const [ blockName, variation ] = registerBlockVariation.mock.calls[ 0 ];
	expect( blockName ).toBe( 'core/embed' );
	return variation;
};

// What core's findMoreSuitableBlock() does with the patterns of a variation.
const matches = ( url ) =>
	getVariation().patterns.some( ( pattern ) => url.match( pattern ) );

const parse = ( attributes, name = 'core/embed' ) =>
	applyFilters( 'blocks.getBlockAttributes', attributes, { name } );

describe( 'Matterport embed variation', () => {
	it( 'is responsive and previewable, like core variations', () => {
		expect( getVariation().attributes ).toEqual( {
			providerNameSlug: 'matterport',
			responsive: true,
		} );
	} );

	it.each( [
		'https://my.matterport.com/show/?m=z3vnVcTYEAW',
		'http://my.matterport.com/show/?m=z3vnVcTYEAW',
		'https://www.my.matterport.com/show/?m=z3vnVcTYEAW',
		'https://my.matterport.com/show/?m=z3vnVcTYEAW&play=1',
		'HTTPS://MY.MATTERPORT.COM/show/?m=z3vnVcTYEAW',
	] )( 'matches %s', ( url ) => {
		expect( matches( url ) ).toBe( true );
	} );

	it.each( [
		'https://matterport.com/discover',
		'https://my.matterport.com/show?m=z3vnVcTYEAW',
		'https://my.matterport.com/models/z3vnVcTYEAW',
		'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
		'https://example.com/?u=https://my.matterport.com/show/?m=x',
	] )( 'does not match %s', ( url ) => {
		expect( matches( url ) ).toBe( false );
	} );
} );

describe( 'blocks.getBlockAttributes filter', () => {
	it( 'makes Matterport embeds saved before 1.4.0 responsive', () => {
		expect(
			parse( { providerNameSlug: 'matterport', responsive: false } )
		).toEqual( { providerNameSlug: 'matterport', responsive: true } );
	} );

	it( 'keeps the other attributes, such as allowResponsive', () => {
		const attributes = {
			providerNameSlug: 'matterport',
			allowResponsive: false,
			className: 'wp-embed-aspect-16-9 wp-has-aspect-ratio',
		};
		expect( parse( attributes ) ).toEqual( {
			...attributes,
			responsive: true,
		} );
	} );

	it.each( [
		[ 'another provider', { providerNameSlug: 'youtube' }, 'core/embed' ],
		[ 'another block', { providerNameSlug: 'matterport' }, 'core/image' ],
		[
			'an already responsive block',
			{ providerNameSlug: 'matterport', responsive: true },
			'core/embed',
		],
	] )( 'leaves %s untouched', ( label, attributes, name ) => {
		expect( parse( attributes, name ) ).toBe( attributes );
	} );
} );
