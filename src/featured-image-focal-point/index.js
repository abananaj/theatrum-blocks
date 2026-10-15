/**
 * Focal point for core/post-featured-image — the picker core gives the Cover block, which the Featured Image block lacks. Stored as `ctFocalPoint` ({ x, y }, 0–1), namespaced `ct*` like the format-controls attributes.
 *
 * The value is emitted as a `--ct-focal-point` custom property on the block's <figure> (here for the editor canvas, in inc/featured-image-focal-point.php for the front end), and style.scss turns that into the <img>'s object-position. A var on the wrapper rather than an inline style on the <img>, because neither filter can reach the <img> in the editor.
 *
 * The control is shown whether or not the block itself crops: theme CSS crops featured images on its own (page-header mobile crop, season poster cards), and the focal point should hold there too.
 *
 * Server-side counterpart: inc/featured-image-focal-point.php (attribute registration + render_block).
 */
import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { InspectorControls } from '@wordpress/block-editor';
import {
	FocalPointPicker,
	__experimentalToolsPanelItem as ToolsPanelItem,
} from '@wordpress/components';
import { useEntityProp, store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

import './style.scss';

const BLOCK_NAME = 'core/post-featured-image';
const DEFAULT_FOCAL_POINT = { x: 0.5, y: 0.5 };

function toPosition( { x, y } ) {
	return `${ Math.round( x * 100 ) }% ${ Math.round( y * 100 ) }%`;
}

addFilter(
	'blocks.registerBlockType',
	'theatrum-blocks/featured-image-focal-point/attributes',
	( settings, name ) => {
		if ( BLOCK_NAME !== name ) {
			return settings;
		}
		return {
			...settings,
			attributes: {
				...settings.attributes,
				ctFocalPoint: { type: 'object' },
			},
		};
	}
);

/**
 * The picker's preview image: this post's featured image, same lookup core's edit.js does. Blank when there is no post in context (a template in the Site Editor) — the picker still works on its grid.
 *
 * @param {Object} context Block context (postId, postType).
 * @return {string|undefined} Image URL.
 */
function useFeaturedImageUrl( { postId, postType } ) {
	const [ featuredImage ] = useEntityProp(
		'postType',
		postType,
		'featured_media',
		postId
	);
	return useSelect(
		( select ) =>
			featuredImage
				? select( coreStore ).getMedia( featuredImage, {
						context: 'view',
				  } )?.source_url
				: undefined,
		[ featuredImage ]
	);
}

function FocalPointControl( { attributes, setAttributes, clientId, context } ) {
	const url = useFeaturedImageUrl( context );
	const { ctFocalPoint } = attributes;

	return (
		<InspectorControls group="dimensions">
			<ToolsPanelItem
				panelId={ clientId }
				label={ __( 'Focal point', 'theatrum-blocks' ) }
				isShownByDefault
				hasValue={ () => !! ctFocalPoint }
				onDeselect={ () => setAttributes( { ctFocalPoint: undefined } ) }
				resetAllFilter={ ( newAttributes ) => ( {
					...newAttributes,
					ctFocalPoint: undefined,
				} ) }
			>
				<FocalPointPicker
					__nextHasNoMarginBottom
					label={ __( 'Focal point', 'theatrum-blocks' ) }
					help={ __(
						'Which part of the image stays in view wherever it is cropped.',
						'theatrum-blocks'
					) }
					url={ url }
					value={ ctFocalPoint || DEFAULT_FOCAL_POINT }
					onChange={ ( value ) =>
						setAttributes( { ctFocalPoint: value } )
					}
				/>
			</ToolsPanelItem>
		</InspectorControls>
	);
}

addFilter(
	'editor.BlockEdit',
	'theatrum-blocks/featured-image-focal-point/controls',
	createHigherOrderComponent(
		( BlockEdit ) => ( props ) => {
			if ( BLOCK_NAME !== props.name ) {
				return <BlockEdit { ...props } />;
			}
			return (
				<>
					<BlockEdit { ...props } />
					{ props.isSelected && <FocalPointControl { ...props } /> }
				</>
			);
		},
		'withFeaturedImageFocalPointControls'
	)
);

addFilter(
	'editor.BlockListBlock',
	'theatrum-blocks/featured-image-focal-point/canvas',
	createHigherOrderComponent(
		( BlockListBlock ) => ( props ) => {
			const { ctFocalPoint } = props.attributes;
			if ( BLOCK_NAME !== props.name || ! ctFocalPoint ) {
				return <BlockListBlock { ...props } />;
			}
			const wrapperProps = props.wrapperProps || {};
			return (
				<BlockListBlock
					{ ...props }
					wrapperProps={ {
						...wrapperProps,
						className: [ wrapperProps.className, 'has-ct-focal-point' ]
							.filter( Boolean )
							.join( ' ' ),
						style: {
							...wrapperProps.style,
							'--ct-focal-point': toPosition( ctFocalPoint ),
						},
					} }
				/>
			);
		},
		'withFeaturedImageFocalPointCanvas'
	)
);
