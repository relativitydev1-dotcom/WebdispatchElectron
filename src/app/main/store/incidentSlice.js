import history from '@history';
import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { decrypt, encrypt } from '../../security/crypto';
import { getRecentUsedEntities } from './PersonIncidentSlice';

export const getTypes = () => async dispatch => {
	try {
		await axios
			.get(`admin/api/personMaster/getTypes`)
			.then(response => {
				if (response.status === 200) {
					return dispatch(GetDropdownTypes(JSON.parse(decrypt(response.data))));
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
					dispatch(setLoading(false));
				}
			})
			.catch(error => {
				return dispatch(
					showMessage({
						message: error.message, //text or html
						autoHideDuration: 2000, //ms
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'
					})
				);
			});
	} catch (e) {
		return console.error(e.message);
	}
};

export const getNDXData = (tableName) => async dispatch => {
	try {
		await axios
			.get(`admin/api/masters/getNDXData/${tableName}`)
			.then(response => {
				if (response.status === 200) {
					let res = JSON.parse(decrypt(response.data));
					return dispatch(GetNDXData(res));
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(setLoading(false));
				}
			})
			.catch(error => {
			});
	} catch (e) {
		return console.error(e.message);
	}
};

export const getFarmEquipmentBrands = () => async dispatch => {
	try {
		await axios
			.get(`admin/api/masters/getFarmEquipmentBrands`)
			.then(response => {
				if (response.status === 200) {
					let res = JSON.parse(decrypt(response.data));
					return dispatch(GetFarmEquipmentBrands(res));
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(setLoading(false));
				}
			})
			.catch(error => {
			});
	} catch (e) {
		return console.error(e.message);
	}
};

export const getVehicleMake = () => async dispatch => {
	try {
		await axios
			.get(`admin/api/masters/getVehicleMake`)
			.then(response => {
				if (response.status === 200) {
					let res = JSON.parse(decrypt(response.data));
					return dispatch(GetVehicleMake(res));
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(setLoading(false));
				}
			})
			.catch(error => {
			});
	} catch (e) {
		return console.error(e.message);
	}
};

export const getEvidenceNextAction = (code) => async dispatch => {
	try {
		await axios
			.get(`incident/api/incidentProperty/getEvidenceNextAction/${code}`)
			.then(response => {
				if (response.status === 200) {
					let res = JSON.parse(decrypt(response.data));
					return dispatch(GetEvidenceNextAction(res));
				}
			})
			.catch(error => {
			});
	} catch (e) {
		return console.error(e.message);
	}
};

export const getAgencyDetailsWithCode = (agencyCode) => async dispatch => {
	try {
		await axios
			.get(`admin/api/agencies/getAgencyDetailsWithCode/${agencyCode}`)
			.then(async response => {
				if (response.status === 200) {
					let agencyState = JSON.parse(decrypt(response.data));
					dispatch(setAgencyState(agencyState));
					if (agencyState !== undefined || agencyState !== null) {
						await axios.get(`incident/api/incidentViolation/getViolationStateMappingConfigJson/${agencyState.state}`)
							.then(res => {
								if (res.status === 200) {
									res.data = JSON.parse(decrypt(res.data));
									return dispatch(setViolationMappingJson(res.data));
								}
							})
					}
				}
				else {
					dispatch(showMessage({
						message: "Not Found",
						autoHideDuration: 2000,
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'

					}))
					dispatch(setLoading(false));
				}
			})
			.catch(error => {
				return dispatch(
					showMessage({
						message: error.message, //text or html
						autoHideDuration: 2000, //ms
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'
					})
				);
			});
	} catch (e) {
		return console.error(e.message);
	}
};

export const getIncidentData = (code, userId, isNewIncident = false) => async dispatch => {
	try {
		dispatch(setLoading(true));

		const res = await axios.get(`incident/api/incident/getIncident/${code}/${userId}`);
		let response = res;

		if (response.status === 200) {
			response.data = JSON.parse(decrypt(response.data));

			dispatch(getRecentUsedEntities(code));
			dispatch(setInvolvementTags(response.data.involvementData));
			dispatch(GetIncidentSuccess({ data: response.data.data, isNewIncident }));
		} else {
			const decryptedError = JSON.parse(decrypt(response.response.data));
			dispatch(showMessage({
				message: decryptedError.message,
				autoHideDuration: 2000,
				anchorOrigin: {
					vertical: 'top',
					horizontal: 'right'
				},
				variant: 'warning'
			}));
		}
	} catch (error) {
		let message = error.message;

		// Attempt to decrypt server error message, if applicable
		if (error.response?.data) {
			try {
				const decrypted = JSON.parse(decrypt(error.response.data));
				message = decrypted.message || error.message;
			} catch (err) { }
		}

		dispatch(showMessage({
			message,
			autoHideDuration: 2000,
			anchorOrigin: {
				vertical: 'top',
				horizontal: 'right'
			},
			variant: 'warning'
		}));
	} finally {
		dispatch(setLoading(false));
	}
};

