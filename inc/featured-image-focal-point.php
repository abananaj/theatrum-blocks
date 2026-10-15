<?php

if ( ! defined('ABSPATH')) {
    exit;
}

/**
 * Server-side counterpart to src/featured-image-focal-point/: registers the ctFocalPoint attribute on core/post-featured-image and writes it onto the rendered <figure> as the --ct-focal-point var that the block stylesheet turns into the <img>'s object-position. The script/stylesheet enqueues live in theatrum-blocks.php (plugins_url() must be called from the plugin root).
 */

/**
 * @param array $metadata Block metadata.
 * @return array
 */
function theatrum_featured_image_focal_point_attribute($metadata) {
    if ('core/post-featured-image' === ($metadata['name'] ?? '')) {
        $metadata['attributes']['ctFocalPoint'] = array('type' => 'object');
    }
    return $metadata;
}
add_filter('block_type_metadata', 'theatrum_featured_image_focal_point_attribute');

/**
 * @param string $block_content Rendered block HTML.
 * @param array  $block         Parsed block array.
 * @return string
 */
function theatrum_featured_image_focal_point_render($block_content, $block) {
    $focal_point = $block['attrs']['ctFocalPoint'] ?? null;
    if ( ! is_array($focal_point) || ! isset($focal_point['x'], $focal_point['y']) || '' === trim((string) $block_content)) {
        return $block_content;
    }

    $x = round(max(0, min(1, (float) $focal_point['x'])) * 100);
    $y = round(max(0, min(1, (float) $focal_point['y'])) * 100);

    $processor = new WP_HTML_Tag_Processor($block_content);
    if ( ! $processor->next_tag('figure')) {
        return $block_content;
    }

    $existing_style = rtrim((string) $processor->get_attribute('style'), '; ');
    $processor->set_attribute('style', ('' === $existing_style ? '' : $existing_style . ';') . "--ct-focal-point:{$x}% {$y}%;");
    $processor->add_class('has-ct-focal-point');

    return $processor->get_updated_html();
}
add_filter('render_block_core/post-featured-image', 'theatrum_featured_image_focal_point_render', 10, 2);
