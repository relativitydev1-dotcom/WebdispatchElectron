import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import { setNavigation } from 'app/store/fuse/navigationSlice';
import jwtService from '../../services/jwtService/jwtService';
import { setUserData, setMessageUserList } from './userSlice';
import history from '@history';
import { changeLanguage } from 'app/store/i18nSlice';
import axios from 'axios';
import { getMessageUserList } from 'src/app/main/store/dispatchChatSlice';
import { newUserAudit } from '../../main/store/userAuditSlice';
import { GetRedirectURl, isEmptyOrNull } from 'src/app/main/utils/utils';
import { GetUserCurrentStatus, updateUserLastLoginById } from 'src/app/main/store/dispatchCallSlice';
import JwtService from 'src/app/services/jwtService';

export const setmfaType = (mfatype) => async (dispatch) => {
	dispatch(SetMFAType(mfatype));
};

export const getOtp = ({ email, password, mfaType }, deviceLicenceId) => async (dispatch) => {
	dispatch(setLoading(true));
	return jwtService.signInWithEmailAndPassword(email.toLowerCase(), password, mfaType, deviceLicenceId, true)
		.then((user) => {
			dispatch(
				showMessage({
					message: `OTP sent successfully on ${email}`, autoHideDuration: 3000,
					anchorOrigin: { vertical: "top", horizontal: "right", }, variant: "success",
				})
			);
			dispatch(setLoading(false));
			dispatch(MfaOtp(false));
			dispatch(EmailOtp(false));
			return dispatch(getOTPRequired(user));
		})
		.catch((error) => {
			dispatch(
				showMessage({
					message: error.message,
					autoHideDuration: 5500,
					anchorOrigin: {
						vertical: "top",
						horizontal: "right",
					},
					variant: "warning",
				})
			);
			dispatch(setLoading(false));
		});
};

export const submitLogin = ({ email, password }, deviceLicenceId) => async (dispatch) => {
	dispatch(setLoading(true));
	return jwtService.signInWithEmailAndPassword(email.toLowerCase(), password, "", deviceLicenceId, false)
		.then((user) => {
			if (!isEmptyOrNull(user.tenant)) {
				localStorage.setItem('tenant', user.tenant)
				if (user.isOtpRequired) {
					if (user.mfaType === "email") {
						dispatch(
							showMessage({
								message: `OTP sent successfully on ${email}`, autoHideDuration: 3000,
								anchorOrigin: { vertical: "top", horizontal: "right", }, variant: "success",
							})
						);
					}
					localStorage.setItem('defaultAgencyName', user.defaultAgencyName);
					dispatch(setLoading(false));
					dispatch(MfaOtp(false));
					dispatch(EmailOtp(false));
					return dispatch(otpRequired(user));
				}
				else {
					let agencyCode;
					if (user.defaultAgency)
						agencyCode = user.defaultAgency;
					else
						agencyCode = null;
					localStorage.setItem('defaultAgencyName', user.defaultAgencyName);
					dispatch(without_Otp({ email, agencyCode }, deviceLicenceId));
					dispatch(setLoading(false));
					dispatch(MfaOtp(false));
					dispatch(EmailOtp(false));
					return dispatch(otpRequired(user));
				}
			}
			else {
				dispatch(setLoading(false));
				dispatch(
					showMessage({
						message: "There is configuration issue with your user, Please contact to Admin!",
						autoHideDuration: 5500,
						anchorOrigin: {
							vertical: "top",
							horizontal: "right",
						},
						variant: "warning",
					})
				);
			}
		})
		.catch((error) => {
			dispatch(
				showMessage({
					message: error.message,
					autoHideDuration: 5500,
					anchorOrigin: {
						vertical: "top",
						horizontal: "right",
					},
					variant: "warning",
				})
			);
			dispatch(setLoading(false));
		});
};

export const submitOTP = ({ email, password, otp, agencyCode, mfaType }, deviceLicenceId) => async dispatch => {
	dispatch(setLoading(true));
	jwtService.verifyOTP(email, password, otp, agencyCode, mfaType, deviceLicenceId)
		.then(async user => {
			await handleUserAuthentication(dispatch, user);
			dispatch(setLoading(false));
			dispatch(EmailOtp(false));
			return dispatch(loginSuccess());
		})
		.catch(error => {
			dispatch(EmailOtp(true));
			dispatch(setLoading(false));
			return dispatch(loginError());
		});
};

export const submit_MFA_OTP = ({ email, password, code, agencyCode }, deviceLicenceId) => async (dispatch) => {
	dispatch(setLoading(true));
	jwtService.verify_MFA_OTP(email, password, code, agencyCode, deviceLicenceId)
		.then(async (user) => {
			await handleUserAuthentication(dispatch, user);
			dispatch(setLoading(false));
			dispatch(MfaOtp(false));
			return dispatch(loginSuccess());
		})
		.catch((error) => {
			dispatch(setLoading(false));
			dispatch(MfaOtp(true));
			return dispatch(loginError());
		});
};

