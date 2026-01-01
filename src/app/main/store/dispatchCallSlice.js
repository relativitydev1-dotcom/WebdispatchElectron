import { createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import { showMessage } from 'app/store/fuse/messageSlice';
import { encrypt, decrypt } from '../../security';
import { isEmptyOrNull } from '../utils/utils';
import Cookies from 'js-cookie';
import { string } from 'prop-types';
import { logoutUser } from 'src/app/auth/store/userSlice';
import { newUserAudit } from './userAuditSlice';
import { verifyUserSession } from 'src/app/auth/store/loginSlice';

export const twitterPost = (agency_code, text_message, socketApiUrl) => async dispatch => {
	try {
		await axios.post(`${socketApiUrl}/api/tweet`, { agency_code, text_message })
			.then(response => {
				if (response.status == 200) {
					return dispatch(showMessage({
						message: "sucess", autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'success'
					}));
				}
				else {
					return dispatch(showMessage({
						message: "failed", autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'error'
					}));

				}
			}).catch(error => {
				return dispatch(
					showMessage({
						message: error.data.detail,//text or html
						autoHideDuration: 2000,//ms
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'error'
					}),
				);
			});
	} catch (e) {
		return console.error(e.message);
	}
};

export const videoCalling = (channelName, uid, callUnits, selectedCall, socketApiURL) => async dispatch => {
	const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
	let userID = currentRPSUserDetails.RPSUserID.toString();
	let code = localStorage.getItem('agencyCode');
	let myArray = callUnits.map(x => String(x.userID));
	const newArray = myArray
		.filter(element => element !== userID)
		.map(element => `${code}_${element}`);
	let data = {
		rpsUserIdList: newArray,
		channelName: channelName,
		uid: uid,
		callUnits: callUnits,
		selectedCall: selectedCall
	}
	try {
		await axios.post(`${socketApiURL}/sendVideoCall`, data)
			.then(response => {

			}).catch(error => {

			});
	} catch (e) {
		return console.error(e.message);
	}
};

export const getDispatchNoteSettings = (callID, areaID) => async dispatch => {
	try {
		return axios.post(`dispatch/api/dispatch/DispatchNoteSettings/GetSettings`, (encrypt(JSON.stringify({ callID, areaID }))))
			.then(async (response) => {
				if (response.status === 200) {
					const res = await JSON.parse(decrypt(response.data));
					return dispatch(setDispatchNoteSettings(res));
				}
			})
			.catch(error => {
				return dispatch(setDispatchNoteSettingsError(error));
			});
	} catch (e) {
		return console.error(e.message);
	}
};

export const setIsHydrantToogleValue = (value) => async dispatch => {
	dispatch(setIsHydrantToggle(value))
}

export const getHydrantSummaryGetByRadius = (data) => async dispatch => {
	try {
		return axios.post(`dispatch/api/hydrant/HydrantSummary/GetByTop`, (encrypt(JSON.stringify(data))),
		)
			.then(async (response) => {
				if (response.status === 200) {
					response = JSON.parse(decrypt(response.data));
					return dispatch(setHydrantData(response));
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
					return dispatch(setHydrantError());
				}
			})
			.catch(error => {
				return dispatch(setHydrantError(error));
			});
	} catch (e) {
		return console.error(e.message);
	}
};

export const UpdateMobileUnitStatus = (body, user) => async dispatch => {
	try {
		dispatch(dispatchLoader())
		return axios.post(`dispatch/api/dispatch/UpdateUnitStatus`, (encrypt(JSON.stringify(body))))
			.then(async (response) => {
				if (response.status === 200) {
					dispatch(dispatchLoaderFalse())
					const res = await JSON.parse(decrypt(response.data));
					dispatch(showMessage({
						message: "Status Updated Successfully",
						autoHideDuration: 4000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'center'
						},
						variant: 'success',

					}));
					await dispatch(getDispatchCallDetails(body.CallID, false));
					await dispatch(
						newUserAudit({ activity: `Status Change: ${body.Status}`, user: user, })
					);
				}
				else {
					dispatch(dispatchLoaderFalse())
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
				}
			})
			.catch(error => {
				dispatch(dispatchLoaderFalse())
				return dispatch(showMessage({
					message: error.message,
					autoHideDuration: 2000,
					anchorOrigin: {
						vertical: 'top',
						horizontal: 'right'
					},
					variant: 'warning'

				}))
			});
	} catch (e) {
		dispatch(dispatchLoaderFalse())
		return dispatch(showMessage({
			message: e.message,
			autoHideDuration: 2000,
			anchorOrigin: {
				vertical: 'top',
				horizontal: 'right'
			},
			variant: 'warning'

		}))
	}
};

export const getDispatchCalls = () => async dispatch => {
	try {
		dispatch(dispatchLoader())
		return axios.get(`dispatch/api/dispatch/DispatchSummary`)
			.then(async (response) => {
				dispatch(dispatchLoaderFalse())
				if (response.status === 200) {
					response = JSON.parse(decrypt(response.data));
					return dispatch(dispatchCallSuccess(response));
				}
				else {
					dispatch(dispatchLoaderFalse())
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
					return dispatch(dispatchCallError());
				}
			})
			.catch(error => {
				dispatch(dispatchLoaderFalse())
				return dispatch(dispatchCallError(error));
			});
	} catch (e) {
		dispatch(dispatchLoaderFalse())
		return console.error(e.message);
	}
};

export const getRefreshDispatchCallsBGT = (result) => async dispatch => {
	return dispatch(dispatchRefreshCallSuccess(result));
};

export const getRecentCalls = () => async dispatch => {
	try {
		dispatch(dispatchLoader())
		return axios.get(`dispatch/api/dispatch/DispatchHistory`)
			.then(async (response) => {
				if (response.status === 200) {
					dispatch(dispatchLoaderFalse())
					const res = await JSON.parse(decrypt(response.data));
					// ADED by rd 31-01-24
					if (res.length > 0) {
						dispatch(dispatchRecentCalls(res))
					}
					else {
						dispatch(dispatchRecentCalls(res))
						dispatch(updateCallDetails());
					}

				}
				else {
					dispatch(dispatchLoaderFalse())
					dispatch(updateCallDetails());
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
					return dispatch(dispatchCallError());
				}
			})
			.catch(error => {
				dispatch(dispatchLoaderFalse())
				return dispatch(dispatchCallError(error));
			});
	} catch (e) {
		dispatch(dispatchLoaderFalse())
		return console.error(e.message);
	}
};

export const getUpdatedUnitLocationBGT = (result) => async dispatch => {
	return dispatch(dispatchUpdatedUnitLocationSuccess(result));
};

export const getSearchHistoryCallData = (serachParam) => async dispatch => {
	try {
		dispatch(dispatchLoader())
		return axios.post(`dispatch/api/dispatch/DispatchSearch`, (encrypt(JSON.stringify(serachParam))))
			.then(async (response) => {
				if (response.status === 200) {
					dispatch(dispatchLoaderFalse())
					const res = await JSON.parse(decrypt(response.data));
					if (res.length > 0) {
						dispatch(updateSelectedCall([]))
						return dispatch(dispatchSearchHistoryCallSuccess(res));
					}
					else {
						dispatch(updateSelectedCall([]))
						return dispatch(dispatchSearchHistoryCallSuccess([]));
					}
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
					return dispatch(dispatchCallError());
				}
			})
			.catch(error => {
				dispatch(dispatchLoaderFalse())
				return dispatch(dispatchCallError(error));
			});
	} catch (e) {
		dispatch(dispatchLoaderFalse())
		return console.error(e.message);
	}
};

export const getDispatchCallDetails = (callId, isrepeated) => async dispatch => {
	try {
		if (callId !== undefined) {
			if (isrepeated) dispatch(dispatchLoader());
			return axios.get(`dispatch/api/dispatch/DispatchDetails/` + callId)
				.then(async (response) => {
					if (response.status === 200) {
						dispatch(dispatchLoaderFalse())
						const res = await JSON.parse(decrypt(response.data));
						dispatch(setIsHydrantToggle(false));
						dispatch(GetUserCurrentStatus());
						return dispatch(dispatchCallDetailsSuccess(res));
					}
					else {
						dispatch(dispatchLoaderFalse())
						response = JSON.parse(decrypt(response.response.data));
						dispatch(showMessage({
							message: response.data.message,
							autoHideDuration: 2000,
							anchorOrigin: {
								vertical: 'top',
								horizontal: 'right'
							},
							variant: 'warning'

						}))
						dispatch(setIsHydrantToggle(false))
						return dispatch(dispatchCallDetailsError());
					}
				})
				.catch(error => {
					dispatch(dispatchLoaderFalse())
					dispatch(setIsHydrantToggle(false))
					return dispatch(dispatchCallDetailsError(error));
				});
		}
		else {
			return
		}
	} catch (e) {
		dispatch(dispatchLoaderFalse())
		return console.error(e.message);
	}
};

export const getDispatchCallDetailsV3 = (callId, isrepeated) => async dispatch => {
	try {
		if (callId !== undefined) {
			if (isrepeated) dispatch(dispatchLoader());
			return axios.get(`dispatch/api/dispatch/DispatchDetailsV3/` + callId)
				.then(async (response) => {
					if (response.status === 200) {
						dispatch(dispatchLoaderFalse())
						const res = await JSON.parse(decrypt(response.data));
						dispatch(setIsHydrantToggle(false));
						dispatch(GetUserCurrentStatus());
						return dispatch(dispatchCallDetailsSuccess(res));
					}
					else {
						dispatch(dispatchLoaderFalse())
						response = JSON.parse(decrypt(response.response.data));
						dispatch(showMessage({
							message: response.data.message,
							autoHideDuration: 2000,
							anchorOrigin: {
								vertical: 'top',
								horizontal: 'right'
							},
							variant: 'warning'

						}))
						dispatch(setIsHydrantToggle(false))
						return dispatch(dispatchCallDetailsError());
					}
				})
				.catch(error => {
					dispatch(dispatchLoaderFalse())
					dispatch(setIsHydrantToggle(false))
					return dispatch(dispatchCallDetailsError(error));
				});
		}
		else {
			return
		}
	} catch (e) {
		dispatch(dispatchLoaderFalse())
		return console.error(e.message);
	}
};

export const improveNoteDictation = (noteData) => async dispatch => {
	try {
		dispatch(dispatchLoader());
		axios.post("admin/api/masterAddressPointDetail/ImproveNoteDictation", encrypt(JSON.stringify({ noteData })))
			.then(async (response) => {
				dispatch(dispatchLoaderFalse())
				if (response.status === 200) {
					const res = await JSON.parse(decrypt(response.data));
					return dispatch(setImprovedNoteResponse(res.noteData));
				}
			})
			.catch(e => {
				dispatch(dispatchLoaderFalse())
				console.log(e);
			})

	} catch (e) {
		dispatch(dispatchLoaderFalse())
		console.log(e);
	}
}

export const saveNote = (noteData) => async dispatch => {
	try {
		dispatch(dispatchLoader())
		const callId = noteData.callID;
		return axios.post(`dispatch/api/dispatch/DispatchNote`, (encrypt(JSON.stringify(noteData))))
			.then(async (response) => {
				dispatch(dispatchLoaderFalse())
				if (response.status === 200) {
					dispatch(getDispatchCallDetails(callId, true));
					const res = await JSON.parse(decrypt(response.data));
					return dispatch(addNoteSuccess(res));
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
					return dispatch(addNoteError());
				}
			})
			.catch(error => {
				dispatch(dispatchLoaderFalse())
				return dispatch(addNoteError(error));
			});
	} catch (e) {
		dispatch(dispatchLoaderFalse())
		return console.error(e.message);
	}
};

// To get Location History Calls
export const getLocationHistoryCalls = (callID, count) => async dispatch => {
	try {
		return axios.get(`dispatch/api/dispatch/LocationHistoryV2/${callID}/${count}`)
			.then(async (response) => {
				if (response.status === 200) {
					const res = await JSON.parse(decrypt(response.data));
					return dispatch(dispatchLocationHistoryCallSuccess(res));
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
					return dispatch(dispatchLocationHistoryCallError());
				}
			})
			.catch(error => {
				return dispatch(dispatchLocationHistoryCallError(error));
			});
	} catch (e) {
		return console.error(e.message);
	}
}

// To get Location Alert Calls
export const getLocationAlertCalls = (callID) => async dispatch => {
	try {
		return axios
			.get(`dispatch/api/dispatch/LocationAlert/` + callID)
			.then(async (response) => {
				if (response.status === 200) {
					const res = await JSON.parse(decrypt(response.data)) != null ? JSON.parse(decrypt(response.data)) : [];
					return dispatch(dispatchLocationAlertCallSuccess(res));
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
					return dispatch(dispatchLocationAlertCallError());
				}
			})
			.catch(error => {
				return dispatch(dispatchLocationAlertCallError(error));
			});
	} catch (e) {
		return console.error(e.message);
	}
}

export const getMyDispatchCalls = () => async dispatch => {
	return dispatch(dispatchMyDispatchCalls());
};

export const getDispatchCallsPrioritySort = (prioritySort) => async dispatch => {
	return dispatch(dispatchCallPrioritySort(prioritySort));
};

export const getDispatchCallsDateSort = (dateSort) => async dispatch => {
	return dispatch(dispatchCallDateSort(dateSort));
};

export const setPinnedCall = (call) => async dispatch => {
	return dispatch(dispatchPinnedCallSuccess(call));
};

export const setUnpinnedCall = () => async dispatch => {
	return dispatch(dispatchUnpinnedCallSuccess([]));
};

export const setAllMapView = () => async dispatch => {
	return dispatch(dispatchSetAllMapView());
};

