import React from 'react';

const RpsAuth = React.lazy(() => import('./RpsAuth'))

const RpsAuthConfig = {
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
			path: '/auth/RpsAuth',
			element : <RpsAuth />
		}
	]
};

export default RpsAuthConfig;
