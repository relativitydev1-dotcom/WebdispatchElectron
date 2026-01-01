import React from 'react';

const NcicAuth = React.lazy(() => import('./NCICAuth'))

const NCICAuthConfig = {
	settings: {
		layout: {
			config: {
				navbar: {
					display: false
				},
				footer: {
					display: false
				},
				leftSidePanel: {
					display: false
				},
				rightSidePanel: {
					display: false
				}
			}
		}
	},

	routes: [
		{
			path: '/auth/ncicAuth',
			element: <NcicAuth />
		}
	]
};

export default NCICAuthConfig;