export const getDispatchCallsForCurrentMap = () => async dispatch => {
	dispatch(dispatchLoader());
	return axios
		.get(`dispatch/api/dispatch/DispatchSummary`)
		.then(async (response) => {
			dispatch(dispatchLoaderFalse())
			// response = JSON.parse(decrypt(response.data));
			if (response.status === 200) {
				const res = await JSON.parse(decrypt(response.data));
				return dispatch(dispatchCallForCurrentMapSuccess(res));
			}
		})
		.catch(error => {
			dispatch(dispatchLoaderFalse())
			return dispatch(dispatchCallForCurrentMapError(error));
		});
};

export const getCurrentMapRefreshDispatchCallsBGT = (result) => async dispatch => {
	return dispatch(dispatchCallForCurrentMapRefreshSuccess(result));
};

export const getCurrentUnitsLocation = () => async dispatch => {
	try {
		dispatch(dispatchLoader());
		return axios
			.get(`dispatch/api/dispatch/CurrentUnitLocation`)
			.then(async (response) => {
				dispatch(dispatchLoaderFalse())
				// response = JSON.parse(decrypt(response.data));
				if (response.status === 200) {
					const res = await JSON.parse(decrypt(response.data));
					return dispatch(currentUnitSuccess(res));
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
					return dispatch(dispatchLocationAlertCallError());
				}
			})
			.catch(error => {
				dispatch(dispatchLoaderFalse())
				return dispatch(currentUnitError(error));
			});
	} catch (e) {
		dispatch(dispatchLoaderFalse())
		return console.error(e.message);
	}
};

export const getCurrentUnitsLocationV3 = (id, includeOffDuty) => async dispatch => {
	try {
		dispatch(dispatchLoader());
		return axios
			.get(`dispatch/api/dispatch/CurrentUnitLocationV3/${id}/${includeOffDuty}`)
			.then(async (response) => {
				dispatch(dispatchLoaderFalse())
				if (response.status === 200) {
					const res = await JSON.parse(decrypt(response.data));
					return dispatch(currentUnitSuccess(res));
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
					return dispatch(dispatchLocationAlertCallError());
				}
			})
			.catch(error => {
				dispatch(dispatchLoaderFalse())
				return dispatch(currentUnitError(error));
			});
	} catch (e) {
		dispatch(dispatchLoaderFalse())
		return console.error(e.message);
	}
};

export const getCurrentUnitsLocationRefresh = () => async dispatch => {
	try {
		dispatch(dispatchLoader());
		return axios
			.get(`dispatch/api/dispatch/CurrentUnitLocation`)
			.then(async (response) => {
				// response = JSON.parse(decrypt(response.data));
				if (response.status === 200) {
					const res = await JSON.parse(decrypt(response.data));
					dispatch(dispatchLoaderFalse())
					return dispatch(currentUnitRefreshSuccess(res));
				}
				else {
					dispatch(dispatchLoaderFalse())
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
					return dispatch(dispatchLocationAlertCallError());
				}
			})
			.catch(error => {
				dispatch(dispatchLoaderFalse())
				return dispatch(currentUnitError(error));
			});
	} catch (e) {
		dispatch(dispatchLoaderFalse())
		return console.error(e.message);
	}
};

export const getCurrentUnitsLocationRefreshBGT = (result) => async dispatch => {
	dispatch(dispatchCurrentUnitsRefreshLoader());
	return dispatch(currentUnitRefreshSuccess(result));
};

export const getDispatchCallIcons = () => async dispatch => {
	return axios.get(`dispatch/api/dispatchicon/getCallCategoryIcon`
	)
		.then(res => {
			if (res.status === 200) {
				res.data = JSON.parse(decrypt(res.data))
				dispatch(setCallIconsDetails(res.data));
			}
		})
}

export const getBranchListForUnitsFilter = () => async dispatch => {
	try {
		dispatch(dispatchLoader());
		return axios.get(`dispatch/api/dispatch/Branch`).then(async (response) => {

			if (response.status === 200) {
				dispatch(dispatchLoaderFalse())
				const res = await JSON.parse(decrypt(response.data));
				return dispatch(branchListForUnitsFilterSuccess(res));
			}
			else {
				dispatch(dispatchLoaderFalse())
				response = JSON.parse(decrypt(response.response.data));
				dispatch(showMessage({
					message: response.data.message,
					autoHideDuration: 2000,
					anchorOrigin: {
						vertical: 'top',
						horizontal: 'right'
					},
					variant: 'warning'

				}))
				return dispatch(branchListForUnitsFilterError());
			}
		})
			.catch(error => {
				dispatch(dispatchLoaderFalse())
				return dispatch(branchListForUnitsFilterError(error));
			});
	} catch (e) {
		dispatch(dispatchLoaderFalse())
		return console.error(e.message);
	}
};

export const setBranchListForUnitsFilter = (branchList) => async dispatch => {
	dispatch(saveBranchListForUnitsFilter(branchList));
};

export const getCurrentUnitsLocationOfSelectedBranch = (savedBranchList) => async dispatch => {
	try {
		dispatch(dispatchLoader());
		let callID = savedBranchList.map(branch => branch.branchID);
		return axios.get(`dispatch/api/dispatch/CurrentUnitLocationByBranch/${callID}`)
			.then(async (response) => {
				if (response.status === 200) {
					const res = await JSON.parse(decrypt(response.data));
					dispatch(dispatchLoaderFalse())
					return dispatch(currentUnitRefreshSuccess(res));
				}
				else {
					dispatch(dispatchLoaderFalse())
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
					return dispatch(currentUnitError());
				}
			}).catch(error => {
				dispatch(dispatchLoaderFalse())
				return dispatch(currentUnitError(error));
			});
	} catch (e) {
		return console.error(e.message);
	}
};

export const getDashboardUnitStatusBGT = (result) => async dispatch => {
	return dispatch(dashboardUnitStatusSuccess(result));
};

export const getDashboardEMSUnitBGT = (result) => async dispatch => {
	return dispatch(dashboardEMSUnitSuccess(result));
};

export const setDashboardDisplay = (flag) => async dispatch => {
	return dispatch(dispatchSetDashboardDisplay(flag));
};

export const GetReplayHistoryByCall = (callID) => async dispatch => {
	try {
		dispatch(dispatchReplayHistoryByCallLoader());
		await axios.get(`dispatch/api/dispatch/ReplayHistory/GetReplayHistoryByCall/${callID}`)
			.then(response => {
				if (response.status === 200) {
					if ((JSON.parse(decrypt(response.data))).length > 0) {
						dispatch(showMessage({
							message: 'Call path found', autoHideDuration: 2000,
							anchorOrigin: {
								vertical: 'top',
								horizontal: 'right'
							},
							variant: 'success'
						}));
					}
					else {
						dispatch(showMessage({
							message: 'Call path not found.', autoHideDuration: 2000,
							anchorOrigin: {
								vertical: 'top',
								horizontal: 'right'
							},
							variant: 'warning'
						}));
					}
					return dispatch(replayHistoryByCallSuccess(JSON.parse(decrypt(response.data)).sort((a, b) => (a.unitName > b.unitName) ? 1 : -1)));
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
					return dispatch(replayHistoryByCallError());
				}
			})
			.catch(error => {
				dispatch(replayHistoryByCallError(error));
			});
	} catch (e) {
		return console.error(e.message);
	}
};

export const setDispatchNumber = (result) => async dispatch => {
	return dispatch(setDispatchNumberData(result));
};

export const ClearCallData = () => async dispatch => {
	// return dispatch(clearCallData());
};

export const getNonCallStatus = () => async dispatch => {
	try {
		return axios.get(`dispatch/api/dispatch/getNonCallStatus`)
			.then(async (response) => {
				if (response.status === 200) {
					const res = await JSON.parse(decrypt(response.data));
					// const res = await JSON.parse((response.data));
					return dispatch(setNonCallStatus(res));
				}
				else {
					// response = JSON.parse(decrypt(response.response.data));
					// dispatch(showMessage({
					// 	message: `getNonCallStatus: ${response.data.message}`,
					// 	autoHideDuration: 2000,
					// 	anchorOrigin: {
					// 		vertical: 'top',
					// 		horizontal: 'right'
					// 	},
					// 	variant: 'error'

					// }))
					return dispatch(setNonCallStatus([]));
				}
			})
			.catch(error => {
				dispatch(showMessage({
					message: `getNonCallStatus: ${response.data.message}`,
					autoHideDuration: 2000,
					anchorOrigin: {
						vertical: 'top',
						horizontal: 'right'
					},
					variant: 'error'

				}))
				return dispatch(setNonCallStatus([]));
			});
	} catch (e) {
		dispatch(showMessage({
			message: `getNonCallStatus: ${e.message}`,
			autoHideDuration: 2000,
			anchorOrigin: {
				vertical: 'top',
				horizontal: 'right'
			},
			variant: 'error'

		}))
		return dispatch(setNonCallStatus([]));
	}
};

export const PostNonCallStatus = (body, user, status) => async dispatch => {
	try {
		return axios.post(`dispatch/api/dispatch/PostNonCallStatus`, (encrypt(JSON.stringify(body))))
			.then(async (response) => {
				if (response.status === 200) {
					const res = await JSON.parse(decrypt(response.data));
					dispatch(GetUserCurrentStatus())
					dispatch(showMessage({
						message: "Status Updated Successfully",
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'success',

					}));
					await dispatch(
						newUserAudit({ activity: `Status Change: ${status}`, user: user, })
					);
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
				}
			})
			.catch(error => {
				return console.log(error.message);
			});
	} catch (e) {
		return console.error(e.message);
	}
};

export const setSearchData = (data) => async dispatch => {
	return dispatch(SetSearchData(data));
};

export const getDispatchCodeList = () => async dispatch => {
	try {
		dispatch(dispatchLoader());
		return axios.get(`dispatch/api/dispatch/DispatchCodeList`)
			.then(async (response) => {
				if (response.status === 200) {
					response = JSON.parse(decrypt(response.data));
					return dispatch(setlstDispatchTransportTo(response));
				}
				else {
					// response = JSON.parse(decrypt(response.data));
					// return dispatch(showMessage({
					// 	message: response.data.message,
					// 	autoHideDuration: 2000,
					// 	anchorOrigin: {
					// 		vertical: 'top',
					// 		horizontal: 'right'
					// 	},
					// 	variant: 'warning'

					// }))
				}
			})
			.catch(error => {
				return
				// return dispatch(showMessage({
				// 	message: error.message,
				// 	autoHideDuration: 2000,
				// 	anchorOrigin: {
				// 		vertical: 'top',
				// 		horizontal: 'right'
				// 	},
				// 	variant: 'warning'

				// }))
			});
	} catch (e) {
		return
		// return dispatch(showMessage({
		// 	message: e.message,
		// 	autoHideDuration: 2000,
		// 	anchorOrigin: {
		// 		vertical: 'top',
		// 		horizontal: 'right'
		// 	},
		// 	variant: 'warning'

		// }))
	}
};

export const GetUserCurrentStatus = () => async dispatch => {
	try {
		return axios.get(`dispatch/api/dispatch/GetUserCurrentStatus`)
			.then(async (response) => {
				if (response.status === 200) {
					response = JSON.parse(decrypt(response.data));
					return dispatch(setDispatchUserCurrentStatus(response));
				}
				else {
					response = JSON.parse(decrypt(response.data));
					return dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
				}
			})
			.catch(error => {
				return;
			});
	} catch (e) {
		return;
	}
};

export const updateUserLastLoginById = (body) => async dispatch => {
	try {
		return axios.post(`admin/api/users/updateUserLastLoginById`, (encrypt(JSON.stringify(body))))
			.then(async (response) => {
				if (response.status === 200) {
					response = JSON.parse(decrypt(response.data));
				}
				else {
					response = JSON.parse(decrypt(response.data));
					return dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
				}
			})
			.catch(error => {
				return;
			});
	} catch (e) {
		return;
	}
};

export const GetOnDutyLists = () => async dispatch => {
	try {
		dispatch(dispatchLoader());
		return axios.get(`dispatch/api/dispatch/GetOnDutyLists`)
			.then(async (response) => {
				dispatch(dispatchLoaderFalse());
				if (response.status === 200) {
					response = JSON.parse(decrypt(response.data));
					dispatch(setOnDutyList(response));
					return dispatch(setOnDutyListSuccess(true));
				}
				else {
					return response = JSON.parse(decrypt(response.data));
					// return dispatch(showMessage({
					// 	message: response.data.message,
					// 	autoHideDuration: 2000,
					// 	anchorOrigin: {
					// 		vertical: 'top',
					// 		horizontal: 'right'
					// 	},
					// 	variant: 'warning'

					// }))
				}
			})
			.catch(error => {
				return dispatch(dispatchLoaderFalse());
				// return dispatch(showMessage({
				// 	message: error.message,
				// 	autoHideDuration: 2000,
				// 	anchorOrigin: {
				// 		vertical: 'top',
				// 		horizontal: 'right'
				// 	},
				// 	variant: 'error'

				// }))
			});
	} catch (e) {
		return dispatch(dispatchLoaderFalse());
		// return dispatch(showMessage({
		// 	message: e.message,
		// 	autoHideDuration: 2000,
		// 	anchorOrigin: {
		// 		vertical: 'top',
		// 		horizontal: 'right'
		// 	},
		// 	variant: 'error'

		// }))
	}
};

