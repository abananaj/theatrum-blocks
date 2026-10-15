<?php

if ( ! defined('ABSPATH')) {
    exit;
}

/**
 * Drop a tab with `hideIfNoResults` when its Query Loop found nothing and its "no results" area is only a one-line message.
 *
 * @param string $block_content Rendered tab.
 * @param array  $block         Parsed block.
 * @return string
 */
function theatrum_tab_hide_if_no_results($block_content, $block) {
    if (empty($block['attrs']['hideIfNoResults'])) {
        return $block_content;
    }

    // core/post-template renders '' when its query is empty, so its wrapper class only appears when there are results.
    if (false === strpos($block_content, 'wp-block-query') || false !== strpos($block_content, 'wp-block-post-template')) {
        return $block_content;
    }

    $no_results = theatrum_tab_find_block($block['innerBlocks'] ?? array(), 'core/query-no-results');
    if ( ! $no_results) {
        return '';
    }

    $inner = array_values(array_filter($no_results['innerBlocks'], function ($inner_block) {
        return ! empty($inner_block['blockName']);
    }));

    // More than a single paragraph (e.g. headings + lists) is authored content worth keeping the tab for.
    if (count($inner) > 1 || (1 === count($inner) && 'core/paragraph' !== $inner[0]['blockName'])) {
        return $block_content;
    }

    return '';
}
add_filter('render_block_theatrum/tab', 'theatrum_tab_hide_if_no_results', 10, 2);

/**
 * Depth-first search for the first block of a given name.
 *
 * @param array  $blocks Parsed blocks.
 * @param string $name   Block name.
 * @return array|null
 */
function theatrum_tab_find_block($blocks, $name) {
    foreach ($blocks as $inner_block) {
        if ($name === $inner_block['blockName']) {
            return $inner_block;
        }
        $found = theatrum_tab_find_block($inner_block['innerBlocks'] ?? array(), $name);
        if ($found) {
            return $found;
        }
    }

    return null;
}

/**
 * Mark a tab group that rendered only one tab (the rest dropped by visibility filters) so style.scss can hide its lone header.
 *
 * @param string $block_content Rendered tab group.
 * @return string
 */
function theatrum_tabs_mark_single($block_content) {
    // Nested tab groups would over-count, which errs toward keeping headers.
    if (1 !== substr_count($block_content, 'ct-tab__header')) {
        return $block_content;
    }

    $processor = new WP_HTML_Tag_Processor($block_content);
    if ($processor->next_tag()) {
        $processor->add_class('is-single-tab');
    }

    return $processor->get_updated_html();
}
add_filter('render_block_theatrum/tabs', 'theatrum_tabs_mark_single');
