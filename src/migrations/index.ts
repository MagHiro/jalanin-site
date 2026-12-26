import * as migration_20261120_235319_initial from './20261120_235319_initial';
import * as migration_20261121_000513_content_collections from './20261121_000513_content_collections';
import * as migration_20261121_001238_seo_and_media from './20261121_001238_seo_and_media';
import * as migration_20261121_003620_page_blocks from './20261121_003620_page_blocks';
import * as migration_20261121_005431_page_blocks_only from './20261121_005431_page_blocks_only';
import * as migration_20261121_011007_page_home from './20261121_011007_page_home';
import * as migration_20261121_011136_page_slug_unlock from './20261121_011136_page_slug_unlock';
import * as migration_20261121_015805_hero_and_header from './20261121_015805_hero_and_header';
import * as migration_20261121_020405_remove_quick_donate from './20261121_020405_remove_quick_donate';
import * as migration_20261121_022741_header_global from './20261121_022741_header_global';
import * as migration_20261121_024945_hero_rotating_images from './20261121_024945_hero_rotating_images';
import * as migration_20261121_030032_feature_cards from './20261121_030032_feature_cards';
import * as migration_20261121_031151_feature_card_icons from './20261121_031151_feature_card_icons';
import * as migration_20261121_050937_growth_story from './20261121_050937_growth_story';
import * as migration_20261121_051914_latest_posts from './20261121_051914_latest_posts';
import * as migration_20261121_054812_jalanin_values from './20261121_054812_jalanin_values';
import * as migration_20261121_055829_forms from './20261121_055829_forms';
import * as migration_20261121_060208_footer from './20261121_060208_footer';
import * as migration_20261121_061316_form_embed from './20261121_061316_form_embed';
import * as migration_20261121_090532_submission_receipt from './20261121_090532_submission_receipt';
import * as migration_20261221_011048_uat_editorial_updates from './20261221_011048_uat_editorial_updates';
import * as migration_20261221_011047_uat_public_content from './20261221_011047_uat_public_content';
import * as migration_20261221_011049_hold_proposed_services_copy from './20261221_011049_hold_proposed_services_copy';
import * as migration_20261226_002828_smtp_configuration from './20261226_002828_smtp_configuration';

export const migrations = [
  {
    up: migration_20261120_235319_initial.up,
    down: migration_20261120_235319_initial.down,
    name: '20261120_235319_initial',
  },
  {
    up: migration_20261121_000513_content_collections.up,
    down: migration_20261121_000513_content_collections.down,
    name: '20261121_000513_content_collections',
  },
  {
    up: migration_20261121_001238_seo_and_media.up,
    down: migration_20261121_001238_seo_and_media.down,
    name: '20261121_001238_seo_and_media',
  },
  {
    up: migration_20261121_003620_page_blocks.up,
    down: migration_20261121_003620_page_blocks.down,
    name: '20261121_003620_page_blocks',
  },
  {
    up: migration_20261121_005431_page_blocks_only.up,
    down: migration_20261121_005431_page_blocks_only.down,
    name: '20261121_005431_page_blocks_only',
  },
  {
    up: migration_20261121_011007_page_home.up,
    down: migration_20261121_011007_page_home.down,
    name: '20261121_011007_page_home',
  },
  {
    up: migration_20261121_011136_page_slug_unlock.up,
    down: migration_20261121_011136_page_slug_unlock.down,
    name: '20261121_011136_page_slug_unlock',
  },
  {
    up: migration_20261121_015805_hero_and_header.up,
    down: migration_20261121_015805_hero_and_header.down,
    name: '20261121_015805_hero_and_header',
  },
  {
    up: migration_20261121_020405_remove_quick_donate.up,
    down: migration_20261121_020405_remove_quick_donate.down,
    name: '20261121_020405_remove_quick_donate',
  },
  {
    up: migration_20261121_022741_header_global.up,
    down: migration_20261121_022741_header_global.down,
    name: '20261121_022741_header_global',
  },
  {
    up: migration_20261121_024945_hero_rotating_images.up,
    down: migration_20261121_024945_hero_rotating_images.down,
    name: '20261121_024945_hero_rotating_images',
  },
  {
    up: migration_20261121_030032_feature_cards.up,
    down: migration_20261121_030032_feature_cards.down,
    name: '20261121_030032_feature_cards',
  },
  {
    up: migration_20261121_031151_feature_card_icons.up,
    down: migration_20261121_031151_feature_card_icons.down,
    name: '20261121_031151_feature_card_icons',
  },
  {
    up: migration_20261121_050937_growth_story.up,
    down: migration_20261121_050937_growth_story.down,
    name: '20261121_050937_growth_story',
  },
  {
    up: migration_20261121_051914_latest_posts.up,
    down: migration_20261121_051914_latest_posts.down,
    name: '20261121_051914_latest_posts',
  },
  {
    up: migration_20261121_054812_jalanin_values.up,
    down: migration_20261121_054812_jalanin_values.down,
    name: '20261121_054812_jalanin_values',
  },
  {
    up: migration_20261121_055829_forms.up,
    down: migration_20261121_055829_forms.down,
    name: '20261121_055829_forms',
  },
  {
    up: migration_20261121_060208_footer.up,
    down: migration_20261121_060208_footer.down,
    name: '20261121_060208_footer',
  },
  {
    up: migration_20261121_061316_form_embed.up,
    down: migration_20261121_061316_form_embed.down,
    name: '20261121_061316_form_embed',
  },
  {
    up: migration_20261121_090532_submission_receipt.up,
    down: migration_20261121_090532_submission_receipt.down,
    name: '20261121_090532_submission_receipt',
  },
  {
    up: migration_20261221_011047_uat_public_content.up,
    down: migration_20261221_011047_uat_public_content.down,
    name: '20261221_011047_uat_public_content'
  },
  { ...migration_20261221_011048_uat_editorial_updates, name: '20261221_011048_uat_editorial_updates' },
  { ...migration_20261221_011049_hold_proposed_services_copy, name: '20261221_011049_hold_proposed_services_copy' },
  { ...migration_20261226_002828_smtp_configuration, name: '20261226_002828_smtp_configuration' },
];
