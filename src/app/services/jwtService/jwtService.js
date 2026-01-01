import FuseUtils from '@fuse/utils/FuseUtils';
import axios from 'axios';
import history from '@history';
import { encrypt, decrypt } from '../../security/crypto';
import Cookies from 'js-cookie';

/* eslint-disable camelcase */

class JwtService extends FuseUtils.EventEmitter {
	init() {

	}


	createUser = data => {
		return new Promise((resolve, reject) => {
			axios.post('/api/auth/register', data).then(response => {
				if (response.data.user) {
					this.setSession(response.data.access_token);
					resolve(response.data.user);
				} else {
					reject(response.data.error);
				}
			});
		});
	};

	resetPassword = (email) => {
		return new Promise((resolve, reject) => {
			axios.post(process.env.REACT_APP_LoginAPI_URL.concat(`api/auth/userResetPass`),
				encrypt(JSON.stringify({
					email: email
				})))
				.then(response => {
					if (response.status == 200) {
						var res = JSON.parse(decrypt(response.data));
						resolve(res);
					}
					else {
						response = JSON.parse(decrypt(response.response.data));
						resolve(response);
					}
				}).catch(error => {
					reject(error.response.data);
				});

		});
	};

	signInWithEmailAndPassword = (email, password, mfaType, deviceLicenceId, isotp) => {
		const source = process.env.REACT_APP_SOURCE;
		const client = process.env.REACT_APP_CLIENT;
		return new Promise((resolve, reject) => {
			axios.post(process.env.REACT_APP_LoginAPI_URL.concat('api/auth/login'),
				encrypt(JSON.stringify({
					email, password, mfaType, deviceLicenceId, isotp, source, client
				})))
				.then(response => {
					var resData = response.data.data ? JSON.parse(decrypt(response.data.data)) : JSON.parse(decrypt(response.data));
					if (resData.isOtpRequired) {
						if (resData.otpRequired) {
							resolve(resData);
						} else {
							reject(resData.error);
						}
					}
					else {
						if (resData.error === undefined) {
							resolve(resData);
						}
						else {
							reject(resData.error);
						}
					}
				});
		});
	};

	verifyOTP = (email, password, otp, agencyCode, mfaType, deviceLicenceId) => {
		var type = "Dispatch";
		const source = process.env.REACT_APP_SOURCE;
		const client = process.env.REACT_APP_CLIENT;
		return new Promise((resolve, reject) => {
			axios.post(process.env.REACT_APP_LoginAPI_URL.concat('api/auth/validateotp'),
				encrypt(JSON.stringify({
					email, password, otp, agencyCode, mfaType, deviceLicenceId, type, source, client
				})))
				.then(response => {
					if (!response.isAxiosError) {
						response.data = JSON.parse(decrypt(response.data));
						if (response.data.user) {
							this.setRPSUserDetails(response.data.user);
							this.setNCICUserDetails(response.data.user);
							this.setPubnubDetails(response.data.user);
							this.setUserData(response.data.user);
							this.setAlertNotification(response.data)
							this.setTokenInCookie(response.data)
							this.setDefaultlanguage(response.data.user.data.defaultLanguage);
							resolve(response.data.user);
						} else {
							reject(response.data);
						}
					}
					else {
						response.data = JSON.parse(decrypt(response.response.data));
						reject(response.data);
					}
				}).catch((error) => {
					reject(error);
				});
		});
	};

	verify_MFA_OTP = (email, password, otp, agencyCode, deviceLicenceId) => {
		var type = "Dispatch";
		const source = process.env.REACT_APP_SOURCE;
		const client = process.env.REACT_APP_CLIENT;
		return new Promise((resolve, reject) => {
			axios.post(process.env.REACT_APP_LoginAPI_URL.concat('api/auth/verify_mfa_otp'),
				encrypt(JSON.stringify({
					email, password, otp, agencyCode, deviceLicenceId, type, source, client
				})))
				.then(response => {
					if (!response.isAxiosError) {
						response.data = JSON.parse(decrypt(response.data));
						if (response.data.user) {
							this.setRPSUserDetails(response.data.user);
							this.setNCICUserDetails(response.data.user);
							this.setPubnubDetails(response.data.user);
							this.setUserData(response.data.user);
							this.setAlertNotification(response.data)
							this.setTokenInCookie(response.data)
							this.setDefaultlanguage(response.data.user.data.defaultLanguage);
							resolve(response.data.user);
						}
						else {
							reject(response.data);
						}
					}
					else {
						response.data = JSON.parse(decrypt(response.response.data));
						reject(response.data);
					}
				}).catch((error) => {
					reject(error);
				});
		});
	};