export const getIncidentAuditData = (code, incidentId, sortField, sortDirection, pageIndex, pageLimit) => async dispatch => {
	try {
		dispatch(setIncidentAuditLoading(true));
		await axios.get(`incident/api/incident/getIncidentAudit/${code}/${incidentId}/${sortField}/${sortDirection}/${pageIndex}/${pageLimit}`)
			.then(response => {
				if (response.status === 200) {
					let listData = JSON.parse(decrypt(response.data));
					dispatch(setIncidentAuditLoading(false));
					dispatch(setIncidentAuditDataTotalCount(listData.totalCount));
					return dispatch(setIncidentAuditData(listData.incidentAuditList));
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(setIncidentAuditLoading(false));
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
				dispatch(setIncidentAuditLoading(false));
			});
	} catch (e) {
		dispatch(setIncidentAuditLoading(false));
		return console.error(e.message);
	}
};

export const getIncidentListData = (code, userId, sortField, sortDirection, pageIndex, pageLimit, searchText) => async dispatch => {
	try {
		dispatch(setLoading(true));
		await axios.get(`incident/api/incident/getIncidentList/${code}/${userId}/${sortField}/${sortDirection}/${pageIndex}/${pageLimit}/${searchText}`)
			.then(response => {
				if (response.status === 200) {
					let listData = JSON.parse(decrypt(response.data));
					dispatch(setLoading(false));
					dispatch(setIncidentListdata(listData.incidentList));
					return dispatch(setIncidentListCount(listData.totalCount));
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(setLoading(false));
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
				dispatch(setLoading(false));
			});
	} catch (e) {
		dispatch(setLoading(false));
		return console.error(e.message);
	}
};

export const updateIncident = (data, userId) => async dispatch => {
	try {
		dispatch(setLoading(true));
		await axios.post(`incident/api/incident/updateIncident/${userId}`, encrypt(JSON.stringify(data)))
			.then(response => {
				dispatch(setLoading(false));
				if (response.status == 200) {
					response.data = JSON.parse(decrypt(response.data));
					dispatch(getIncidentData(data.code, userId));
					dispatch(
						showMessage({
							message: response.data.message,
							autoHideDuration: 2000,
							anchorOrigin: {
								vertical: 'top',
								horizontal: 'right'
							},
							variant: 'success'
						})
					);
					dispatch(getRecentUsedEntities(data.code));
					return;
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
					dispatch(setLoading(false));
					dispatch(getIncidentData(data.code, userId));
					return;
				}
			})
			.catch(error => {
				dispatch(setLoading(false));
				return dispatch(
					showMessage({
						message: error.message, //text or html
						autoHideDuration: 2000, //ms
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'
					})
				);
			});
	} catch (e) {
	}
};

export const updateIncidentMetadata = (data, userId) => async dispatch => {
	try {
		dispatch(setLoading(true));
		await axios.post(`incident/api/incident/updateIncidentMetaData/${userId}`, encrypt(JSON.stringify(data)))
			.then(response => {
				dispatch(setLoading(false));
				if (response.status == 200) {
					response.data = JSON.parse(decrypt(response.data));
					dispatch(getIncidentData(data.code, userId));
					dispatch(
						showMessage({
							message: response.data.message,
							autoHideDuration: 2000,
							anchorOrigin: {
								vertical: 'top',
								horizontal: 'right'
							},
							variant: 'success'
						})
					);
					dispatch(getRecentUsedEntities(data.code));
					return;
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
					dispatch(setLoading(false));
					dispatch(getIncidentData(data.code, userId));
					return;
				}
			})
			.catch(error => {
				dispatch(setLoading(false));
				return dispatch(
					showMessage({
						message: error.message, //text or html
						autoHideDuration: 2000, //ms
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'
					})
				);
			});
	} catch (e) {
	}
};

export const removeIncident = (id, code, userId) => async dispatch => {
	dispatch(setLoading(true));
	try {
		await axios
			.delete(`incident/api/incident/deleteIncident/${id}/${code}/${userId}`)
			.then(response => {
				if (response.status == 200) {
					dispatch(setLoading(false));
					response.data = JSON.parse(decrypt(response.data));
					dispatch(getIncidentData(code, userId));
					dispatch(
						showMessage({
							message: response.data.message, autoHideDuration: 2000,
							anchorOrigin: {
								vertical: 'top',
								horizontal: 'right'
							},
							variant: 'success'
						})
					);
					dispatch(getRecentUsedEntities(code))
					return;
				}
				else {
					dispatch(setLoading(false));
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
					dispatch(getIncidentData(code, userId));
					return;
				}
			})
			.catch(error => {
				dispatch(setLoading(false));
				return dispatch(
					showMessage({
						message: error.message, //text or html
						autoHideDuration: 2000, //ms
						anchorOrigin: {
							vertical: 'top',
							horizontal: 'right'
						},
						variant: 'warning'
					})
				);
			});
	} catch (e) {
		dispatch(setLoading(false));
	}
};

export const createIncident = (data, user, pagingDetails, newValue) => async dispatch => {
	try {
		dispatch(setLoading(true));

		const res = await axios.post(
			`incident/api/incident/createIncident/${user.data.id}`,
			encrypt(JSON.stringify(data))
		);

		let response = res;

		if (response.status === 200) {
			response.data = JSON.parse(decrypt(response.data));

			// Dispatch getIncidentData with isNew flag true
			dispatch(getIncidentData(data.code, user.data.id, true));

			const incidentHistory = {
				incidentId: response.data?.data[0]?._id,
				changeFrom: "Incident Add",
				changedBy: user.data.fullName,
				email: user.data.email,
				userId: user.data.id,
				incidentFieldChanged: Object.keys(newValue),
				incidentOldValue: [],
				incidentCurrentValue: Object.values(newValue),
				code: data.code,
				action: "add"
			};

			dispatch(IncidentAuditHistory(incidentHistory));
			dispatch(getRecentUsedEntities(data.code));
		} else {
			const decryptedError = JSON.parse(decrypt(response.response.data));
			dispatch(showMessage({
				message: decryptedError.message,
				autoHideDuration: 2000,
				anchorOrigin: {
					vertical: 'top',
					horizontal: 'right'
				},
				variant: 'warning'
			}));
		}
	} catch (error) {
		let message = error.message;

		// Optional: Handle encrypted server-side error if exists
		if (error.response?.data) {
			try {
				const decrypted = JSON.parse(decrypt(error.response.data));
				message = decrypted.message || error.message;
			} catch (err) { }
		}

		dispatch(showMessage({
			message,
			autoHideDuration: 2000,
			anchorOrigin: {
				vertical: 'top',
				horizontal: 'right'
			},
			variant: 'warning'
		}));
	} finally {
		dispatch(setLoading(false));
	}
};

//Storing incident history
export const IncidentAuditHistory = (data) => async dispatch => {
	try {
		await axios.post(`incident/api/incident/IncidentAuditHistory`, encrypt(JSON.stringify(data)))
			.then(response => {
				if (response.status === 200) {
					response.data = JSON.parse(decrypt(response.data));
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
			}).catch(error => {
				dispatch(showMessage({
					message: 'Error Occurred!', autoHideDuration: 2000,
					anchorOrigin: {
						vertical: 'top',
						horizontal: 'right'
					},
					variant: 'error'
				}));
			});
	} catch (e) {
		return console.error(e.message);
	}
};

export const getRecentSelectedEntityData = (id, flag) => async dispatch => {
	let data = {
		id,
		flag
	}
	return dispatch(setRecentSelectedPersonEntityData(data));
};

//Edited By Dhirubhai to add loader on incident
export const getDispatchIncidentDetails = incidentId => async dispatch => {
	setLoading(true)
	setTimeout(() => {
		return setLoading(false);
	}, 400)
};

export const clearIncidentDetails = () => async dispatch => {
	return dispatch(setSelectedIncidentCall([]));
};

export const clearVehiclenData = () => async dispatch => {
	return dispatch(ClearVehiclenData([]));
};

export const getLocationTypes = () => async (dispatch) => {
	try {
		await axios
			.get(`admin/api/masters/getLocationTypes`)
			.then((response) => {
				if (response.status === 200) {
					response.data = JSON.parse(decrypt(response.data));
					dispatch(setLocationTypes(response.data));
					return;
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
			}).catch((error) => {
				response = JSON.parse(decrypt(response.response.data));
				return dispatch(showMessage({
					message: response.data.message, //text or html
					autoHideDuration: 2000, //ms
					anchorOrigin: {
						vertical: "top",
						horizontal: "right",
					},
					variant: "warning",
				}));
			});
	}
	catch (error) {
		return dispatch(showMessage({
			message: error.message,
			autoHideDuration: 2000,
			anchorOrigin: {
				vertical: 'top',
				horizontal: 'right'
			},
			variant: 'warning'

		}))
	}
};

export const getAgeTypes = () => async dispatch => {
	try {
		await axios.get(`admin/api/masters/getAgeTypes`)
			.then(response => {
				if (response.status === 200) {
					let res = JSON.parse(decrypt(response.data));
					return dispatch(setAgeTypes(res));
				}
				else {
					response = JSON.parse(decrypt(response.response.data));
					dispatch(setLoading(false));
				}
			})
			.catch(error => {
			});
	} catch (e) {
		return console.error(e.message);
	}
};

//for searching
export const getAgencyByCode = (code) => async dispatch => {
	try {
		await axios.get(`admin/api/agencies/getAgencyByCode/${code}`)
			.then(response => {
				if (response.status == 200) {
					let data = JSON.parse(decrypt(response.data));
					return dispatch(setAgencyByCode(data));
				}
			})
	} catch (e) {
		return console.error(e.message);
	}
}

const initialState = {
	incidentData: [],
	incidentDetails: [],
	dropdownTypes: [],
	ndxData: null,
	farmEquipmentBrands: [],
	vehicleMake: [],
	ageTypes: null,
	currentIncident: [],
	selectedIncidentCall: [],
	prevIncidentCall: [],
	selectedIncidentLoader: false,
	dispatchSelectedIncidentLoader: false,
	dispatchIncidentDetails: false,
	loader: false,
	refreshLoader: false,
	isloading: false,
	AutoSearchData: [],
	SetRecentPersonEntityData: [],
	SetRecentAddressEntityData: [],
	SetRecentVehicleEntityData: [],
	SetRecentSelectedPersonEntityData: [],
	SetRecentSelectedAddressEntityData: [],
	SetRecentSelectedVehicleEntityData: [],
	involvementTags: [],
	incidentAuditData: [],
	incidentAuditLoading: false,
	incidentAuditCount: 0,
	incidentListdata: [],
	incidentListCount: 0,
	agencyState: null,
	violationMappingJson: null,
	locationTypes: [],
	evidenceNextActionList: [],
	agencyData: null
};

const incidentSlice = createSlice({
	name: 'incident',
	initialState,
	reducers: {
		GetIncidentSuccess: (state, action) => {
			const { data, isNewIncident } = action.payload;

			// Always update the main incident data
			state.incidentData = data;

			// If this is a new incident or first load
			if (isNewIncident || !state.selectedIncidentCall || !state.selectedIncidentCall._id) {
				state.selectedIncidentCall = data[0];
				state.prevIncidentCall = data[0];
				return;
			}

			// For updates to existing incidents
			const currentSelection = state.selectedIncidentCall._id;
			const updatedIncident = data?.find(incident => incident._id === currentSelection);

			if (updatedIncident) {
				state.selectedIncidentCall = updatedIncident;
				state.prevIncidentCall = updatedIncident;
			} else {
				// Delete case - current selection not found, select next available record
				if (data.length > 0) {
					// Just select the first record when the current selection is deleted
					state.selectedIncidentCall = data[0];
					state.prevIncidentCall = data[0];
				} else {
					// If no records left, clear selection
					state.selectedIncidentCall = [];
					state.prevIncidentCall = [];
				}
			}
		},
		setSelectedIncidentCall: (state, action) => {
			state.selectedIncidentCall = action.payload;
			state.prevIncidentCall = action.payload;
		},
		setInvolvementTags: (state, action) => {
			state.involvementTags = action.payload;
		},
		setIncidentAuditLoading: (state, action) => {
			state.incidentAuditLoading = action.payload;
		},
		setIncidentAuditData: (state, action) => {
			state.incidentAuditData = action.payload;
		},
		setIncidentAuditDataTotalCount: (state, action) => {
			state.incidentAuditCount = action.payload;
		},
		setIncidentListdata: (state, action) => {
			state.incidentListdata = action.payload;
		},
		setIncidentListCount: (state, action) => {
			state.incidentListCount = action.payload;
		},
		GetIncidentDetails: (state, action) => {
			state.incidentDetails = action.payload;
		},
		GetDropdownTypes: (state, action) => {
			state.dropdownTypes = action.payload;
		},
		GetNDXData: (state, action) => {
			state.ndxData = { ...state.ndxData, ...action.payload };
		},
		GetFarmEquipmentBrands: (state, action) => {
			state.farmEquipmentBrands = action.payload;
		},
		GetVehicleMake: (state, action) => {
			state.vehicleMake = action.payload;
		},
		GetEvidenceNextAction: (state, action) => {
			state.evidenceNextActionList = action.payload;
		},
		setAgencyState: (state, action) => {
			state.agencyState = action.payload;
		},
		dispatchSelectedIncidentLoader: (state, action) => {
			state.selectedIncidentLoader = true;
		},
		dispatchIncidentDetailsSuccess: (state, action) => {
			state.dispatchIncidentDetails = true;
			state.currentIncident = action.payload;
			state.selectedIncidentLoader = false;
		},
		dispatchIncidentDetailsError: (state, action) => {
			state.dispatchIncidentDetails = false;
			state.selectedIncidentLoader = false;
			state.error = action.payload;
		},
		setLoading: (state, action) => {
			state.isloading = action.payload;
		},
		setRecentPersonEntityData: (state, action) => {
			state.SetRecentPersonEntityData = action.payload;
		},
		setRecentAddressEntityData: (state, action) => {
			state.SetRecentAddressEntityData = action.payload;
		},
		setRecentVehicleUsedEntityData: (state, action) => {
			state.SetRecentVehicleEntityData = action.payload;
		},
		//Added to resolve snackbar issue....
		ClearVehiclenData: (state, action) => {
			state.SetRecentSelectedVehicleEntityData = action.payload;
		},
		ClearPersonEntityData: (state, action) => {
			state.SetRecentSelectedPersonEntityData = [];
		},
		ClearAddressEntityData: (state, action) => {
			state.SetRecentSelectedAddressEntityData = [];
		},
		setRecentSelectedPersonEntityData: (state, action) => {
			var flag = action.payload.flag;
			switch (flag) {
				case "Person":
					state.SetRecentSelectedPersonEntityData = state.SetRecentPersonEntityData.filter(x => x.data.entity.personId == action.payload.id);
					break;
				case "Address":
					state.SetRecentSelectedAddressEntityData = state.SetRecentAddressEntityData.filter(x => x.data.entity.uniqueId == action.payload.id);
					break;
				case "Vehicle":
					state.SetRecentSelectedVehicleEntityData = state.SetRecentVehicleEntityData.filter(x => x.data.entity.vehicleId == action.payload.id);
					break;
				default:
					break;
			}
		},
		setViolationMappingJson: (state, action) => {
			state.violationMappingJson = action.payload;
		},
		setLocationTypes: (state, action) => {
			state.locationTypes = action.payload;
		},
		setAgeTypes: (state, action) => {
			state.ageTypes = action.payload;
		},
		setAgencyByCode: (state, action) => {
			state.agencyData = action.payload;
		}
	},
	extraReducers: {}
});

export const {
	GetIncidentSuccess, setIncidentListdata, setIncidentAuditLoading,
	setIncidentListCount, setIncidentAuditData, setIncidentAuditDataTotalCount, setSelectedIncidentCall, dispatchSelectedIncidentLoader, GetIncidentDetails,
	dispatchIncidentDetailsSuccess, dispatchIncidentDetailsError, dispatchRefreshLoader, dispatchRefreshIncidentsSuccess,
	GetDropdownTypes, GetNDXData, GetFarmEquipmentBrands, GetEvidenceNextAction, setAgencyState, setLoading,
	addressEditListSuccess, ClearPersonEntityData, GetVehicleMake,
	ClearAddressEntityData, setAgeTypes, setRecentPersonEntityData, setRecentAddressEntityData,
	setRecentSelectedPersonEntityData, setRecentVehicleUsedEntityData, ClearVehiclenData,
	setInvolvementTags, setViolationMappingJson, setLocationTypes, setAgencyByCode
} = incidentSlice.actions;

export default incidentSlice.reducer;
