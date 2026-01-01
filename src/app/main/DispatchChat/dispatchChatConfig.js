import i18next from 'i18next';
import React from 'react';

// import en from './i18n/en';
// import tr from './i18n/tr';
// import ar from './i18n/ar';
// import sp from './i18n/sp';
// import da from './i18n/da';
// import fr from './i18n/fr';

// i18next.addResourceBundle('en', 'dispatchChat', en);
// i18next.addResourceBundle('tr', 'dispatchChat', tr);
// i18next.addResourceBundle('ar', 'dispatchChat', ar);
// i18next.addResourceBundle('sp', 'dispatchChat', sp);
// i18next.addResourceBundle('da', 'dispatchChat', da);
// i18next.addResourceBundle('fr', 'dispatchChat', fr);


/**
 * Lazy load MapReplay
 */

 const DispatchChat= React.lazy(() => import('./dispatchChat'))


const dispatchChatConfig = {
    settings: {
        layout: {
            config: {}
        }
    },
    routes: [
        {
            path: '/apps/dispatchChat',
            element: <DispatchChat />
        }
    ]
};

export default dispatchChatConfig;


