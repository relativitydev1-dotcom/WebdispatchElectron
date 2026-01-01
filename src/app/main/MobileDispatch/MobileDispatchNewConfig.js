import i18next from 'i18next';
import React from 'react';
import en from '../../common-i18n/en';
import sp from '../../common-i18n/sp';

const MobileDispatchNew = React.lazy(() => import('./MobileDispatchNew'));
const MobileDispatchSocket = React.lazy(() => import('./MobileDispatchSocket'));
i18next.addResourceBundle('en', 'languageConfig', en);
i18next.addResourceBundle('sp', 'languageConfig', sp);

const MobileDispatchNewConfig = {
    settings: {
        layout: {
            config: {}
        }
    },
    routes: [
        {
            path: '/mobileDispatchNew',
            element: <MobileDispatchNew />
        },
        {
            path: '/mobileDispatchSocket',
            element: <MobileDispatchSocket />
        }
    ]
};

export default MobileDispatchNewConfig;