export const PutOffDuty = (flag, user) => async dispatch => {
	try {
		dispatch(dispatchLoader());
		return axios.get(`dispatch/api/dispatch/PutOffDuty`)
			.then(async (response) => {
				dispatch(dispatchLoaderFalse());
				if (response.status === 200) {
					response = JSON.parse(decrypt(response.data));
					dispatch(GetUserCurrentStatus())
					dispatch(showMessage({
						message: "Status Updated Successfully",
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'center'
						},
						variant: 'success'

					}))
					await dispatch(
						newUserAudit({ activity: "Status Change: Off Duty", user: user, })
					);
					if (flag == true) return dispatch(logoutUser());
				}
				else {
					response = JSON.parse(decrypt(response.data));
					return dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
				}
			})
			.catch(error => {
				dispatch(dispatchLoaderFalse());
				return dispatch(showMessage({
					message: error.message,
					autoHideDuration: 2000,
					anchorOrigin: {
						vertical: 'top',
						horizontal: 'right'
					},
					variant: 'error'

				}))
			});
	} catch (e) {
		dispatch(dispatchLoaderFalse());
		return dispatch(showMessage({
			message: e.message,
			autoHideDuration: 2000,
			anchorOrigin: {
				vertical: 'top',
				horizontal: 'right'
			},
			variant: 'error'

		}))
	}
};

export const PutOnDutys = (body, user) => async dispatch => {
	try {
		dispatch(dispatchLoader());
		return axios.post(`dispatch/api/dispatch/PutOnDutys`, (encrypt(JSON.stringify(body))))
			.then(async (response) => {
				dispatch(dispatchLoaderFalse());
				if (response.status === 200) {
					const res = await JSON.parse(decrypt(response.data));
					dispatch(setPutOnDutySuccess())
					await dispatch(GetUserCurrentStatus())
					dispatch(showMessage({
						message: "Status Updated Successfully",
						autoHideDuration: 1500,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'center'
						},
						variant: 'success',
					}))
					await dispatch(
						newUserAudit({ activity: "Status Change: On Duty", user: user, })
					);
				}
				else {
					dispatch(dispatchLoaderFalse());
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
				}
			})
			.catch(error => {
				dispatch(dispatchLoaderFalse());
				return console.log(error.message);;
			});
	} catch (e) {
		dispatch(dispatchLoaderFalse());
		return console.error(e.message);
	}
};

export const PutyOnDutyAndStartTrafficAndSecurityCheckCall = (body, user, isTrafficCall, unitID) => async dispatch => {
	try {
		dispatch(dispatchLoader());
		return axios.post(`dispatch/api/dispatch/PutOnDutys`, (encrypt(JSON.stringify(body))))
			.then(async (response) => {
				if (response.status === 200) {
					const action = !isTrafficCall ? securityCheck() : trafficStop();
					dispatch(action);
					if (unitID !== undefined && unitID !== 0) {
						dispatch(GetClosestLocationByUnit(unitID));
					}
					dispatch(dispatchLoaderFalse());
					dispatch(
						newUserAudit({ activity: "Status Change: On Duty", user: user, })
					);
				}
				else {
					dispatch(dispatchLoaderFalse());
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
				}
			})
			.catch(error => {
				dispatch(dispatchLoaderFalse());
				return console.log(error.message);;
			});
	} catch (e) {
		dispatch(dispatchLoaderFalse());
		return console.error(e.message);
	}
};

export const AddDispatchAttachment = (formData, callId) => async dispatch => {
	try {
		dispatch(dispatchLoader());
		return axios.post(`dispatch/api/dispatch/AddAttachment`, formData, {
			headers: {
				'Content-Type': 'multipart/form-data',
				Authorization: `Bearer ${Cookies.get('jwt_access_token')}`
			}
		})
			.then(async (response) => {
				dispatch(dispatchLoaderFalse())
				if (response.status === 200) {
					dispatch(GetAttachmentsByCallId(callId));
					const res = await JSON.parse(decrypt(response.data));
					return dispatch(showMessage({
						message: res.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'success'

					}))
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					return dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
				}
			})
			.catch(error => {
				return dispatch(dispatchLoaderFalse())
				// return dispatch(showMessage({
				// 	message: error.message,
				// 	autoHideDuration: 2000,
				// 	anchorOrigin: {
				// 		vertical: 'top',
				// 		horizontal: 'right'
				// 	},
				// 	variant: 'error'

				// }))
			});
	} catch (e) {
		return dispatch(dispatchLoaderFalse())
		// return dispatch(showMessage({
		// 	message: e.message,
		// 	autoHideDuration: 2000,
		// 	anchorOrigin: {
		// 		vertical: 'top',
		// 		horizontal: 'right'
		// 	},
		// 	variant: 'error'

		// }))
	}
};

export const GetAttachmentsByCallId = (callId) => async dispatch => {
	try {
		//dispatch(dispatchLoader());
		return axios.get(`dispatch/api/dispatch/GetAttachments/${callId}`)
			.then(async (response) => {
				//dispatch(dispatchLoaderFalse());
				if (response.status === 200) {
					response.data = JSON.parse(decrypt(response.data));
					dispatch(setDispatchAttachments(response.data))
				}
				else {
					response = JSON.parse(decrypt(response.data));
					return dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
				}
			})
			.catch(error => {
				//dispatch(dispatchLoaderFalse());
				return;
				// return dispatch(showMessage({
				// 	message: error.message,
				// 	autoHideDuration: 2000,
				// 	anchorOrigin: {
				// 		vertical: 'top',
				// 		horizontal: 'right'
				// 	},
				// 	variant: 'error'

				// }))
			});
	} catch (e) {
		//dispatch(dispatchLoaderFalse());
		return
		// return dispatch(showMessage({
		// 	message: e.message,
		// 	autoHideDuration: 2000,
		// 	anchorOrigin: {
		// 		vertical: 'top',
		// 		horizontal: 'right'
		// 	},
		// 	variant: 'error'

		// }))
	}
};

export const DownLoadAttachmentByChildIdFileId = (childIDFileID) => async dispatch => {
	try {
		//dispatch(dispatchLoader());
		return axios.get(`dispatch/api/dispatch/DownLoadAttachment/${childIDFileID}`)
			.then(async (response) => {
				//dispatch(dispatchLoaderFalse());
				if (response.status === 200) {
					response.data = JSON.parse(decrypt(response.data));
					dispatch(setDownloadAttachmentData(response.data))
				}
				else {
					response = JSON.parse(decrypt(response.data));
					return dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
				}
			})
			.catch(error => {
				return
				//dispatch(dispatchLoaderFalse());
				// return dispatch(showMessage({
				// 	message: error.message,
				// 	autoHideDuration: 2000,
				// 	anchorOrigin: {
				// 		vertical: 'top',
				// 		horizontal: 'right'
				// 	},
				// 	variant: 'error'

				// }))
			});
	} catch (e) {
		//dispatch(dispatchLoaderFalse());
		return
		// return dispatch(showMessage({
		// 	message: e.message,
		// 	autoHideDuration: 2000,
		// 	anchorOrigin: {
		// 		vertical: 'top',
		// 		horizontal: 'right'
		// 	},
		// 	variant: 'error'

		// }))
	}
};