export const without_Otp = ({ email, agencyCode }, deviceLicenceId) => async (dispatch) => {
	dispatch(setLoading(true));
	jwtService.without_OTP(email, agencyCode, deviceLicenceId)
		.then(async (user) => {
			await handleUserAuthentication(dispatch, user);
			dispatch(setLoading(false));
			return dispatch(loginSuccess());
		})
		.catch((error) => {
			dispatch(setLoading(false));
			return dispatch(loginError());
		});
};

const handleUserAuthentication = (dispatch, user) => {
	const { data } = user;
	const { defaultApp, isSuperAdmin, agencyAdmin, userAccess, rpsUser, ncicFlag, ncicUserName, ncicPassword, settings, defaultLanguage, dispatchVersion } = data;

	dispatch(setUserData(user));
	jwtService.setUserID(user);
	dispatch(getMessageUserList());

	const isAuthorized = defaultApp === "mobile" || defaultApp === "incident" || isSuperAdmin || agencyAdmin;

	if (!isAuthorized) {
		history.push('/pages/maintenance');
		return;
	}

	dispatch(setNavigation(createMenuList(user)));

	const filterData = Object.keys(userAccess[0] || {}).filter(key => userAccess[0][key]);

	if (settings?.lang) {
		dispatch(changeLanguage(defaultLanguage ?? settings.lang));
	}

	if (!user.doesNotUseOldRps) {
		if (!rpsUser?.userName || !rpsUser?.password) {
			dispatch(showMessage({
				message: "Please update your RPS credentials !!",
				autoHideDuration: 6000,
				anchorOrigin: { vertical: 'top', horizontal: 'right' },
				variant: 'warning'
			}));
			history.push('/auth/RpsAuth');
			return;
		}
		if (ncicFlag && (!ncicUserName || !ncicPassword)) {
			dispatch(showMessage({
				message: "Please update your NCIC credentials !!",
				autoHideDuration: 6000,
				anchorOrigin: { vertical: 'top', horizontal: 'right' },
				variant: 'warning'
			}));
			history.push('/auth/ncicAuth');
			return;
		}

		history.push(defaultApp === "incident"
			? "/apps/incident"
			: GetRedirectURl(filterData[0], dispatchVersion)
		);
	} else {
		//if (defaultApp === "incident") {
		history.push("/apps/incident");
	}

	dispatch(newUserAudit({ activity: "Logged In", user }));
};

export const verifyUserSession = () => async dispatch => {
	jwtService.verifyUserSession().then(async user => {
		dispatch(getMessageUserList());
		dispatch(setUserData(user));

		if (user.data.defaultApp === "mobile" || user.data.defaultApp === "incident" || user.data.isSuperAdmin || user.data.agencyAdmin) {
			dispatch(GetUserCurrentStatus());

			dispatch(setNavigation(createMenuList(user)));
			if (!user?.doesNotUseOldRps) {

				const { userAccess, dispatchVersion } = user.data;

				const newInitialPath = dispatchVersion === "socketVersion"
					? `/${process.env.REACT_APP_REDIRECTURLSOCKET}`
					: `/${process.env.REACT_APP_REDIRECTURL}`;

				// Retrieve the value from localStorage
				const initialPath = localStorage.getItem("initailPath");
				localStorage.setItem("initailPath", newInitialPath);

				const { pathname } = window.location;
				// Redirect logic
				if (userAccess[0].Dispatch) {
					if (initialPath !== newInitialPath) {
						history.push(newInitialPath); // Redirect to new initial path if it was changed
					} else if (initialPath !== pathname) {
						history.push(pathname); // Redirect to current pathname if the initial path hasn't changed
					} else {
						history.push(initialPath);
					}
				} else if (
					(userAccess[0].Chat && pathname === "/apps/dispatchChat") ||
					(userAccess[0].Current && pathname === "/apps/currentMapNew") ||
					(userAccess[0].Replay && pathname === "/apps/ReplayHistory") ||
					(userAccess[0].Watches && pathname === "/apps/watches") ||
					(userAccess[0].MySchedule && pathname === "/apps/mySchedule") ||
					(userAccess[0].Incident && pathname === "/apps/incident") ||
					(userAccess[0].Citation && pathname === "/apps/citation") ||
					pathname === "/userProfile"
				) {
					history.push(pathname);
				} else {
					history.push('/pages/maintenance');
				}
			}
			else {
				//if (user.data.defaultApp === "incident") {
				history.push("/apps/incident");
			}

		} else {
			history.push('/pages/maintenance');
		}
		(user.data.settings && user.data.settings.lang) &&
			dispatch(changeLanguage(user.data.defaultLanguage !== undefined || user.data.defaultLanguage !== null ? user.data.defaultLanguage : user.data.settings.lang));
		return dispatch(loginSuccess());
	})
		.catch(error => {
			// dispatch(showMessage({
			// 	message: "Session Expired", autoHideDuration: 8000,
			// 	anchorOrigin: {
			// 		vertical: 'top',
			// 		horizontal: 'center'
			// 	},
			// 	variant: 'warning'
			// }))
			//JwtService.logout()
		});
};

