/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { registerBlockVariation } from '@wordpress/blocks';
import { addFilter } from '@wordpress/hooks';

/**
 * Internal dependencies
 */
import { embedMatterportIcon } from '../../../icons';

registerBlockVariation( 'core/embed', {
	name: 'matterport',
	icon: embedMatterportIcon,
	title: __( 'Matterport Embed', 'embed-block-for-matterport' ),
	description: __(
		'Embed a Matterport model.',
		'embed-block-for-matterport'
	),
	attributes: {
		providerNameSlug: 'matterport',
		responsive: true,
	},
	// Same URLs as the oEmbed provider registered in PHP.
	patterns: [ /^https?:\/\/(www\.)?my\.matterport\.com\/show\/\?m=/i ],
	isActive: [ 'providerNameSlug' ],
} );

/**
 * Blocks saved before 1.4.0 have `responsive: false` (the old pattern never
 * matched), so core dropped their aspect-ratio classes. Flag them responsive
 * on parse and let core recompute the classes from the oEmbed preview.
 * Core keeps an existing ratio class and honours `allowResponsive: false`.
 */
addFilter(
	'blocks.getBlockAttributes',
	'embed-block-for-matterport/responsive',
	( attributes, blockType ) =>
		blockType.name === 'core/embed' &&
		attributes.providerNameSlug === 'matterport' &&
		! attributes.responsive
			? { ...attributes, responsive: true }
			: attributes
);