export const getAgoraRtcToken = (channelName, uid, callUnits, selectedCall, socketApiURL) => async dispatch => {
	try {
		dispatch(dispatchLoader());
		return axios.get(`dispatch/api/videocalls/GetrtcToken/${channelName}/${uid}`)
			.then(async (response) => {
				dispatch(dispatchLoaderFalse());
				if (response.status === 200) {
					response = JSON.parse(decrypt(response.data));
					dispatch(setAgoraTokenSuccess(response.rtcToken));
					if (callUnits.length > 0) {
						dispatch(videoCalling(channelName, uid, callUnits, selectedCall, socketApiURL))
					}
				}
				else {
					dispatch(dispatchLoaderFalse());
					dispatch(setAgoraTokenFailed(null))
					response = JSON.parse(decrypt(response.data));
					return dispatch(showMessage({
						message: response.data.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
				}
			})
			.catch(error => {
				dispatch(dispatchLoaderFalse());
				return dispatch(setAgoraTokenFailed(null))
			});
	} catch (e) {
		dispatch(dispatchLoaderFalse());
		return dispatch(setAgoraTokenFailed(null))
	}
};

export const VideoCallData = (data) => async dispatch => {
	return dispatch(setvideoCallData(data));
};

export const videoCallFlag = (flag) => async dispatch => {
	return dispatch(setvideoCallFlag(flag));
};

export const trafficStop = () => async (dispatch) => {
	try {
		dispatch(dispatchTrafficStopCallSuccessValue(false));
		dispatch(dispatchLoader());
		const res = await axios.post(`dispatch/api/trafficstop/StartTrafficStopCall`);
		if (res.status === 200) {
			const decryptedData = JSON.parse(decrypt(res.data));
			dispatch(dispatchLoaderFalse());
			if (decryptedData !== undefined && decryptedData !== null) {
				dispatch(dispatchTrafficStopCallSuccess(decryptedData));
				dispatch(dispatchTrafficStopCallSuccessValue(true));
				return true;
			} else {
				dispatch(dispatchLoaderFalse());
				return false;
			}
		} else {
			dispatch(dispatchLoaderFalse());
			const errorData = JSON.parse(decrypt(res.response.data));
			return false;
		}
	} catch (error) {
		dispatch(dispatchLoaderFalse());
		return false;
	}
};

export const transportCall = () => async (dispatch) => {
	try {
		dispatch(dispatchLoader());
		await axios.post(`dispatch/api/trafficstop/StartTransportOfficerCall`, encrypt(JSON.stringify(data)))
			.then(async (res) => {
				if (res.status == 200) {
					res.data = await JSON.parse(decrypt(res.data));
					dispatch(dispatchTransportCallSuccess(res.data))
					return dispatch(dispatchLoaderFalse());
				}
				else {
					res = JSON.parse(decrypt(res.response.data));
					dispatch(dispatchLoaderFalse());
				}
			}).catch(error => {
				dispatch(dispatchLoaderFalse());
				return console.error(error);
			});
	}
	catch (e) {
		return console.error(e.message);
	}
};

export const transportMedicalCall = () => async (dispatch) => {
	try {
		await axios.post(`dispatch/api/trafficstop/StartTransportMedicalCall`)
			.then(async (res) => {
				if (res.status == 200) {
					res.data = await JSON.parse(decrypt(res.data));
					dispatch(dispatchTransportMedicalCallSuccess(res.data))
				}
				else {
					res = JSON.parse(decrypt(res.response.data));
				}
			}).catch(error => {
				return console.error(error);
			});
	}
	catch (e) {
		return console.error(e.message);
	}
};

export const securityCheck = () => async (dispatch) => {
	try {
		dispatch(dispatchSecurityCallSuccessValue(false));
		dispatch(dispatchLoader());
		const res = await axios.post(`dispatch/api/trafficstop/StartSecurityCheckCall`);
		if (res.status === 200) {
			const decryptedData = JSON.parse(decrypt(res.data)); // Decrypt the response data
			debugger
			if (decryptedData !== undefined && decryptedData !== null) {
				dispatch(dispatchLoaderFalse());
				dispatch(dispatchSecurityCallSuccessValue(true));
				await dispatch(dispatchSecurityCheckSuccess(decryptedData));
				return true;
			} else {
				dispatch(dispatchLoaderFalse());
				return false;
			}
		} else {
			dispatch(dispatchLoaderFalse());
			const errorData = JSON.parse(decrypt(res.response.data));
			return false;
		}
	} catch (error) {
		dispatch(dispatchLoaderFalse());
		return false;
	}
};

export const getProbableCause = () => async (dispatch) => {
	const agencyCode = localStorage.getItem('agencyCode');
	try {
		await axios.get(`admin/api/probableCause/getProbableCause/${agencyCode}`)
			.then(async (res) => {
				if (res.status == 200) {
					res.data = await JSON.parse(decrypt(res.data));
					dispatch(dispatchProbableCause(res.data))
				}
				else {
					// res = JSON.parse(decrypt(res.response.data));
					// dispatch(dispatchProbableCause([]))
					//console.log(res.data);
				}
			}).catch(error => {
				return console.error(error);
			});
	}
	catch (e) {
		return console.error(e.message);
	}
};

export const GetTrafficStopDispositions = (pIncludeDeleted) => async (dispatch) => {
	try {
		await axios.get(`dispatch/api/trafficstop/GetTrafficStopDispositions/${pIncludeDeleted}`)
			.then(async (res) => {
				if (res.status == 200) {
					res.data = await JSON.parse(decrypt(res.data));
					dispatch(setCallDispositions(res.data));
					dispatch(dispatchTrafficStopCallSuccessValue(false));
				}
				else {
					res = JSON.parse(decrypt(res.response.data));
					dispatch(setCallDispositions([]))
				}
			}).catch(error => {
				return console.error(error);
			});
	}
	catch (e) {
		return console.error(e.message);
	}
};

export const GetTrafficStopReasons = (pIncludeDeleted) => async (dispatch) => {
	try {
		await axios.get(`dispatch/api/trafficstop/GetTrafficStopReasons/${pIncludeDeleted}`)
			.then(async (res) => {
				if (res.status == 200) {
					res.data = await JSON.parse(decrypt(res.data));
					dispatch(setTrafficStopReasons(res.data))
				}
				else {
					res = JSON.parse(decrypt(res.response.data));
					dispatch(setTrafficStopReasons([]))
				}
			}).catch(error => {
				return console.error(error);
			});
	}
	catch (e) {
		return console.error(e.message);
	}
};

export const GetClosestLocationByUnit = (unitId) => async dispatch => {
	try {
		dispatch(dispatchLoader());
		return axios.get(`dispatch/api/trafficstop/GetClosestLocationByUnit/${unitId}`)
			.then(async (response) => {
				if (response.status === 200) {
					response = JSON.parse(decrypt(response.data));
					if (response !== null) {
						dispatch(setClosestLocationByUnit(response));
					}
					dispatch(dispatchLoaderFalse());
				}
				else {
					response = JSON.parse(decrypt(response.data));
					dispatch(dispatchLoaderFalse());
					return dispatch(showMessage({
						message: `GetClosestLocationByUnit : ${response.data.message}`,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
				}
			})
			.catch(error => {
				dispatch(dispatchLoaderFalse());
				return dispatch(showMessage({
					message: `GetClosestLocationByUnit : ${error.message}`,
					autoHideDuration: 2000,
					anchorOrigin: {
						vertical: 'top',
						horizontal: 'right'
					},
					variant: 'warning'

				}))
			});
	} catch (e) {
		dispatch(dispatchLoaderFalse());
		return dispatch(showMessage({
			message: `GetClosestLocationByUnit : ${e.message}`,
			autoHideDuration: 2000,
			anchorOrigin: {
				vertical: 'top',
				horizontal: 'right'
			},
			variant: 'warning'

		}))
	}
};

export const SaveTrafficStopReasonForCall = (body) => async (dispatch) => {
	try {
		dispatch(dispatchTrafficStopReasonLoader(true))
		await axios.post(`dispatch/api/trafficstop/SaveTrafficStopReasonForCall`, encrypt(JSON.stringify(body)))
			.then(async (res) => {
				dispatch(dispatchTrafficStopReasonLoader(false))
				if (res.status == 200) {
					res.data = await JSON.parse(decrypt(res.data));
					return dispatch(showMessage({
						message: `Traffic stop reason saved successfully`,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'success'
					}))
				}
				else {
					res = JSON.parse(decrypt(res.response.data));
				}
			}).catch(error => {
				dispatch(dispatchTrafficStopReasonLoader(false))
				return dispatch(showMessage({
					message: `SaveTrafficStopReasonForCall Failed: ${error.message}`,
					autoHideDuration: 2000,
					anchorOrigin: {
						vertical: 'top',
						horizontal: 'right'
					},
					variant: 'warnig'
				}))
			});
	}
	catch (e) {
		dispatch(dispatchTrafficStopReasonLoader(false))
		return dispatch(showMessage({
			message: `SaveTrafficStopReasonForCall Failed: ${e.message}`,
			autoHideDuration: 2000,
			anchorOrigin: {
				vertical: 'top',
				horizontal: 'right'
			},
			variant: 'warnig'
		}))
	}
};

export const ClearTrafficStopCallWithDisposition = (body) => async (dispatch) => {
	try {
		dispatch(dispatchTrafficStopDispositionLoader(true))
		await axios.post(`dispatch/api/trafficstop/ClearTrafficStopCallWithDisposition`, encrypt(JSON.stringify(body)))
			.then(async (res) => {
				dispatch(dispatchTrafficStopDispositionLoader(false))
				if (res.status == 200) {
					res.data = await JSON.parse(decrypt(res.data));
					await dispatch(dispatchCallDispositionSuccess(true));
					dispatch(getDispatchCalls());
					return dispatch(showMessage({
						message: `Call Disposed successfully`,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'success'
					}))
				}
				else {
					dispatch(dispatchCallDispositionSuccess(false));
					res = JSON.parse(decrypt(res.response.data));
				}
			}).catch(error => {
				dispatch(dispatchTrafficStopDispositionLoader(false))
				return dispatch(showMessage({
					message: `ClearTrafficStopCallWithDisposition Failed: ${error.message}`,
					autoHideDuration: 2000,
					anchorOrigin: {
						vertical: 'top',
						horizontal: 'right'
					},
					variant: 'warnig'

				}))
			});
	}
	catch (e) {
		dispatch(dispatchTrafficStopDispositionLoader(false))
		return dispatch(showMessage({
			message: `ClearTrafficStopCallWithDisposition Failed: ${e.message}`,
			autoHideDuration: 2000,
			anchorOrigin: {
				vertical: 'top',
				horizontal: 'right'
			},
			variant: 'warnig'

		}))
	}
};

export const SaveStopLocation = (callId, unitId) => async (dispatch) => {
	try {
		dispatch(dispatchLoader(true))
		await axios.get(`dispatch/api/trafficstop/SaveStopLocation/${callId}/${unitId}`)
			.then(async (res) => {
				if (res.status == 200) {
					dispatch(dispatchLoaderFalse(false))
					dispatch(getDispatchCallDetails(callId))
					return dispatch(showMessage({
						message: `Stop Location saved successfully`,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'success'

					}))
				}
			}).catch(error => {
				dispatch(dispatchLoaderFalse())
				return dispatch(showMessage({
					message: `$SaveStopLocation: ${error.message}`,
					autoHideDuration: 2000,
					anchorOrigin: {
						vertical: 'top',
						horizontal: 'right'
					},
					variant: 'warnig'

				}))
			});
	}
	catch (e) {
		dispatch(dispatchLoaderFalse())
		return console.error(e.message);
	}
};

export const SaveAddressPointAsCallAddress = (value, callID) => async (dispatch) => {
	try {
		dispatch(dispatchLoader());
		let data = {
			"CallID": callID,
			"AddressPointID": value.addressPointID,
			"LocationID": value.locationID,
			"IntersectionID": value.intersectionID
		}
		console.log('data', data);
		await axios.post(`dispatch/api/trafficstop/SaveAddressPointAsCallAddress`, encrypt(JSON.stringify(data)))
			.then(async (res) => {
				if (res.status == 200) {
					res.data = JSON.parse(decrypt(res.data));
					dispatch(getDispatchCallDetails(callID))
					dispatch(dispatchLoaderFalse())
					dispatch(setSelectedClosestLocation(value))
					return dispatch(showMessage({
						message: `Call Address saved successfully`,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'success'
					}))
				} else {
				}
			}).catch(error => {
				dispatch(dispatchLoaderFalse())
				return dispatch(showMessage({
					message: `$SaveAddressPointAsCallAddress: ${error.message}`,
					autoHideDuration: 2000,
					anchorOrigin: {
						vertical: 'top',
						horizontal: 'right'
					},
					variant: 'warnig'

				}))
			});
	}
	catch (e) {
		dispatch(dispatchLoaderFalse())
		return console.error(e.message);
	}
};

export const SaveAddressForCall = (callID, address) => async dispatch => {
	try {
		dispatch(dispatchLoader());
		return axios.post(`dispatch/api/trafficstop/SaveAddressForCall`, encrypt(JSON.stringify(address)))
			.then(async (response) => {
				if (response.status === 200) {
					var callDetails = await dispatch(getDispatchCallDetails(callID));
					let value =
					{
						placeName: callDetails.payload.callLocation,
						description: "",
						latitude: callDetails.payload.latitude,
						longitude: callDetails.payload.longitude
					}
					response = JSON.parse(decrypt(response.data));
					dispatch(dispatchLoaderFalse());
					return dispatch(setSelectedClosestLocation(value))
				}
				else {
					response = JSON.parse(decrypt(response.data));
					dispatch(dispatchLoaderFalse());
					return dispatch(showMessage({
						message: `SaveAddressForCall : ${response.data.message}`,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
				}
			})
			.catch(error => {
				dispatch(dispatchLoaderFalse());
				return dispatch(showMessage({
					message: `SaveAddressForCall : ${error.message}`,
					autoHideDuration: 2000,
					anchorOrigin: {
						vertical: 'top',
						horizontal: 'right'
					},
					variant: 'warning'

				}))
			});
	} catch (e) {
		return dispatch(showMessage({
			message: `SaveAddressForCall : ${e.message}`,
			autoHideDuration: 2000,
			anchorOrigin: {
				vertical: 'top',
				horizontal: 'right'
			},
			variant: 'warning'
		}))
	}
};

export const AddTrafficPerson = (body) => async (dispatch) => {
	try {
		dispatch(dispatchPersonLoader(true))
		let callID = body.callID;
		await axios.post(`dispatch/api/trafficstop/AssociatedPerson/AddTrafficPerson`, encrypt(JSON.stringify(body)))
			.then(async (res) => {
				dispatch(dispatchPersonLoader(false))
				if (res.status == 200) {
					dispatch(showMessage({
						message: "Associated Person Added Successfully",
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'success',

					}))
					dispatch(getDispatchCallDetails(callID))
				}
				else {
					res = JSON.parse(decrypt(res.response.data));
					dispatch(showMessage({
						message: res.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning',

					}))
					dispatch(getDispatchCallDetails(callID))
				}
			}).catch(error => {
				dispatch(dispatchPersonLoader(false))
				return console.error(error);
			});
	}
	catch (e) {
		dispatch(dispatchPersonLoader(false))
		return console.error(e.message);
	} finally {
		dispatch(dispatchPersonLoader(false))
	}
};

export const AddTrafficVehicle = (data) => async dispatch => {
	try {
		dispatch(dispatchVehicleLoader(true));
		const callID = data.CallID;
		await axios.post(`dispatch/api/dispatchvehicle/AddVehicleInvolved`, encrypt(JSON.stringify(data)))
			.then(response => {
				if (response.status === 200) {
					response.data = JSON.parse(decrypt(response.data));
					dispatch(getDispatchCallDetails(callID, true));
					dispatch(dispatchVehicleLoader(false));
					dispatch(showMessage({
						message: "Associated Vehicle Added Successfully.",
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'success'
					}))
					return;
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'
					}))
					return;
				}
			}).catch(error => {
				dispatch(dispatchVehicleLoader(false))
				return dispatch(showMessage({
					message: error.message,
					autoHideDuration: 2000,
					anchorOrigin: {
						vertical: 'top',
						horizontal: 'right'
					},
					variant: 'warning'
				}))
			});
	} catch (e) {
		dispatch(dispatchVehicleLoader(false))
		return dispatch(showMessage({
			message: error.message,
			autoHideDuration: 2000,
			anchorOrigin: {
				vertical: 'top',
				horizontal: 'right'
			},
			variant: 'warning'
		}))
	} finally {
		dispatch(dispatchVehicleLoader(false))
	}
};

export const UpdateVehicleInvolved = (data) => async dispatch => {
	try {
		dispatch(dispatchVehicleLoader(true));
		const callID = data.callID;
		await axios.put(`dispatch/api/dispatchvehicle/UpdateVehicleInvolved`, encrypt(JSON.stringify(data)))
			.then(response => {
				if (response.status === 200) {
					response.data = JSON.parse(decrypt(response.data));
					dispatch(getDispatchCallDetails(callID, true));
					dispatch(dispatchVehicleLoader(false));
					dispatch(showMessage({
						message: "Associated Vehicle Updated Successfully.",
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'success'
					}))
					return;
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'
					}))
					return;
				}
			}).catch(error => {
				dispatch(dispatchVehicleLoader(false))
				return dispatch(showMessage({
					message: error.message,
					autoHideDuration: 2000,
					anchorOrigin: {
						vertical: 'top',
						horizontal: 'right'
					},
					variant: 'warning'
				}))
			});
	} catch (e) {
		dispatch(dispatchVehicleLoader(false))
		return dispatch(showMessage({
			message: error.message,
			autoHideDuration: 2000,
			anchorOrigin: {
				vertical: 'top',
				horizontal: 'right'
			},
			variant: 'warning'
		}))
	} finally {
		dispatch(dispatchVehicleLoader(false))
	}
};

export const DeleteInvolvedVehicle = (data) => async dispatch => {
	try {
		dispatch(dispatchVehicleLoader(true));
		const callID = data.callID;
		console.log('data', data);
		await axios.delete(`dispatch/api/dispatchvehicle/DeleteInvolvedVehicle`, { data: encrypt(JSON.stringify(data)) })
			.then(response => {
				if (response.status === 200) {
					response.data = JSON.parse(decrypt(response.data));
					dispatch(getDispatchCallDetails(callID, true));
					dispatch(dispatchVehicleLoader(false));
					dispatch(showMessage({
						message: "Associated Vehicle Deleted Successfully.",
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'success'
					}))
					return;
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(showMessage({
						message: response.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'
					}))
					return;
				}
			}).catch(error => {
				dispatch(dispatchVehicleLoader(false))
				return dispatch(showMessage({
					message: error.message,
					autoHideDuration: 2000,
					anchorOrigin: {
						vertical: 'top',
						horizontal: 'right'
					},
					variant: 'warning'
				}))
			});
	} catch (e) {
		dispatch(dispatchVehicleLoader(false))
		return dispatch(showMessage({
			message: error.message,
			autoHideDuration: 2000,
			anchorOrigin: {
				vertical: 'top',
				horizontal: 'right'
			},
			variant: 'warning'
		}))
	} finally {
		dispatch(dispatchVehicleLoader(false))
	}
};

export const SaveCallActionTaken = (body) => async (dispatch) => {
	try {
		dispatch(dispatchLoader())
		await axios.post(`dispatch/api/trafficstop/SaveCallActionTaken`, encrypt(JSON.stringify(body)))
			.then(async (res) => {
				if (res.status == 200) {
					dispatch(getDispatchCallDetails(body.CallID))
					dispatch(dispatchLoaderFalse())
					dispatch(showMessage({
						message: "Action Saved Successfully",
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'success',
					}))
				}
				else {
					dispatch(dispatchLoaderFalse())
					dispatch(getDispatchCallDetails(body.CallID))
					res = JSON.parse(decrypt(res.response.data));
					dispatch(showMessage({
						message: res.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning',
					}))
				}
			}).catch(error => {
				dispatch(dispatchLoaderFalse())
				return console.error(error);
			});
	}
	catch (e) {
		return console.error(e.message);
	}
};

export const CloseSecurityCheckCall = (body) => async (dispatch) => {
	try {
		dispatch(dispatchLoader())
		let callID = body.CallID;
		await axios.post(`dispatch/api/trafficstop/CloseSecurityCheckCall`, encrypt(JSON.stringify(body)))
			.then(async (res) => {
				dispatch(dispatchLoaderFalse())
				if (res.status == 200) {
					await dispatch(getDispatchCalls());
					res.data = JSON.parse(decrypt(res.data));
					console.log(res.data);
					dispatch(showMessage({
						message: "Call Closed Successfully",
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'success',

					}))
					dispatch(getDispatchCallDetails(callID))
				}
				else {
					res = JSON.parse(decrypt(res.response.data));
					dispatch(showMessage({
						message: res.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning',

					}))
					dispatch(getDispatchCallDetails(callID))
				}
			}).catch(error => {
				dispatch(dispatchLoaderFalse())
				return console.error(error);
			});
	}
	catch (e) {
		dispatch(dispatchLoaderFalse())
		return console.error(e.message);
	}
};

export const GetTrafficStopDispositionsAndTrafficStopReasons = () => async (dispatch) => {
	try {
		await axios.get(`dispatch/api/trafficstop/GetTrafficStopDispositionsAndTrafficStopReasons`)
			.then(async (res) => {
				if (res.status == 200) {
					res.data = await JSON.parse(decrypt(res.data));
					dispatch(setTrafficStopReasons(res.data.trafficStopReasons))
					dispatch(setCallDispositions(res.data.trafficStopDispositions))
				}
				else {
					dispatch(setTrafficStopReasons([]))
					dispatch(setCallDispositions([]))
				}
			}).catch(error => {
				return dispatch(showMessage({
					message: `GetTrafficStopDispositionsAndTrafficStopReasons: ${error.message}`,
					autoHideDuration: 2000,
					anchorOrigin: {
						vertical: 'top',
						horizontal: 'right'
					},
					variant: 'warning',
				}))
			});
	}
	catch (e) {
		return dispatch(showMessage({
			message: `GetTrafficStopDispositionsAndTrafficStopReasons: ${e.message}`,
			autoHideDuration: 2000,
			anchorOrigin: {
				vertical: 'top',
				horizontal: 'right'
			},
			variant: 'warning',
		}))
	}
};

export const CloseDispatchCall = (body) => async (dispatch) => {
	try {
		dispatch(dispatchLoader())
		let callID = body.callID;
		await axios.post(`dispatch/api/dispatch/CloseDispatchCall`, encrypt(JSON.stringify(body)))
			.then(async (res) => {
				dispatch(dispatchLoaderFalse())
				if (res.status == 200) {
					await dispatch(getDispatchCalls());
					res.data = JSON.parse(decrypt(res.data));
					await dispatch(getDispatchCallDetails(callID));
					return dispatch(showMessage({
						message: "Call Closed Successfully",
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'success',

					}));
				}
				else {
					res = JSON.parse(decrypt(res.response.data));
					dispatch(getDispatchCallDetails(callID));
					return dispatch(showMessage({
						message: res.message,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning',

					}))
				}
			}).catch(error => {
				dispatch(dispatchLoaderFalse())
				return console.error(error);
			});
	}
	catch (e) {
		dispatch(dispatchLoaderFalse())
		return console.error(e.message);
	}
};

export const CancelDispatchCall = (callId) => async (dispatch) => {
	try {
		dispatch(dispatchLoader());
		await axios.post(`dispatch/api/trafficstop/CancelDispatchCall/${callId}`)
			.then(async (res) => {
				dispatch(dispatchLoaderFalse());
				if (res.status == 200) {
					res.data = await JSON.parse(decrypt(res.data));
					//await dispatch(getDispatchCalls());
					return dispatch(showMessage({
						message: `Traffic stop cancelled successfully`,
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'success'
					}))
				}
				else {
					res = JSON.parse(decrypt(res.response.data));
				}
			}).catch(error => {
				dispatch(dispatchLoaderFalse());
				return dispatch(showMessage({
					message: `SaveTrafficStopReasonForCall Failed: ${error.message}`,
					autoHideDuration: 2000,
					anchorOrigin: {
						vertical: 'top',
						horizontal: 'right'
					},
					variant: 'warnig'
				}))
			});
	}
	catch (e) {
		dispatch(dispatchLoaderFalse());
		return dispatch(showMessage({
			message: `SaveTrafficStopReasonForCall Failed: ${e.message}`,
			autoHideDuration: 2000,
			anchorOrigin: {
				vertical: 'top',
				horizontal: 'right'
			},
			variant: 'warnig'
		}))
	}
};

export const changeCallsView = (body) => async dispatch => {
	try {
		dispatch(dispatchLoader());
		axios.put("dispatch/api/userPreference/changeCallsView", encrypt(JSON.stringify(body)))
			.then(async res => {
				await dispatch(verifyUserSession());
				dispatch(dispatchLoaderFalse());
			})
			.catch(e => {
				console.log(e);
			})
	} catch (e) {
		console.log(e);
	}
}

export const showNcicSuccessMessage = (message) => async dispatch => {
	try {
		return dispatch(showMessage({
			message: message === "" ? "NCIC login successful." : message, autoHideDuration: 8000,
			anchorOrigin: {
				vertical: 'top',
				horizontal: 'right'
			},
			variant: 'success'
		}));
	} catch (e) {
		return console.error(e.message);
	}
};

export const showNcicFailMessage = (message) => async dispatch => {
	try {
		return dispatch(showMessage({
			message: message === "" ? "NCIC login failed." : message, autoHideDuration: 8000,
			anchorOrigin: {
				vertical: 'top',
				horizontal: 'right'
			},
			variant: 'warning'
		}));
	} catch (e) {
		return console.error(e.message);
	}
};


//Socket Data
export const DispatchAlarmClientInfo = (result) => async dispatch => {
	dispatch(dispatchAlarmClientInfo(result))
};

export const DispatchCallTypeInfo = (result) => async dispatch => {
	dispatch(dispatchCallTypeInfo(result))
};

export const UnitStatusChange = (result) => async dispatch => {
	dispatch(unitStatusChange(result))
};

export const CallUnitTimesEdited = (result) => async dispatch => {
	dispatch(callUnitTimesEdited(result))
};

export const DispatchVehicleDeleted = (result) => async dispatch => {
	dispatch(removeVehicleDeleted(result))
};

export const DispatchVehicleAddUpdate = (result) => async dispatch => {
	dispatch(dispatchVehicleAddUpdate(result))
};

export const RemovePersonAddUpdate = (result) => async dispatch => {
	dispatch(removePersonAddUpdate(result))
};

export const DispatchPersonAddUpdate = (result) => async dispatch => {
	dispatch(dispatchPersonAddUpdate(result))
};

export const CallUnitAdded = (result) => async dispatch => {
	dispatch(callUnitAdded(result))
};

export const RemoveCallNoteDelete = (result) => async dispatch => {
	dispatch(removeCallNoteDelete(result))
};

export const UpdateCallNoteAddUpdate = (result) => async dispatch => {
	dispatch(updateCallNoteAddUpdate(result))
};

export const UpdateCallerInfo = (result) => async dispatch => {
	dispatch(updateCallerInfo(result))
};

export const CallAddressUpdate = (result) => async dispatch => {
	dispatch(callAddressUpdate(result))
};

export const RemoveDispachCallResult = (result) => async dispatch => {
	dispatch(removeDispatchCallResult(result))
};

export const UpdateDispachCallResult = (result) => async dispatch => {
	dispatch(updateDispatchCallResult(result))
};

export const addSearchLog = (body) => async (dispatch) => {
	try {
		dispatch(dispatchLoader());
		await axios.post(`dispatch/api/ncic/NCICSearch/AddSearchLog`, encrypt(JSON.stringify(body)))
			.then(async (res) => {
				dispatch(dispatchLoaderFalse());
				if (res.status == 200) {
					res.data = JSON.parse(decrypt(res.data));
				}
				else {
					res = JSON.parse(decrypt(res.response.data));
				}
			}).catch(error => {
				dispatch(dispatchLoaderFalse())
				return console.error(error);
			});
	}
	catch (e) {
		dispatch(dispatchLoaderFalse())
		return console.error(e.message);
	}
};

export const addSearchResultLog = (body) => async (dispatch) => {
	try {
		dispatch(dispatchLoader());
		await axios.post(`dispatch/api/ncic/NCICSearch/AddSearchResultLog`, encrypt(JSON.stringify(body)))
			.then(async (res) => {
				dispatch(dispatchLoaderFalse());
				if (res.status == 200) {
					res.data = JSON.parse(decrypt(res.data));
				}
				else {
					res = JSON.parse(decrypt(res.response.data));
				}
			}).catch(error => {
				dispatch(dispatchLoaderFalse())
				return console.error(error);
			});
	}
	catch (e) {
		dispatch(dispatchLoaderFalse())
		return console.error(e.message);
	}
};

const initialState = {
	searchResult: false,
	addPinCall: false,
	success: false,
	addNoteSuccess: false,
	refreshData: [],
	pinnedCall: [],
	dataForCurrentMap: [],
	dispatchList: false,
	dispatchCallDetails: false,
	updateMap: false,
	callNotes: [],
	callPersons: [],
	callUnits: [],
	callWreckers: [],
	dispatchIncidents: [],
	vehicles: [],
	currentUnitLocation: [],
	locationHistoryCall: [],
	locationHistoryCount: 0,
	locationAlertCall: [],
	CallIcons: [],
	branchList: [],
	savedBranchList: [],
	numOfficersOnDuty: 0,
	officerStatusList: [],
	officerCurrentList: [],
	officerAvailableList: [],
	displayDashboard: true,
	emsStatusList: [],
	emsCurrentList: [],
	emsAvailableList: [],
	replayHistoryByCall: [],
	callHistoryLoader: false,
	error: {
		username: null,
		password: null
	},
	dispatchNumber: null,
	dispatchCallResultData: [],
	hydrantData: [],
	isHydrantToogle: false,
	nonCallStatus: [],

	// Added by rd 18-01-24
	callInfo: [],
	selectedCall: {},
	myCallInfo: [],
	serachData: [],
	//Added BY RD 31-01-24
	recentCallInfo: [],
	searchCallInfo: [],

	//Added by mansi 19-01-2024
	callDetails: null,

	//Added by mansi 25-01-2024
	isUpdateMap: false,

	//Added by RD 29-01-24
	lstDispatchTransportTo: [],
	//Added by RD 30-01-24
	DispatchUserCurrentStatus: [],
	OnDutyList: null,
	PutOnDutySuccess: false,
	FromCallOnDutySuccess: false,

	CallInfoData: [],
	OnDutyListSuccess: false,
	// Added by rd 21 march 24
	attachmentFiles: [],
	downloadAttachmentData: null,
	agoraToken: null,
	isAgoraTokenSucess: false,
	videoCallData: [],
	videoCallFlag: true,
	ProbableCause: [],
	CallDispositions: [],
	ClosestLocationByUnitList: [],
	selectedClosestLocation: null,
	TrafficStopReasons: [],
	CallDispositionSuccess: false,
	personLoader: false,
	vehicleLoader: false,
	ncicloader: false,
	trafficStopReasonLoader: false,
	trafficStopDispositionLoader: false,
	DispatchUserUnitName: '',
	trafficStopCallSuccess: false,
	securityStopCallSuccess: false,
	improvedNoteResponse: null,
	DispatchNoteSettings: null
};

const prioritySort = (data, sort) => {
	let HighCalls = [];
	let MediumCalls = [];
	let LowCalls = [];

	HighCalls = data.filter(priority => priority.priority === "High");
	MediumCalls = data.filter(priority => priority.priority === "Medium");
	LowCalls = data.filter(priority => priority.priority === "Low");

	if (sort) {
		MediumCalls = MediumCalls.concat(LowCalls);
		return HighCalls.concat(MediumCalls);
	}
	else {
		MediumCalls = MediumCalls.concat(HighCalls);
		return LowCalls.concat(MediumCalls);
	}

}

const pinnedList = (state, data) => {
	let pinCall = [];
	data.filter(value => value.callID === state.pinnedCall.callID).length > 0
		? pinCall = data.filter(value => value.callID === state.pinnedCall.callID)
		: pinCall.push(state.pinnedCall);

	let Calls = [];
	Calls = data.filter(value => value.callID !== state.pinnedCall.callID);
	return pinCall.concat(Calls);
}

const filterSelectedCall = (state, data) => {
	if (data.length > 0) {
		const filterSelectCall = data.filter(call => call.callID === state.selectedCall.callID)
		if (filterSelectCall.length > 0) {
			return filterSelectCall[0];
		}
		else {
			return data[0];
		}
	}
	return []

}

const dispatchCallSlice = createSlice({
	name: 'example',
	initialState,
	reducers: {
		setDispatchNoteSettings: (state, action) => {
			state.DispatchNoteSettings = action.payload;
		},
		setDispatchNoteSettingsError: (state, action) => {
			state.DispatchNoteSettings = null;
		},
		dispatchPinnedCallSuccess: (state, action) => {
			state.addPinCall = true;
			state.pinnedCall = action.payload;
			state.callInfo = pinnedList(state, state.callInfo);
		},
		dispatchCallDispositionSuccess: (state, action) => {
			state.CallDispositionSuccess = action.payload;
		},
		dispatchTrafficStopCallSuccessValue: (state, action) => {
			state.trafficStopCallSuccess = action.payload;
		},
		dispatchSecurityCallSuccessValue: (state, action) => {
			state.securityStopCallSuccess = action.payload;
		},
		dispatchTrafficStopCallSuccess: (state, action) => {
			let y = state.callInfo.filter(x => x.callID == action.payload.callID);
			if (y.length == 0) {
				state.callInfo = [state.pinnedCall.callID ? pinnedList(state, action.payload) : action.payload, ...state.callInfo];
			}
			state.selectedCall = action.payload;
			state.success = true;
			state.dispatchCallDetails = true;
			state.callDetails = action.payload;
			state.callUnits = action.payload.callUnits;
			state.callNotes = action.payload.callNotes;
			state.addNoteSuccess = false;
			state.callPersons = action.payload.callPersons;
			state.callWreckers = action.payload.callWreckers;
			state.dispatchIncidents = action.payload.dispatchIncidents;
			state.vehicles = action.payload.vehicles;
			state.locationHistoryCall = [];
			state.locationHistoryCount = 0;
			state.locationAlertCall = [];
		},
		dispatchTransportCallSuccess: (state, action) => {
			let y = state.callInfo.filter(x => x.callID == action.payload.callID);
			if (y.length == 0) {
				state.callInfo = [state.pinnedCall.callID ? pinnedList(state, action.payload) : action.payload, ...state.callInfo];
			}
			state.selectedCall = action.payload;
			state.success = true;
			state.dispatchCallDetails = true;
			state.callDetails = action.payload;
			state.callUnits = action.payload.callUnits;
			state.callNotes = action.payload.callNotes;
			state.addNoteSuccess = false;
			state.callPersons = action.payload.callPersons;
			state.callWreckers = action.payload.callWreckers;
			state.dispatchIncidents = action.payload.dispatchIncidents;
			state.vehicles = action.payload.vehicles;
			state.locationHistoryCall = [];
			state.locationHistoryCount = 0;
			state.locationAlertCall = [];
		},
		dispatchTransportMedicalCallSuccess: (state, action) => {
			let y = state.callInfo.filter(x => x.callID == action.payload.callID);
			if (y.length == 0) {
				state.callInfo = [state.pinnedCall.callID ? pinnedList(state, action.payload) : action.payload, ...state.callInfo];
			}
			state.selectedCall = action.payload;
			state.success = true;
			state.dispatchCallDetails = true;
			state.callDetails = action.payload;
			state.callUnits = action.payload.callUnits;
			state.callNotes = action.payload.callNotes;
			state.addNoteSuccess = false;
			state.callPersons = action.payload.callPersons;
			state.callWreckers = action.payload.callWreckers;
			state.dispatchIncidents = action.payload.dispatchIncidents;
			state.vehicles = action.payload.vehicles;
			state.locationHistoryCall = [];
			state.locationHistoryCount = 0;
			state.locationAlertCall = [];
		},
		dispatchSecurityCheckSuccess: (state, action) => {
			let y = state.callInfo.filter(x => x.callID == action.payload.callID);
			if (y.length == 0) {
				state.callInfo = [state.pinnedCall.callID ? pinnedList(state, action.payload) : action.payload, ...state.callInfo];
			}
			state.selectedCall = action.payload;
			state.success = true;
			state.dispatchCallDetails = true;
			state.callDetails = action.payload;
			state.callUnits = action.payload.callUnits;
			state.callNotes = action.payload.callNotes;
			state.addNoteSuccess = false;
			state.callPersons = action.payload.callPersons;
			state.callWreckers = action.payload.callWreckers;
			state.dispatchIncidents = action.payload.dispatchIncidents;
			state.vehicles = action.payload.vehicles;
			state.locationHistoryCall = [];
			state.locationHistoryCount = 0;
			state.locationAlertCall = [];
		},
		dispatchUnpinnedCallSuccess: (state, action) => {
			state.pinnedCall = action.payload;
		},
		dispatchSetAllMapView: (state, action) => {
			state.searchResult = true;
			state.dispatchList = true;
			state.dispatchCallDetails = false;
		},
		dispatchSearchHistoryCallSuccess: (state, action) => {
			state.dispatchCallDetails = false;
			state.searchCallInfo = action.payload
		},
		updateSelectedCall: (state, action) => {
			state.selectedCall = action.payload
			state.callDetails = null
		},
		updateSocketSelectedCall: (state, action) => {
			state.selectedCall = action.payload
		},
		dispatchCallInfoUpdate: (state, action) => {
			state.callInfo = state.pinnedCall.callID ? pinnedList(state, action.payload) : action.payload;
			state.myCallInfo = state.pinnedCall.callID ? pinnedList(state, action.payload.filter(call => call.myCallType === 1)) : action.payload.filter(call => call.myCallType === 1)
		},
		dispatchCallSuccess: (state, action) => {
			state.addPinCall = false;
			state.isUpdateMap = false;
			state.dispatchCallDetails = true;
			state.callInfo = state.pinnedCall.callID ? pinnedList(state, action.payload) : action.payload;;
			state.myCallInfo = state.pinnedCall.callID ? pinnedList(state, action.payload.filter(call => call.myCallType === 1)) : action.payload.filter(call => call.myCallType === 1)
			state.selectedCall = filterSelectedCall(state, state.callInfo)
		},
		dispatchCallError: (state, action) => {
			state.success = false;
			state.locationHistoryCall = [];
			state.locationAlertCall = [];
		},
		dispatchRefreshCallSuccess: (state, action) => {
			state.success = true;
			state.addPinCall = false;
			state.callInfo = state.pinnedCall.callID ? pinnedList(state, action.payload) : action.payload;
			state.refreshLoader = false;
		},
		dispatchRefreshCallError: (state, action) => {
			state.success = false;
			state.locationHistoryCall = [];
			state.locationAlertCall = [];
			state.loader = false;
		},
		dispatchRecentCalls: (state, action) => {
			state.recentCallInfo = action.payload
		},
		dispatchMyDispatchCalls: (state, action) => {
			state.success = true;
			state.addPinCall = false;
			state.myCallInfo = state.callInfo.filter(call => call.myCallType === 1);
			state.selectedCall = filterSelectedCall(state, state.myCallInfo)
		},
		dispatchCallPrioritySort: (state, action) => {
			state.success = true;
			state.callInfo = prioritySort(state.callInfo, action.payload);
			state.recentCallInfo = prioritySort(state.recentCallInfo, action.payload);
			state.searchCallInfo = prioritySort(state.searchCallInfo, action.payload);
			state.myCallInfo = prioritySort(state.myCallInfo, action.payload);
		},
		dispatchCallDateSort: (state, action) => {
			state.success = true;
			state.callInfo = action.payload ? state.callInfo.sort((c1, c2) => new Date(c1.receiveDateTime) - new Date(c2.receiveDateTime)).reverse() :
				state.callInfo.sort((c1, c2) => new Date(c1.receiveDateTime) - new Date(c2.receiveDateTime));
			state.recentCallInfo = action.payload ? state.recentCallInfo.sort((c1, c2) => new Date(c1.receiveDateTime) - new Date(c2.receiveDateTime)).reverse() :
				state.recentCallInfo.sort((c1, c2) => new Date(c1.receiveDateTime) - new Date(c2.receiveDateTime));
			state.searchCallInfo = action.payload ? state.searchCallInfo.sort((c1, c2) => new Date(c1.receiveDateTime) - new Date(c2.receiveDateTime)).reverse() :
				state.searchCallInfo.sort((c1, c2) => new Date(c1.receiveDateTime) - new Date(c2.receiveDateTime));
			state.myCallInfo = action.payload ? state.myCallInfo.sort((c1, c2) => new Date(c1.receiveDateTime) - new Date(c2.receiveDateTime)).reverse() :
				state.myCallInfo.sort((c1, c2) => new Date(c1.receiveDateTime) - new Date(c2.receiveDateTime));
		},
		dispatchLocationHistoryCallSuccess: (state, action) => {
			state.locationHistoryCall = action.payload.lstHistory;
			state.locationHistoryCount = action.payload.count;
		},
		dispatchLocationHistoryCallError: (state, action) => {
			state.locationHistoryCall = [];
			state.locationHistoryCount = 0;
			state.error = action.payload;
		},
		dispatchLocationAlertCallSuccess: (state, action) => {
			state.locationAlertCall = action.payload;
		},
		dispatchLocationAlertCallError: (state, action) => {
			state.locationAlertCall = [];
			state.error = action.payload;
		},
		dispatchCallDetailsUpdate: (state, action) => {
			state.callDetails = action.payload;
			state.callUnits = action.payload.callUnits;
			state.callNotes = action.payload.callNotes;
			state.callPersons = action.payload.callPersons;
			state.callWreckers = action.payload.callWreckers;
			state.dispatchIncidents = action.payload.dispatchIncidents;
			state.vehicles = action.payload.vehicles;
			state.locationHistoryCall = [];
			state.locationHistoryCount = 0;
			state.locationAlertCall = [];
		},
		updateCallDetails: (state, action) => {
			state.callDetails = null;
			state.selectedCall = [];
			state.myCallInfo = [];
			state.callUnits = [];
			state.callNotes = [];
			state.addNoteSuccess = false;
			state.callPersons = [];
			state.callWreckers = [];
			state.dispatchIncidents = [];
			state.vehicles = [];
			state.locationHistoryCall = [];
			state.locationHistoryCount = 0;
			state.locationAlertCall = [];
		},
		dispatchCallDetailsSuccess: (state, action) => {
			state.dispatchList = false;
			state.dispatchCallDetails = true;
			state.isUpdateMap = false;
			state.callDetails = action.payload;
			state.callUnits = action.payload.callUnits;
			state.callNotes = action.payload.callNotes;
			state.addNoteSuccess = false;
			state.callPersons = action.payload.callPersons;
			state.callWreckers = action.payload.callWreckers;
			state.dispatchIncidents = action.payload.dispatchIncidents;
			state.vehicles = action.payload.vehicles;
			state.locationHistoryCall = [];
			state.locationHistoryCount = 0;
			state.locationAlertCall = [];
		},
		dispatchCallDetailsError: (state, action) => {
			state.dispatchCallDetails = false;
			state.error = action.payload;
		},
		dispatchUpdatedUnitLocationSuccess: (state, action) => {
			state.updateMap = true;
			state.isUpdateMap = false;
			state.dispatchList = false;
			state.dispatchCallDetails = true;
			state.currentCall = action.payload;
			state.callDetails = action.payload;
			state.callUnits = action.payload.callUnits;
			state.callNotes = action.payload.callNotes;
			state.callPersons = action.payload.callPersons;
			state.vehicles = action.payload.vehicles;
			state.refreshSelectedCallLoader = false;
			state.addNoteSuccess = false;
			state.callWreckers = action.payload.callWreckers;
			state.dispatchIncidents = action.payload.dispatchIncidents;
		},
		dispatchUpdatedUnitLocationError: (state, action) => {
			state.error = action.payload;
		},
		addNoteSuccess: (state, action) => {
			state.addNoteSuccess = true;
		},
		addNoteError: (state, action) => {
			state.addNoteSuccess = false;
			state.error = action.payload;
		},
		dispatchCallForCurrentMapSuccess: (state, action) => {
			state.success = true;
			state.dataForCurrentMap = action.payload;
			state.loader = false;
			state.currentMapRefreshLoader = false;
		},
		dispatchCallForCurrentMapRefreshSuccess: (state, action) => {
			state.success = true;
			state.dataForCurrentMap = action.payload;
			state.currentMapRefreshLoader = false;
		},
		dispatchCallForCurrentMapError: (state, action) => {
			state.success = false;
			state.dataForCurrentMap = [];
			state.loader = false;
			state.currentMapRefreshLoader = false;
		},
		currentUnitSuccess: (state, action) => {
			state.currentUnitLocation = action.payload;
			state.loader = false;
		},
		currentUnitRefreshSuccess: (state, action) => {
			state.currentUnitLocation = action.payload;
			state.currentUnitRefreshLoader = false;
		},
		currentUnitError: (state, action) => {
			state.error = action.payload;
			state.loader = false;
			state.currentUnitRefreshLoader = false;
		},
		// Start Adding Socket data 
		dispatchAlarmClientInfo: (state, action) => {
			if (state.callDetails?.callID === action.payload.CallID) {
			}
		},
		dispatchCallTypeInfo: (state, action) => {
			let y = state.callInfo.filter(x => x.callID == action.payload.callTypeInfo.callId);
			if (y.length > 0) {
				state.callInfo.filter(x => x.callID == action.payload.callTypeInfo.callId)[0].callCategory = action.payload.callTypeInfo.callCategory
				state.callInfo.filter(x => x.callID == action.payload.callTypeInfo.callId)[0].priority = action.payload.callTypeInfo.priority
				state.callInfo.filter(x => x.callID == action.payload.callTypeInfo.callId)[0].callType = action.payload.callTypeInfo.callType
			}
			if (state.callDetails.callID === action.payload.callTypeInfo.callId) {
				state.callDetails.callCategory = action.payload.callTypeInfo.callCategory
				state.callDetails.priority = action.payload.callTypeInfo.priority
				state.callDetails.callType = action.payload.callTypeInfo.callType
				state.selectedCall.callCategory = action.payload.callTypeInfo.callCategory
				state.selectedCall.priority = action.payload.callTypeInfo.priority
				state.selectedCall.callType = action.payload.callTypeInfo.callType
			}
		},
		unitStatusChange: (state, action) => {
			if (state.callDetails?.callID === action.payload.unitStatusMessage.callId) {
				let data = JSON.parse(JSON.stringify(state.callUnits))
				let filteredData = data.filter(x => x.callUnitID === action.payload.unitStatusMessage.callUnitId)
				if (filteredData.length > 0 && action.payload.unitStatusMessage.messageType !== "Cancelled") {
					let indexToReplace = data.findIndex(x => x.callUnitID === action.payload.unitStatusMessage.callUnitId);
					// If the record with the specified callId exists, replace it with the new data
					if (indexToReplace !== -1) {
						// Update the callStatus time as per messageType or callStatus 
						(action.payload.unitStatusMessage.messageType === "Dispatched" || action.payload.unitStatusMessage.messageType === "Received") ? data[indexToReplace].dispatcheDateTime = isEmptyOrNull(action.payload.unitStatusMessage.time) ? data[indexToReplace].dispatcheDateTime : action.payload.unitStatusMessage.time : data[indexToReplace].dispatcheDateTime;
						action.payload.unitStatusMessage.messageType === "Enroute" ? data[indexToReplace].enrouteDateTime = isEmptyOrNull(action.payload.unitStatusMessage.time) ? data[indexToReplace].enrouteDateTime : action.payload.unitStatusMessage.time : data[indexToReplace].enrouteDateTime;
						action.payload.unitStatusMessage.messageType === "Arrived" ? data[indexToReplace].arrivedOnSceneDateTime = isEmptyOrNull(action.payload.unitStatusMessage.time) ? data[indexToReplace].arrivedOnSceneDateTime : action.payload.unitStatusMessage.time : data[indexToReplace].arrivedOnSceneDateTime;
						action.payload.unitStatusMessage.messageType === "Transporting" ? data[indexToReplace].transportingDateTime = isEmptyOrNull(action.payload.unitStatusMessage.time) ? data[indexToReplace].transportingDateTime : action.payload.unitStatusMessage.time : data[indexToReplace].transportingDateTime;
						action.payload.unitStatusMessage.messageType === "Transport Destination" ? data[indexToReplace].arrivedAtTransDestDateTime = isEmptyOrNull(action.payload.unitStatusMessage.time) ? data[indexToReplace].arrivedAtTransDestDateTime : action.payload.unitStatusMessage.time : data[indexToReplace].arrivedAtTransDestDateTime;
						(action.payload.unitStatusMessage.messageType === "Cleared / In-Service" || action.payload.unitStatusMessage.messageType === "Cleared") ? data[indexToReplace].clearedDateTime = isEmptyOrNull(action.payload.unitStatusMessage.time) ? data[indexToReplace].clearedDateTime : action.payload.unitStatusMessage.time : data[indexToReplace].clearedDateTime;
						data[indexToReplace].callStatus = isEmptyOrNull(action.payload.unitStatusMessage.messageType) ? data[indexToReplace].callStatus : action.payload.unitStatusMessage.messageType;
						data[indexToReplace].latitude = isEmptyOrNull(action.payload.unitStatusMessage.latitude) ? data[indexToReplace].latitude : action.payload.unitStatusMessage.latitude;
						data[indexToReplace].longitude = isEmptyOrNull(action.payload.unitStatusMessage.longitude) ? data[indexToReplace].longitude : action.payload.unitStatusMessage.longitude;
						state.callDetails.callUnits = data
						state.callUnits = data
					}
				}
				else {
					let data = JSON.parse(JSON.stringify(state.callUnits))
					if (data) {
						let indexToRemove = data.findIndex(x => x.callUnitID === action.payload.unitStatusMessage.callUnitId)
						if (indexToRemove >= 0) {
							data.splice(indexToRemove, 1)
							state.callUnits = data
						}
					}
				}
			}
		},
		callUnitTimesEdited: (state, action) => {
			if (state.callDetails?.callID === action.payload.unitEdits.callId) {
				let data = JSON.parse(JSON.stringify(state.callUnits))
				let filteredData = data.filter(x => x.unitID === action.payload.unitEdits.unitId && x.persID === action.payload.unitEdits.persId)
				if (filteredData.length > 0) {
					let indexToReplace = data.findIndex(x => x.unitID === action.payload.unitEdits.unitId && x.persID === action.payload.unitEdits.persId);
					// If the record with the specified callId exists, replace it with the new data
					if (indexToReplace !== -1) {
						data[indexToReplace].dispatcheDateTime = isEmptyOrNull(action.payload.unitEdits.dispatcheDateTime) ? data[indexToReplace].dispatcheDateTime : action.payload.unitEdits.dispatcheDateTime;
						data[indexToReplace].enrouteDateTime = isEmptyOrNull(action.payload.unitEdits.enrouteDateTime) ? data[indexToReplace].enrouteDateTime : action.payload.unitEdits.enrouteDateTime;
						data[indexToReplace].arrivedOnSceneDateTime = isEmptyOrNull(action.payload.unitEdits.arrivedOnSceneDateTime) ? data[indexToReplace].arrivedOnSceneDateTime : action.payload.unitEdits.arrivedOnSceneDateTime;
						data[indexToReplace].transportingDateTime = isEmptyOrNull(action.payload.unitEdits.transportingDateTime) ? data[indexToReplace].transportingDateTime : action.payload.unitEdits.transportingDateTime;
						data[indexToReplace].arrivedAtTransDestDateTime = isEmptyOrNull(action.payload.unitEdits.arrivedAtTransDestDateTime) ? data[indexToReplace].arrivedAtTransDestDateTime : action.payload.unitEdits.arrivedAtTransDestDateTime;
						data[indexToReplace].clearedDateTime = isEmptyOrNull(action.payload.unitEdits.clearedDateTime) ? data[indexToReplace].clearedDateTime : action.payload.unitEdits.clearedDateTime;
						data[indexToReplace].transportBegin = action.payload.unitEdits.transportBegin ? data[indexToReplace].transportBegin : action.payload.unitEdits.transportBegin;
						data[indexToReplace].transportEnd = action.payload.unitEdits.transportBegin ? data[indexToReplace].transportEnd : action.payload.unitEdits.transportEnd;
						state.callDetails.callUnits = data
						state.callUnits = data
					}
				}
			}
		},
		removeVehicleDeleted: (state, action) => {
			if (state.callDetails?.callID === action.payload.vehicleInvolvedDelete.callId) {
				let data = JSON.parse(JSON.stringify(state.vehicles))
				if (data) {
					let indexToRemove = data.findIndex(x => x.vehicleInvolvedID === action.payload.vehicleInvolvedDelete.vehicleInvolvedId)
					if (indexToRemove >= 0) {
						data.splice(indexToRemove, 1)
						state.vehicles = data
					}
				}
			}
		},
		dispatchVehicleAddUpdate: (state, action) => {
			if (state.callDetails?.callID === action.payload.vehicleInvolved.callId) {
				let data = JSON.parse(JSON.stringify(state.vehicles))
				let filteredData = data.filter(x => x.vehicleInvolvedID === action.payload.vehicleInvolved.vehicleInvolvedId)
				if (filteredData.length === 0) {
					const Data = action.payload.vehicleInvolved;
					const newObj = { vin: Data.vin, color1: Data.color1, color2: Data.color2, make: Data.make, model: Data.model, modelYear: Data.modelYear, style: Data.style, tagNumber: Data.tagNumber, tagState: Data.tagState, vehicleID: Data.vehicleId, vehicleInvolvedID: Data.vehicleInvolvedId };
					// unshift() method modifies the original array by adding elements to the beginning.1
					state.callDetails.vehicles.unshift(newObj)
					state.vehicles.unshift(newObj)
				}
				else {
					let indexToReplace = data.findIndex(record => record.vehicleInvolvedID === action.payload.vehicleInvolved.vehicleInvolvedId);
					// If the record with the specified callId exists, replace it with the new data
					if (indexToReplace !== -1) {
						const Data = action.payload.vehicleInvolved;
						const newObj = { vin: Data.vin, color1: Data.color1, color2: Data.color2, make: Data.make, model: Data.model, modelYear: Data.modelYear, style: Data.style, tagNumber: Data.tagNumber, tagState: Data.tagState, vehicleID: Data.vehicleId, vehicleInvolvedID: Data.vehicleInvolvedId };
						data[indexToReplace] = newObj;
						state.callDetails.vehicles = data
						state.vehicles = data
					}
				}
			}
		},
		removePersonAddUpdate: (state, action) => {
			if (state.callDetails?.callID === action.payload.personDeleted.callId) {
				let data = JSON.parse(JSON.stringify(state.callPersons))
				if (data) {
					let indexToRemove = data.findIndex(x => x.callPersonID === action.payload.personDeleted.callPersonId)
					if (indexToRemove >= 0) {
						data.splice(indexToRemove, 1)
						state.callPersons = data
					}
				}
			}
		},
		dispatchPersonAddUpdate: (state, action) => {
			if (state.callDetails?.callID === action.payload.person.callId) {
				let data = JSON.parse(JSON.stringify(state.callPersons))
				let filteredData = data.filter(x => x.callPersonID === action.payload.person.callPersonId)
				if (filteredData.length === 0 && action.payload.person.isNew === true) {
					const Data = action.payload.person;
					const newObj = { arrested: Data.arrested, association: Data.association, callPersonID: Data.callPersonId, dob: Data.dob, personName: Data.personName, race: Data.race, sex: Data.sex };
					// unshift() method modifies the original array by adding elements to the beginning.1
					state.callDetails.callPersons.unshift(newObj);
					state.callPersons.unshift(newObj);
				}
				else {
					let indexToReplace = data.findIndex(record => record.callPersonID === action.payload.person.callPersonId);
					// If the record with the specified callId exists, replace it with the new data
					if (indexToReplace !== -1) {
						const Data = action.payload.person;
						const newObj = { arrested: Data.arrested, association: Data.association, callPersonID: Data.callPersonId, dob: Data.dob, personName: Data.personName, race: Data.race, sex: Data.sex };
						data[indexToReplace] = newObj;
						state.callDetails.callPersons = data
						state.callPersons = data
					}
				}
			}
		},
		callUnitAdded: (state, action) => {
			const Data = action.payload.unitAddedDetail;
			if (state.callDetails?.callID === action.payload.unitAddedDetail.callId) {
				const newObj = {
					agencyName: "",
					agencyShortName: Data.agencyShortName,
					altitude: "0",
					arrivedAtTransDestDateTime: Data.arrivedAtTransDestDateTime,
					arrivedOnSceneDateTime: Data.arrivedOnSceneDateTime,
					callStatus: Data.callStatus,
					callUnitID: Data.callUnitId,
					clearedDateTime: Data.transportingDateTime,
					dispatchNumber: Data.dispatchNumber,
					dispatcheDateTime: Data.dispatcheDateTime,
					displayName: Data.displayName,
					enrouteDateTime: Data.enrouteDateTime,
					hasLocation: Data.hasLocation,
					heading: Data.heading,
					isPrimary: Data.isPrimary,
					lastLocationDate: Data.lastLocationDate,
					latitude: Data.latitude,
					longitude: Data.longitude,
					persID: Data.persId,
					receivedDateTime: Data.receivedDateTime,
					speed: "0",
					transportBegin: "0.000",
					transportDest: "",
					transportEnd: "0.000",
					transportingDateTime: Data.transportingDateTime,
					unitBranchName: Data.unitBranchName,
					unitID: Data.unitId,
					unitName: Data.unitNumber,
					unitNumber: Data.unitName,
					unitType: Data.unitType,
					userID: Data.userId,
				}
				let data = JSON.parse(JSON.stringify(state.callUnits))
				let filteredData = data.filter(x => x.callUnitID === action.payload.unitAddedDetail.callUnitId)
				if (filteredData.length === 0) {
					// unshift() method modifies the original array by adding elements to the beginning.1
					state.callDetails.callUnits.unshift(newObj);
					state.callUnits.unshift(newObj);
				}
				else {
					let indexToReplace = data.findIndex(record => record.callUnitID === action.payload.unitAddedDetail.callUnitId);
					// If the record with the specified callId exists, replace it with the new data
					if (indexToReplace !== -1) {
						data[indexToReplace] = newObj;
						state.callDetails.callUnits = data
						state.callUnits = data
					}
				}
			}
		},
		removeCallNoteDelete: (state, action) => {
			if (state.callDetails?.callID === action.payload.callNoteDeleted.callId) {
				let data = JSON.parse(JSON.stringify(state.callNotes))
				if (data) {
					let indexToRemove = data.findIndex(x => x.noteID === action.payload.callNoteDeleted.noteId)
					if (indexToRemove >= 0) {
						data.splice(indexToRemove, 1)
						state.callNotes = data
					}
				}
			}
		},
		updateCallNoteAddUpdate: (state, action) => {
			if (state.callDetails?.callID === action.payload.callNote.callId) {
				let data = JSON.parse(JSON.stringify(state.callNotes))
				let filteredData = data.filter(x => x.noteID === action.payload.callNote.noteId)
				if (filteredData.length === 0) {
					const nodeData = action.payload.callNote;
					const newObj = { note: nodeData.note, noteBy: nodeData.noteBy, noteDateTime: nodeData.noteDateTime, noteID: nodeData.noteId, noteType: nodeData.noteType };
					// unshift() method modifies the original array by adding elements to the beginning.1
					state.callDetails.callNotes.unshift(newObj)
					state.callNotes.unshift(newObj)
				}
				else {
					let indexToReplace = data.findIndex(record => record.noteID === action.payload.callNote.noteId);
					// If the record with the specified callId exists, replace it with the new data
					if (indexToReplace !== -1) {
						const nodeData = action.payload.callNote;
						const newObj = { note: nodeData.note, noteBy: nodeData.noteBy, noteDateTime: nodeData.noteDateTime, noteID: nodeData.noteId, noteType: nodeData.noteType };
						data[indexToReplace] = newObj;
						state.callDetails.callNotes = data
						state.callNotes = data
					}
				}
			}
		},
		updateCallerInfo: (state, action) => {
			if (state.callDetails?.callID === action.payload.callerInfo.callId) {
				state.callDetails.callerName = action.payload.callerInfo.callerName
				state.callDetails.callerPhone = action.payload.callerInfo.callerPhone
				state.callDetails.callerLocation = action.payload.callerInfo.callerLocation
			}
		},
		callAddressUpdate: (state, action) => {
			let y = state.callInfo.filter(x => x.callID == action.payload.address.callId);
			if (y.length > 0) {
				state.callInfo.filter(x => x.callID == action.payload.address.callId)[0].callLocation = action.payload.address.callLocation
			}
			if (state.callDetails?.callID === action.payload.address.callId) {
				state.callDetails.callLocation = action.payload.address.callLocation
				state.selectedCall.callLocation = action.payload.address.callLocation
			}
		},
		removeDispatchCallResult: (state, action) => {
			let myCall = state.myCallInfo.filter(x => x.callID == action.payload.callRemove.callId);
			if (myCall.length > 0) {
				let indexToRemove = state.myCallInfo.findIndex(record => record.callID === action.payload.callRemove.callId);
				if (indexToRemove >= 0) {
					state.myCallInfo.splice(indexToRemove, 1)
				}
			}
			let y = state.callInfo.filter(x => x.callID == action.payload.callRemove.callId);
			if (y.length > 0) {
				let indexToRemove = state.callInfo.findIndex(record => record.callID === action.payload.callRemove.callId);
				if (indexToRemove >= 0) {
					state.callInfo.splice(indexToRemove, 1)
				}
			}
			state.success = true;
			state.addPinCall = false;
			state.searchResult = false;
			state.isUpdateMap = false;
		},
		updateDispatchCallResult: (state, action) => {
			const RPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
			state.dispatchCallResultData.unshift(action.payload)
			let myCall = state.myCallInfo.filter(x => x.callID == action.payload.dispatchSummary.callId)
			const Data = action.payload.dispatchSummary;
			const newObj = { callCategory: Data.callCategory, callID: Data.callId, callLocation: Data.callLocation, callType: Data.callType, callstatus: Data.callstatus, disposition: Data.disposition, emsUnits: Data.emsUnits, fireUnits: Data.fireUnits, isGeoLocated: Data.isGeoLocated, latitude: Data.latitude, longitude: Data.longitude, myCallType: Data.myCallType, policeUnits: Data.policeUnits, priority: Data.priority, receiveDateTime: Data.receiveDateTime };
			if (!isEmptyOrNull(action.payload.rpsUserIdList)) {
				if (!isEmptyOrNull(action.payload.rpsUserIdList.myCallUsers) && action.payload.rpsUserIdList.myCallUsers !== null && action.payload.rpsUserIdList.myCallUsers.includes(RPSUserDetails.RPSUserID)) {
					if (myCall.length === 0) {
						state.myCallInfo.unshift(newObj);
						if (state.pinnedCall.callID) {
							state.myCallInfo = pinnedList(state, state.myCallInfo)
						}
					}
					else {
						let indexToReplace = state.myCallInfo.findIndex(record => record.callID === action.payload.dispatchSummary.callId);
						// If the record with the specified callId exists, replace it with the new data
						if (indexToReplace !== -1) {
							state.myCallInfo[indexToReplace] = newObj;
						}
					}
				}
			}
			let y = state.callInfo.filter(x => x.callID == action.payload.dispatchSummary.callId);
			if (y.length == 0) {
				state.callInfo.unshift(newObj);
				if (state.pinnedCall.callID) {
					state.callInfo = pinnedList(state, state.callInfo)
				}
			}
			else {
				let indexToReplace = state.callInfo.findIndex(record => record.callID === action.payload.dispatchSummary.callId);
				// If the record with the specified callId exists, replace it with the new data
				if (indexToReplace !== -1) {
					state.callInfo[indexToReplace] = newObj;
				}
			}
			state.success = true;
			state.addPinCall = false;
			state.searchResult = false;
			state.isUpdateMap = false;
		},
		// End Adding Socket data
		dispatchLoader: (state, action) => {
			state.loader = true;
		},
		dispatchTrafficStopDispositionLoader: (state, action) => {
			state.trafficStopDispositionLoader = action.payload;
		},
		dispatchTrafficStopReasonLoader: (state, action) => {
			state.trafficStopReasonLoader = action.payload;
		},
		dispatchPersonLoader: (state, action) => {
			state.personLoader = action.payload;
		},
		dispatchVehicleLoader: (state, action) => {
			state.vehicleLoader = action.payload;
		},
		dispatchNcicLoader: (state, action) => {
			state.ncicloader = action.payload;
		},
		dispatchLoaderFalse: (state, action) => {
			state.loader = false;
		},
		dispatchRefreshLoader: (state, action) => {
			state.refreshLoader = true;
		},
		dispatchRefreshSelectedCallLoader: (state, action) => {
			state.refreshSelectedCallLoader = true;
		},
		dispatchCallsForCurrentMapLoader: (state, action) => {
			state.currentMapRefreshLoader = true;
		},
		dispatchCurrentUnitsRefreshLoader: (state, action) => {
			state.currentUnitRefreshLoader = true;
		},
		setCallIconsDetails: (state, action) => {
			state.CallIcons = action.payload
		},
		branchListForUnitsFilterSuccess: (state, action) => {
			state.branchList = action.payload
		},
		branchListForUnitsFilterError: (state, action) => {
			state.branchList = []
		},
		saveBranchListForUnitsFilter: (state, action) => {
			state.savedBranchList = action.payload
		},
		dashboardUnitStatusSuccess: (state, action) => {
			state.numOfficersOnDuty = action.payload.numOfficersOnDuty;
			state.officerStatusList = action.payload.officerStatusList;
			state.officerCurrentList = action.payload.officerCurrentList;
			state.officerAvailableList = action.payload.officerAvailableList;
		},
		dashboardUnitStatusError: (state, action) => {
			state.numOfficersOnDuty = 0;
			state.officerStatusList = [];
			state.officerCurrentList = [];
			state.officerAvailableList = [];
		},
		dispatchSetDashboardDisplay: (state, action) => {
			state.displayDashboard = action.payload;
			state.updateMap = false;
			state.isUpdateMap = false;
		},
		dashboardEMSUnitSuccess: (state, action) => {
			state.emsStatusList = action.payload.emsStatusList;
			state.emsCurrentList = action.payload.emsCurrentList;
			state.emsAvailableList = action.payload.emsAvailableList;
		},
		replayHistoryByCallSuccess: (state, action) => {
			state.replayHistoryByCall = action.payload != null ? action.payload : [];
			state.callHistoryLoader = false;
		},
		replayHistoryByCallError: (state, action) => {
			state.replayHistoryByCall = [];
			state.callHistoryLoader = false;
		},
		dispatchReplayHistoryByCallLoader: (state, action) => {
			state.callHistoryLoader = true;
		},
		setDispatchNumberData: (state, action) => {
			state.dispatchNumber = action.payload;
		},
		setLoading: (state, action) => {
			state.isloading = action.payload;
		},
		setHydrantData: (state, action) => {
			state.hydrantData = action.payload;
		},
		setHydrantError: (state, action) => {
			state.hydrantData = [];
		},
		setIsHydrantToggle: (state, action) => {
			state.isHydrantToogle = action.payload
		},
		setNonCallStatus: (state, action) => {
			state.nonCallStatus = action.payload;
		},
		SetSearchData: (state, action) => {
			state.serachData = action.payload;
		},
		setlstDispatchTransportTo: (state, action) => {
			state.lstDispatchTransportTo = action.payload.lstDispatchTransportTo;
		},
		setDispatchUserCurrentStatus: (state, action) => {
			state.DispatchUserCurrentStatus = action.payload;
		},
		setOnDutyList: (state, action) => {
			state.OnDutyList = action.payload
		},
		setPutOnDutySuccess: (state, action) => {
			state.PutOnDutySuccess = true;
		},
		setFromCallOnDutySuccess: (state, action) => {
			state.FromCallOnDutySuccess = action.payload;
		},
		setOnDutyListSuccess: (state, action) => {
			state.OnDutyListSuccess = action.payload
		},
		setDispatchAttachments: (state, action) => {
			state.attachmentFiles = action.payload
		},
		setDownloadAttachmentData: (state, action) => {
			state.downloadAttachmentData = action.payload
		},
		setAgoraTokenSuccess: (state, action) => {
			state.agoraToken = action.payload
			state.isAgoraTokenSucess = true
		},
		setAgoraTokenFailed: (state, action) => {
			state.agoraToken = null
			state.isAgoraTokenSucess = false
		},
		setAgoraisAgoraTokenFail: (state, action) => {
			state.isAgoraTokenSucess = false
		},
		setvideoCallData: (state, action) => {
			state.videoCallData = action.payload
		},
		setvideoCallFlag: (state, action) => {
			state.videoCallFlag = action.payload
		},
		dispatchProbableCause: (state, action) => {
			state.ProbableCause = action.payload;
		},
		setCallDispositions: (state, action) => {
			state.CallDispositions = action.payload
		},
		setTrafficStopReasons: (state, action) => {
			state.TrafficStopReasons = action.payload
		},
		//Added to Update unit using worker method
		setDispatchUnitListForCall: (state, action) => {
			state.callUnits = action.payload;
			if (state.callDetails !== null) {
				state.callDetails.callUnits = action.payload;
			}
		},
		setClosestLocationByUnit: (state, action) => {
			state.ClosestLocationByUnitList = action.payload;
		},
		setSelectedClosestLocation: (state, action) => {
			state.selectedClosestLocation = action.payload;
		},
		setDispatchUserUnitName: (state, action) => {
			state.DispatchUserUnitName = action.payload;
		},
		setImprovedNoteResponse: (state, action) => {
			state.improvedNoteResponse = action.payload
		}
	},
	extraReducers: {}
});

export const {
	setDispatchNoteSettings,
	setDispatchNoteSettingsError,
	dispatchAlarmClientInfo,
	dispatchCallTypeInfo,
	unitStatusChange,
	callUnitTimesEdited,
	removeVehicleDeleted,
	dispatchVehicleAddUpdate,
	removePersonAddUpdate,
	dispatchPersonAddUpdate,
	callUnitAdded,
	removeCallNoteDelete,
	updateCallNoteAddUpdate,
	updateCallerInfo,
	callAddressUpdate,
	removeDispatchCallResult,
	setAgoraTokenSuccess,
	setAgoraTokenFailed,
	setCallDispositions,
	setTrafficStopReasons,
	setAgoraisAgoraTokenFail,
	dispatchPinnedCallSuccess,
	dispatchCallDispositionSuccess,
	dispatchUnpinnedCallSuccess,
	dispatchCallSuccess,
	dispatchCallError,
	setDispatchNumberData,
	dispatchRefreshCallSuccess,
	dispatchRefreshCallError,
	dispatchSearchHistoryCallSuccess,
	dispatchSetAllMapView,
	dispatchMyDispatchCalls,
	dispatchCallPrioritySort,
	dispatchCallDateSort,
	dispatchRecentCalls,
	dispatchLocationHistoryCallSuccess,
	dispatchLocationHistoryCallError,
	dispatchLocationAlertCallSuccess,
	dispatchLocationAlertCallError,
	dispatchCallDetailsSuccess,
	dispatchCallDetailsError,
	addNoteSuccess,
	addNoteError,
	dispatchUpdatedUnitLocationSuccess,
	dispatchUpdatedUnitLocationError,
	dispatchLoader,
	dispatchTrafficStopReasonLoader,
	dispatchTrafficStopDispositionLoader,
	dispatchPersonLoader,
	dispatchVehicleLoader,
	dispatchNcicLoader,
	dispatchLoaderFalse,
	dispatchRefreshLoader,
	dispatchSelectedCallLoader,
	dispatchRefreshSelectedCallLoader,
	currentUnitSuccess,
	currentUnitRefreshSuccess,
	currentUnitError,
	dispatchCurrentUnitsRefreshLoader,
	dispatchCallForCurrentMapSuccess,
	dispatchCallForCurrentMapRefreshSuccess,
	dispatchCallForCurrentMapError,
	dispatchCallsForCurrentMapLoader,
	setCallIconsDetails,
	branchListForUnitsFilterSuccess,
	branchListForUnitsFilterError,
	saveBranchListForUnitsFilter,
	dashboardUnitStatusSuccess,
	dispatchSetDashboardDisplay,
	dashboardEMSUnitSuccess,
	replayHistoryByCallSuccess,
	replayHistoryByCallError,
	dispatchReplayHistoryByCallLoader,
	setLoading,
	updateDispatchCallResult,
	setHydrantData,
	setHydrantError,
	setIsHydrantToggle,
	setNonCallStatus,
	updateSelectedCall,
	SetSearchData,
	setlstDispatchTransportTo,
	setDispatchUserCurrentStatus,
	dispatchCallInfoUpdate,
	dispatchCallDetailsUpdate,
	updateCallDetails,
	setOnDutyList,
	setDispatchCalls,
	setPutOnDutySuccess,
	setFromCallOnDutySuccess,
	setOnDutyListSuccess,
	setDispatchAttachments,
	setDownloadAttachmentData,
	dispatchTrafficStopCallSuccess,
	dispatchTrafficStopCallSuccessValue,
	dispatchSecurityCallSuccessValue,
	dispatchTransportCallSuccess,
	dispatchTransportMedicalCallSuccess,
	dispatchSecurityCheckSuccess,
	setvideoCallData,
	updateSocketSelectedCall,
	setvideoCallFlag,
	dispatchProbableCause,
	setDispatchUnitListForCall,
	setClosestLocationByUnit,
	setSelectedClosestLocation,
	setDispatchUserUnitName,
	setImprovedNoteResponse
} = dispatchCallSlice.actions;

export default dispatchCallSlice.reducer;