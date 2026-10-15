const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );
const path = require( 'path' );

// Extra standalone scripts (not blocks) to include in the script build. Editor-side, except
// accordion-icon-view, which is the Icon Accordion's front-end enhancement.
const extraEntries = {
	'accordion-icon': path.resolve( __dirname, 'src/accordion-icon/index.js' ),
	'accordion-icon-view': path.resolve(
		__dirname,
		'src/accordion-icon/view.js'
	),
	'featured-image-focal-point': path.resolve(
		__dirname,
		'src/featured-image-focal-point/index.js'
	),
	'meta-variations': path.resolve( __dirname, 'src/meta-variations.js' ),
	'style-book': path.resolve( __dirname, 'src/style-book.js' ),
	'block-color': path.resolve( __dirname, 'src/block-color.js' ),
	formats: path.resolve( __dirname, 'src/formats/index.js' ),
	'format-controls': path.resolve( __dirname, 'src/format-controls.js' ),
	'rich-text-formats': path.resolve(
		__dirname,
		'src/rich-text-formats/index.js'
	),
};

function withExtraEntries( config ) {
	const original = config.entry;
	return {
		...config,
		entry: async () => {
			const resolved =
				typeof original === 'function' ? await original() : original;
			return { ...resolved, ...extraEntries };
		},
	};
}

// With --experimental-modules, defaultConfig is [scriptConfig, moduleConfig].
// We only add the extras to scriptConfig (index 0); moduleConfig handles ES modules.
if ( Array.isArray( defaultConfig ) ) {
	module.exports = [
		withExtraEntries( defaultConfig[ 0 ] ),
		defaultConfig[ 1 ],
	];
} else {
	module.exports = withExtraEntries( defaultConfig );
}