	without_OTP = (email, agencyCode, deviceLicenceId) => {
		localStorage.setItem('agencyCode', agencyCode);
		var type = "Dispatch";
		const source = process.env.REACT_APP_SOURCE;
		const client = process.env.REACT_APP_CLIENT;
		return new Promise((resolve, reject) => {
			axios.post(process.env.REACT_APP_LoginAPI_URL.concat('api/auth/without_otp'),
				encrypt(JSON.stringify({
					email, agencyCode, type, deviceLicenceId, source, client
				})))
				.then(response => {
					if (!response.isAxiosError) {
						response.data = JSON.parse(decrypt(response.data));
						if (response.data.user) {
							this.setRPSUserDetails(response.data.user);
							this.setNCICUserDetails(response.data.user);
							this.setPubnubDetails(response.data.user);
							this.setUserData(response.data.user);
							this.setAlertNotification(response.data)
							this.setTokenInCookie(response.data)
							this.setDefaultlanguage(response.data.user.data.defaultLanguage);
							resolve(response.data.user);
						}
						else {
							reject(response.data);
						}
					}
					else {
						response.data = JSON.parse(decrypt(response.response.data));
						reject(response.data);
					}
				}).catch((error) => {
					reject(error);
				});
		});
	};

	verifyUserSession = () => {
		let userId = localStorage.getItem('userId') === null ? '-1' : localStorage.getItem('userId')
		return new Promise((resolve, reject) => {
			// Check if JWT token exists before making the API call
			const jwtToken = Cookies.get('jwt_access_token');
			if (!jwtToken) {
				reject(new Error('Session logged out.'));
				return;
			}

			axios.get(process.env.REACT_APP_LoginAPI_URL.concat(`api/auth/verifyusersession?userId=${userId}&type=Dispatch`), {
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${jwtToken}`
				}
			})
				.then(async response => {
					response.data = JSON.parse(decrypt(response.data))
					if (response.data.user) {
						this.setAlertNotification(response.data)
						this.setUserID(response.data.user);
						if (this.getAccessTokenFromCookie() != null) {
							resolve(response.data.user);
						}
						else {
							reject(new Error('Session logged out.'));
						}
					} else {
						reject(new Error('Session logged out.'));
					}
				})
				.catch(error => {
					reject(new Error('Session logged out.'));
				});
		});
	};

	updateUserData = user => {
		var userData = {
			user: user,
			applicationName: 'Dispatch'
		}
		return axios.post(`admin/api/users/user/update`, encrypt(JSON.stringify({ userData }))
		).then(res => this.setSession(this.getAccessToken()));
	};

	setRPSUserDetails = (data) => {
		let rpsData = localStorage.getItem('RPSUserDetails');
		if (rpsData !== null) {
			localStorage.removeItem('RPSUserDetails');
			if (data) {
				localStorage.setItem('RPSUserDetails', JSON.stringify(data.data.rpsUser));
			}
		}
		else {
			if (data) {
				if (data.doesNotUseOldRps) {
					data.data.rpsUser.RPSUserID = data.data.id;
				}
				localStorage.setItem('RPSUserDetails', JSON.stringify(data.data.rpsUser));
			}
		}
	};

	setNCICUserDetails = (data) => {
		let ncicData = localStorage.getItem('NCICUserDetails');
		var details = {
			ncicUserName: data.data.ncicUserName,
			ncicPassword: data.data.ncicPassword,
		}
		if (ncicData !== null) {
			localStorage.removeItem('NCICUserDetails');
			if (data) {
				localStorage.setItem('NCICUserDetails', JSON.stringify(details));
			}
		}
		else {
			if (data) {
				localStorage.setItem('NCICUserDetails', JSON.stringify(details));
			}
		}
	};

	setPubnubDetails = (data) => {
		let rpsData = localStorage.getItem('pubnubDetails');
		if (rpsData !== null) {
			localStorage.removeItem('pubnubDetails');
			if (data) {
				localStorage.setItem('pubnubDetails', JSON.stringify(data.data.pubnubConfig));
			}
		}
		else {
			if (data) {
				localStorage.setItem('pubnubDetails', JSON.stringify(data.data.pubnubConfig));
			}
		}
	};

	setUserData = data => {
		if (data) {
			localStorage.setItem('defaultLocation', data.data.defaultLocation);
			localStorage.setItem('defaultLocationType', data.data.defaultLocationType);
			localStorage.setItem('defaultlatlan', JSON.stringify(data.data.defaultlatlan));

		} else {
			localStorage.removeItem('defaultLocation');
			localStorage.removeItem('defaultLocationType');
			localStorage.removeItem('defaultlatlan');

		}
	};

	setAlertNotification = data => {
		if (data) {
			localStorage.setItem('alertAudioFileUrl', data.user.alertAudioFileUrl);

		} else {
			localStorage.removeItem('alertAudioFileUrl');
		}
	}

	setSession = access_token => {
		if (access_token) {
			localStorage.setItem('mobileapi_token', access_token);
			axios.defaults.headers.common.Authorization = `Custom ${access_token}`;
		} else {
			localStorage.removeItem('mobileapi_token');
			delete axios.defaults.headers.common.Authorization;
		}
	};

	setTokenInCookie = data => {
		if (data.refresh_token != null) {
			if (data.isPermanentLogin) {
				//const oneYearInSeconds = 365 * 24 * 60 * 60; // 1 year in seconds
				//const expires = new Date(Date.now() + oneYearInSeconds * 1000).toUTCString();
				Cookies.set('refresh_token', data.refresh_token, { expires: 365 })
			}
			else {
				Cookies.set('refresh_token', data.refresh_token)
			}
		}
		if (data.access_token != null) {
			Cookies.set('jwt_access_token', data.access_token)
			axios.defaults.headers.common.Authorization = `Bearer ${data.access_token}`;
		}
		else {
			Cookies.remove('jwt_access_token')
			delete axios.defaults.headers.common.Authorization;
		}
	}

	setDefaultlanguage = defaultLanguage => {
		if (defaultLanguage != null) {
			localStorage.setItem('defaultLanguage', defaultLanguage);
		} else {
			localStorage.setItem('defaultLanguage', "en");
		}
	};

	setUserID = user => {
		if (user != null) {
			localStorage.setItem('userId', user.data.id);
		} else {
			localStorage.removeItem('userId');
		}
	};

	logout = () => {
		// this.setSession(null);
		Cookies.remove('jwt_access_token')
		Cookies.remove('refresh_token')
		localStorage.removeItem('alertAudioFileUrl');
		localStorage.removeItem('jwt_access_token');
		localStorage.removeItem('defaultAgencyName');
		localStorage.removeItem('defaultLocation');
		localStorage.removeItem('defaultLocationType');
		localStorage.removeItem('defaultlatlan');
		localStorage.removeItem('RPSUserDetails');
		localStorage.removeItem('channelList');
		localStorage.removeItem('mobileapi_token');
		localStorage.removeItem('selectedFromDate');
		localStorage.removeItem('selectedToDate');
		localStorage.removeItem('jwt_access_token');
		localStorage.removeItem('currentMap_filter');
		localStorage.removeItem('CallID');
		localStorage.removeItem('agencyCode');
		localStorage.removeItem('call911_selectedCounty');
		localStorage.removeItem('channel');
		localStorage.removeItem('groupName');
		localStorage.removeItem('tenant');
		localStorage.removeItem('callUnitID');
		localStorage.removeItem('myCallType');
		localStorage.removeItem('group');
		localStorage.removeItem('pubnubDetails');
		localStorage.removeItem('initailPath');
		localStorage.clear();
		localStorage.setItem("defaultLanguage", "en");
		this.setUserID(null);
		history.push('/auth/login')
		window.location.reload(true);
	};

	isAuthTokenValid = access_token => {
		if (!access_token) {
			return false;
		}
		return true;
	};

	getAdminAccessToken = () => {
		return window.localStorage.getItem('jwt_access_token');
	};

	getAccessToken = () => {
		return window.localStorage.getItem('mobileapi_token');
	};

	getAccessTokenFromCookie = () => {
		return Cookies.get('jwt_access_token')
	}
}

const instance = new JwtService();

export default instance;