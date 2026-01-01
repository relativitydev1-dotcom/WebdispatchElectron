import React from 'react';

const ChangedPassword = React.lazy(() => import('./ChangedPassword'))

const ChangedPasswordConfig = {
    settings: {
        layout: {
            config: {}
        }
    },
    routes: [
        {
            path: '/apps/ChangePassword',
            element: <ChangedPassword />
        }
    ]
};
export default ChangedPasswordConfig;