export const createMenuList = (user, isSocketConnected = true) => {
	var menuList = [];
	var childernList = [];
	if (user?.data?.isSuperAdmin || user.data.userAccess[0].Dispatch) {
		childernList.push({
			id: 'mobileDispatchNew',
			title: 'Mobile Dispatch New',
			translate: 'MOBILEDISPATCH',
			type: 'item',
			icon: 'whatshot',
			url: '/mobileDispatchNew'
		})
	}

	if (user?.data?.isSuperAdmin || user.data.userAccess[0].Watches) {
		childernList.push({
			id: 'watches',
			title: 'Watches',
			translate: 'Watches',
			type: 'item',
			icon: 'watch',
			url: '/apps/watches'
		})
	}

	// 🚀 Disable Chat if Socket is Disconnected
	if ((user?.data?.isSuperAdmin || user.data.userAccess[0].Chat) && isSocketConnected) {
		childernList.push({
			id: "dispatch-chat",
			title: "Dispatch Chat",
			translate: "DISPATCHCHAT",
			type: "item",
			icon: "chat",
			url: "/apps/dispatchChat"
		});
	}
	if (user?.data?.isSuperAdmin || user.data.userAccess[0].Current) {
		childernList.push({
			id: 'current-map',
			title: 'Current Map New',
			translate: 'CURRENTMAP',
			type: 'item',
			icon: 'map',
			url: '/apps/currentMapNew'
		})
	}

	if (user?.data?.isSuperAdmin || user.data.userAccess[0].Replay) {
		childernList.push({
			id: 'replayHistory-component',
			title: 'Replay History',
			translate: 'REPLAYHISTORY',
			type: 'item',
			icon: 'history',
			url: '/apps/ReplayHistory'
		})
	}

	if (user?.data?.isSuperAdmin || user.data.userAccess[0].MySchedule) {
		childernList.push({
			id: 'mySchedule',
			title: 'My Schedule',
			translate: 'MYSCHEDULE',
			type: 'item',
			icon: 'schedule',
			url: '/apps/mySchedule'
		})
	}

	if (user?.data?.isSuperAdmin || user.data.userAccess[0].Incident) {
		childernList.push({
			id: 'incident-component',
			title: 'Incident',
			translate: 'INCIDENT',
			type: 'item',
			icon: 'report_problem',
			url: '/apps/incident'
		})
	}

	if (user?.data?.isSuperAdmin || user.data.userAccess[0].Citation) {
		childernList.push({
			id: 'citation-component',
			title: 'Citation',
			translate: 'CITATION',
			type: 'item',
			icon: 'policy',
			url: '/apps/citation'
		})
	}

	if (user.role[0] === "admin") {
		childernList.push({
			id: 'RelativityAdmin-component',
			title: 'Relativity Admin',
			translate: 'RELATIVITYADMIN',
			type: 'item',
			icon: 'whatshot',
			url: '/relativityAdmin'
		});
	}

	if (childernList.length > 0) {
		menuList.push({
			id: 'applications',
			// title: 'Applications',
			// translate: 'APPLICATIONS',
			type: 'group',
			icon: 'apps',
			children: childernList
		})
	}
	else {
		menuList.push([]);
	}
	return menuList;
}

const initialState = {
	success: false,
	UserAgencyAccessList: [],
	otpRequired: false,
	isloading: false,
	mfaOtpvalid: false,
	emailOtpvalid: false,
	userData: [],
	mfaType: "",
	error: {
		username: null,
		password: null
	},
	isOtpRequired: true,
};

const loginSlice = createSlice({
	name: 'auth/login',
	initialState,
	reducers: {
		loginSuccess: (state, action) => {
			state.success = true;
		},
		loginError: (state, action) => {
			state.success = false;
			state.error = action.payload;
		},
		otpRequired: (state, action) => {
			state.userData = action.payload;
			state.otpRequired = action.payload.otpRequired;
			state.UserAgencyAccessList = action.payload.UserAgencyAccessList;
			state.userType = action.payload.userType;
			state.isSuperAdmin = action.payload.isSuperAdmin;
			state.userId = action.payload.userId;
			state.mfaType = action.payload.mfaType;
			state.isOtpRequired = action.payload.isOtpRequired;
		},
		getOTPRequired: (state, action) => {
			state.userData = action.payload;
			state.otpRequired = action.payload.otpRequired;
			state.UserAgencyAccessList = action.payload.UserAgencyAccessList;
			state.userType = action.payload.userType;
			state.isSuperAdmin = action.payload.isSuperAdmin;
			state.userId = action.payload.userId;
			state.isOtpRequired = action.payload.isOtpRequired;
		},
		setLoading: (state, action) => {
			state.isloading = action.payload;
		},
		MfaOtp: (state, action) => {
			state.mfaOtpvalid = action.payload;
		},
		EmailOtp: (state, action) => {
			state.emailOtpvalid = action.payload;
		},
		SetMFAType: (state, action) => {
			state.mfaType = action.payload;
		}

	},
	extraReducers: {}
});

export const { loginSuccess, loginError, otpRequired, setLoading, MfaOtp, EmailOtp, SetMFAType, getOTPRequired } = loginSlice.actions;

export default loginSlice.reducer;
