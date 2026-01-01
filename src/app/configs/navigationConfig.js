import i18next from 'i18next';
import en from './navigation-i18n/en';
import sp from './navigation-i18n/sp';

i18next.addResourceBundle('en', 'navigation', en);
i18next.addResourceBundle('sp', 'navigation', sp);

const navigationConfig = [
  // {
  //   id: 'example-component',
  //   title: 'Example',
  //   translate: 'EXAMPLE',
  //   type: 'item',
  //   icon: 'heroicons-outline:star',
  //   url: 'example',
  // },
];

export default navigationConfig;
