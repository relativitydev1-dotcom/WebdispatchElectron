import fetch from 'cross-fetch';
import { useState, useEffect, Fragment } from 'react';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import CircularProgress from '@mui/material/CircularProgress';
import React from 'react';
import { useDispatch } from 'react-redux';
import { matchSorter } from 'match-sorter';
import _ from 'lodash';
import { EnumForAutoSearch } from 'src/app/main/utils/utils';
import Box from '@mui/material/Box';
import axios from 'axios';
import { encrypt, decrypt } from '../../../security/crypto';
import { setLoading } from 'src/app/main/store/personSlice';


export default function NewAutoSearch(props) {
    const dispatch = useDispatch();
    const [open, setOpen] = useState(false);
    const [options, setOptions] = useState([]);
    const [values, setValues] = useState([]);
    var loading = open && options.length === 0;
    let active = true;
    const EnumForSerach = EnumForAutoSearch();

    useEffect(() => {
        document.getElementById("asynchronous-demo").focus();
    }, []);

    useEffect(() => {
        if (!loading) {
            return undefined;
        }
    }, [loading]);

    useEffect(() => {
        if (!open) {
            setOptions([]);
        }
    }, [open]);

    const filterOptions = (options1, { inputValue }) => matchSorter(options, inputValue);

    function handleSearchChange(event) {

        let response = null;
        if (event !== "") {
            let optionList;
            (async () => {

                let type = props.type
                switch (type) {
                    case EnumForSerach.associatedPerson:
                        try {
                            if (event.length > 3) {
                                dispatch(setLoading(true))
                                await axios.post(`dispatch/api/dispatchperson/PersonSearch`, encrypt(JSON.stringify({
                                    "SearchString": event, "ExcludeBusiness": "false"
                                })))
                                    .then((response) => {
                                        dispatch(setLoading(false))
                                        if (response.status == 200) {
                                            optionList = JSON.parse(decrypt(response.data));
                                            if (optionList.length !== 0) {
                                                let data = [...optionList.individual, ...optionList.master]
                                                setOptions(data);
                                            }
                                        }
                                        else {
                                            response = JSON.parse(decrypt(response.response.data));
                                            setOptions([])
                                            dispatch(showMessage({
                                                message: response.data.message,
                                                autoHideDuration: 1000,
                                                anchorOrigin: {
                                                    vertical: 'top',
                                                    horizontal: 'right'
                                                },
                                                variant: 'warning'

                                            }))
                                        }
                                    }).catch(error => {
                                        dispatch(setLoading(false))
                                        return console.error(error);
                                    });
                            }
                            else {
                                setOptions([])
                            }
                        }
                        catch (e) {
                            return console.error(e.message);
                        }

                        break;

                    case EnumForSerach.associatedVehicle:
                        try {
                            dispatch(setLoading(true))
                            await axios.post(`dispatch/api/dispatchvehicle/VehicleSearch`, encrypt(JSON.stringify({ "TagNumber": event.toUpperCase(), "VIN": "" })))
                                .then((response) => {
                                    dispatch(setLoading(false))
                                    if (response.status == 200) {
                                        optionList = JSON.parse(decrypt(response.data));
                                        if (optionList.length !== 0) {
                                            setOptions(optionList.vehicleResultList);
                                        }
                                    }
                                    else {
                                        response = JSON.parse(decrypt(response.response.data));
                                        setOptions([])
                                        dispatch(showMessage({
                                            message: response.data.message,
                                            autoHideDuration: 1000,
                                            anchorOrigin: {
                                                vertical: 'top',
                                                horizontal: 'right'
                                            },
                                            variant: 'warning'

                                        }))
                                    }
                                }).catch(error => {
                                    dispatch(setLoading(false))
                                    return console.error(error);
                                });

                        }
                        catch (e) {
                            dispatch(setLoading(false))
                            return console.error(e.message);
                        }
                        break;

                }

            })(200);
        }
    }

    function getSearchDetails(value) {
        switch (props.type) {
            case EnumForSerach.associatedPerson:
                props.passChildSelectData(value)
                break;
            case EnumForSerach.associatedVehicle:
                props.passChildSelectData(value)
                break;

        }
    }

    const clearSelected = () => {
        setValues([]);
    };

    const getOptionLabelString = (option) => {
        let stringvalue = "";
        switch (props.type) {
            case EnumForSerach.associatedPerson:
                stringvalue = `${option.searchName}`
                break;
            case EnumForSerach.associatedVehicle:
                stringvalue = `${option.tagNumber}, ${option.make}, ${option.model}`
                break;
            default:
                stringvalue = "";
        }
        return stringvalue;
    }

    useEffect(() => {
        if (!open) {
            setOptions([]);
        }
    }, [open]);

    return (
        <>
            <Autocomplete
                id="asynchronous-demo"
                style={{ width: "100%" }}
                filterOptions={(options, state) => options}
                loading={false}
                options={options}
                open={open}
                onOpen={() => {
                    setOpen(true);
                }}
                onClose={() => {
                    setOpen(false);
                }}
                autoHighlight
                getOptionLabel={(option) => getOptionLabelString(option)}
                onInputChange={(event, newInputValue) => {

                    if (newInputValue.length > 1) {
                        handleSearchChange(newInputValue)
                    }
                    // clearSelected()
                }}
                renderOption={(props, option) => (
                    <Box component="li"  {...props}>
                        <div className='p-8'>
                            {getOptionLabelString(option)}
                        </div>
                    </Box>
                )}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        label={props.lable}
                        inputProps={{
                            ...params.inputProps,
                            autoComplete: 'off', // disable autocomplete and autofill
                            endAdornment: (
                                <Fragment>
                                    {loading ? <CircularProgress color="inherit" size={20} /> : null}
                                    {params.InputProps.endAdornment}
                                </Fragment>
                            ),

                        }}
                    />
                )}
                onChange={(event, value) => {
                    getSearchDetails(value);
                }}
            />
        </>
    );
}