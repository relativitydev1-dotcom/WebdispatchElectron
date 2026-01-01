import { Navigate } from 'react-router-dom';
import FuseUtils from '@fuse/utils';
import LoginPageConfig from '../main/login/LoginPageConfig';
import ReplayHistoryConfig from '../main/replay history/ReplayHistoryConfig';
import RelativityAdminConfig from '../main/relativityAdmin/relativityAdminConfig';
import ProfilePageConfig from '../main/pages/userProfile/ProfilePageConfig';
import RpsAuthConfig from '../main/rpsAuth/RpsAuthConfig';
import WatchesConfig from '../main/watches/WatchesConfig';
import ResetPasswordConfig from '../main/resetPassword/ResetPasswordConfig';
import MaintenancePageConfig from '../main/maintenance/MaintenancePageConfig';
import dispatchChatConfig from '../main/DispatchChat/dispatchChatConfig';
import ChangedPasswordConfig from '../main/ChangedPassword/ChangedPasswordConfig';
import MyScheduleConfig from '../main/MySchedule/MyScheduleConfig';
import MobileDispatchNewConfig from '../main/MobileDispatch/MobileDispatchNewConfig';
import CurrentMapConfig from '../main/CurrentMap/CurrentMapConfig';
import NCICAuthConfig from '../main/NCICAuth/NCICAuthConfig';
import videoCallingConfig from '../main/VideoCalling/videoCallingConfig';
import IncidentConfig from '../main/Incident/IncidentConfig';
import CitationConfig from '../main/Citation/CitationConfig';

const routeConfigs = [
	LoginPageConfig,
	ResetPasswordConfig,
	ReplayHistoryConfig,
	RelativityAdminConfig,
	ProfilePageConfig,
	MaintenancePageConfig,
	RpsAuthConfig,
	WatchesConfig,
	dispatchChatConfig,
	ChangedPasswordConfig,
	MyScheduleConfig,
	MobileDispatchNewConfig,
	CurrentMapConfig,
	NCICAuthConfig,
	videoCallingConfig,
	IncidentConfig,
	CitationConfig
];

const routes = [
	// if you want to make whole app auth protected by default change defaultAuth for example:
	// ...FuseUtils.generateRoutesFromConfigs(routeConfigs, ['admin','staff','user']),
	// The individual route configs which has auth option won't be overridden.
	...FuseUtils.generateRoutesFromConfigs(routeConfigs, null),
	{
		path: '/',
		element: <Navigate to="/auth/login" />,
	}

];

export default routes;
