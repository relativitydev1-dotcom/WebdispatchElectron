import React from 'react';

const UserProfile = React.lazy(() => import('./ProfilePage'))


const ProfilePageConfig = {
	settings: {
		layout: {
			config: {}
		}
	},
	routes: [
		{
			path: '/userProfile',
			element: <UserProfile />

		}
	]
};

export default ProfilePageConfig;
