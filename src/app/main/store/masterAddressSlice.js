import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { encrypt, decrypt } from '../../security/crypto';

export const getCountryList = () => async dispatch => {
    try {
        dispatch(setLoading(true));
        await axios.get(`admin/api/masters/getCountryList`)
            .then(async response => {
                if (response.status == 200) {
                    response = JSON.parse(decrypt(response.data));
                    dispatch(setCountryList(response.formattedCountries));
                    dispatch(setLoading(false));
                    return true;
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
            }).catch(error => {
                dispatch(setLoading(false));
                dispatch(showMessage({
                    message: 'Error Occured!', autoHideDuration: 2000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'error'
                }));
            });
    }
    catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
}

export const getCityCountyStateZipCode = (county, stateCode) => async dispatch => {
    try {
        dispatch(setLoading(true));
        await axios.get(`admin/api/masters/getCityCountyStateZipCode/${county}/${stateCode}`)
            .then(async response => {
                if (response.status == 200) {
                    response = JSON.parse(decrypt(response.data));
                    dispatch(setCityList(response.cityList));
                    dispatch(setCountyList(response.countyList));
                    dispatch(setStateList(response.stateList));
                    dispatch(setZipCodeList(response.zipcodeList));
                    dispatch(setLoading(false));
                    return true;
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
            }).catch(error => {
                dispatch(setLoading(false));
                dispatch(showMessage({
                    message: 'Error Occured!', autoHideDuration: 2000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'error'
                }));
            });
    }
    catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
}

const initialState = {
    isLoading: false,
    countryList: [],
    stateList: [],
    countyList: [],
    cityList: [],
    zipCodeList: []
}

const masterAddressSlice = createSlice({
    name: "masterAddress",
    initialState,
    reducers: {
        setLoading: (state, action) => {
            state.isLoading = action.payload;
        },
        setCountryList: (state, action) => {
            state.countryList = action.payload;
        },
        setStateList: (state, action) => {
            state.stateList = action.payload;
        },
        setCountyList: (state, action) => {
            state.countyList = action.payload;
        },
        setCityList: (state, action) => {
            state.cityList = action.payload;
        },
        setZipCodeList: (state, action) => {
            state.zipCodeList = action.payload;
        }
    }
})

export const { 
    setCountryList, 
    setLoading, 
    setStateList, 
    setCountyList,  
    setCityList,
    setZipCodeList,
} = masterAddressSlice.actions;

export default masterAddressSlice.reducer;