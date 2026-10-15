/**
 * External dependencies
 */
import clsx from 'clsx';

/**
 * WordPress dependencies
 */
import {
	InspectorControls,
	useBlockProps,
	useInnerBlocksProps,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

const TEMPLATE = [ [ 'theatrum/tab-heading' ], [ 'theatrum/tab-content' ] ];

// No click JS in the editor, so "active tab" derives from block-editor selection instead — like
// core/accordion: active if selected or containing the selection; if nothing in the group is
// selected, the first tab defaults active to match view.js's activate(0) on load.
function useIsActiveTab( clientId, isSelected ) {
	return useSelect(
		( select ) => {
			const {
				hasSelectedInnerBlock,
				getBlockRootClientId,
				getBlockOrder,
			} = select( blockEditorStore );

			if ( isSelected || hasSelectedInnerBlock( clientId, true ) ) {
				return true;
			}

			const parentClientId = getBlockRootClientId( clientId );

			if ( hasSelectedInnerBlock( parentClientId, true ) ) {
				return false;
			}

			return getBlockOrder( parentClientId )[ 0 ] === clientId;
		},
		[ clientId, isSelected ]
	);
}

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	isSelected,
} ) {
	const { hideIfNoResults } = attributes;
	const isActive = useIsActiveTab( clientId, isSelected );

	const blockProps = useBlockProps( {
		className: clsx( 'ct-tab', { 'is-active': isActive } ),
	} );
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		template: TEMPLATE,
		templateLock: 'all',
	} );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Visibility', 'theatrum-blocks' ) }>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Hide when its Query Loop has no results',
							'theatrum-blocks'
						) }
						help={ __(
							'Hidden on the site when the Query Loop finds nothing and its "No results" area is just a one-line message. Always shown in the editor.',
							'theatrum-blocks'
						) }
						checked={ !! hideIfNoResults }
						onChange={ ( value ) =>
							setAttributes( { hideIfNoResults: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...innerBlocksProps } />
		</>
	);
}
