import React, { useRef, useEffect } from "react";
import { checkNcicSession, isEmptyOrNull, ncicLogin } from "../../utils/utils";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { makeStyles } from "@mui/styles";
import AddNcicToken from "../../Dailog/AddNcicToken";
import { AddTrafficVehicle, dispatchVehicleLoader } from "../../store/dispatchCallSlice";
import { Autocomplete, Button, Grid, TextField } from "@mui/material";
import Loader from "../Loader/Loader";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import { Controller, useForm } from "react-hook-form";
import { CheckNcicSession, GetNcicHistoryByCallId, setNcicDataByCallId, setNcicncicvehiclSucees, setNCICTrafficStopSearch, setNcicVehicleTimer, VehicleSearchByVin, VehicleSearchLicense } from "src/app/main/store/personSlice";
import NCICDisplayInfo from "../../components/NCICComponent/NCICDisplayInfo";
import { clearVehicleDetails } from "../../store/vehicleSlice";
import { Box } from "@mui/system";
import ChangeNcicPasswordDialog from "../../Dailog/ChangeNcicPasswordDialog";

const fw_9 = {
    fontWeight: '900',
    fontSize: '14px',
    paddingBottom: "10px"
};

const fw_7 = {
    fontWeight: '500',
    fontSize: '13px'
};

const fw_8 = {
    fontWeight: '800',
    fontSize: '14px',
};

const useStyles = makeStyles((theme) => ({
    formControl: {
        minWidth: 120,
        width: "100%",
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
    paperHeight: {
        maxHeight: 'none',
        overflowY: 'visible',
    },
    listbox: {
        maxHeight: 230,
        overflowY: 'auto',
    },
    backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
}));


const AddNCICVehicle = (props) => {
    const { t } = useTranslation('languageConfig');
    const classes = useStyles();
    const dispatch = useDispatch();
    const tagNumberRef = useRef(null);
    const AddNcicTokenRef = useRef(null);
    const changePasswordDialogRef = useRef();

    const VehicleMakeList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleMakeList);
    const VehicleColorList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleColorList);
    const VehicleStyleList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleStyleList);
    const VehicleModelsAllList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleModelsAllList);
    const VehicleYearsList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleYearsList);
    const TagStateList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.TagStateList);
    const ncicvehiclSucees = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.ncicvehiclSucees);
    const ncicVehicleTimer = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.ncicVehicleTimer);
    const NCICTrafficStopSearchData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.NCICTrafficStopSearchData);
    const vehicleLoader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.vehicleLoader);
    const selectedCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callDetails);
    const ncicDataByCallId = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.ncicDataByCallId);

    const user = useSelector(({ auth }) => auth.user);
    const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));

    const { control, setValue } = useForm({
        mode: 'onChange',
    });

    let defaultState = isEmptyOrNull(TagStateList) ? "" : TagStateList.find(option => option.state === 'AR');
    const [tagstate, setTagstate] = React.useState(defaultState);
    const [tagNumber, setTagNumber] = React.useState("");
    const [vin, setVin] = React.useState("");
    const [ncicUserName, setNcicUserName] = React.useState(user.data.ncicUserName);
    const [ncicPassword, setNcicPassword] = React.useState(user.data.ncicPassword);
    const [token, setToken] = React.useState("");
    const [searchFilter, setSearchFilter] = React.useState("");
    const [finalData, setFinalData] = React.useState(null);
    const [ncicVehicleSearchData, setNcicVehicleSearchData] = React.useState(null);

    useEffect(() => {
        if (ncicvehiclSucees && !isEmptyOrNull(finalData)) {
            if (searchFilter !== "") {
                //For Search Log
                const data = {
                    SessionID: localStorage.getItem("ncicSessionID"),
                    RPSUserID: finalData.rmdUserID,
                    SessionStartDate: "",
                    MessageType: 2,
                    NCICAPIPasswordNew: ncicPassword,
                    FromEntry: "NCICEntry",
                    SearchType: 0,
                    MobileWeb: "W",
                    CallID: finalData.callId,
                }
                if (searchFilter === "TG") {
                    data.SearchType = 3;
                    dispatch(VehicleSearchLicense(finalData, data))
                }
                else {
                    data.SearchType = 2;
                    dispatch(VehicleSearchByVin(finalData, data))
                }
                ClearAll();
                setToken("");
                setFinalData(null);
            }
        }
    }, [ncicvehiclSucees]);

    useEffect(() => {
        setNcicVehicleSearchData(null);
        if (NCICTrafficStopSearchData !== null) {
            if (NCICTrafficStopSearchData.parsedResponse !== undefined) {
                switch (NCICTrafficStopSearchData.searchType) {
                    case 'VehicleSearchByVin':
                        setNcicVehicleSearchData(NCICTrafficStopSearchData.parsedResponse);
                    case 'VehicleSearchLicense':
                        setNcicVehicleSearchData(NCICTrafficStopSearchData.parsedResponse);
                        break;
                    default:
                        break;
                }
            }
        }
    }, [NCICTrafficStopSearchData]);

    useEffect(() => {
        if (ncicDataByCallId !== undefined && ncicDataByCallId !== null && ncicDataByCallId.length > 0) {
            const searchedData = ncicDataByCallId.filter((x) => x.searchType === "VehicleSearchLicense" || x.searchType === "VehicleSearchByVin");
            if (searchedData.length > 0) {
                if (searchedData[0].parsedResponse !== undefined) {
                    setNcicVehicleSearchData(searchedData[0].parsedResponse);
                }
            }
        }
    }, [ncicDataByCallId])

    useEffect(() => {
        if (ncicVehicleTimer) {
            const timer = setTimeout(() => {
                // Check the value of NCICTrafficStopSearchData after 10 seconds
                if (NCICTrafficStopSearchData === null) {
                    props.handleTabChange(0);
                }
                // Stop the timer in both cases
                dispatch(setNcicVehicleTimer(false));
            }, 10000); // Wait for 10 seconds

            // Cleanup the timer if the component unmounts or ncicVehicleTimer changes
            if (NCICTrafficStopSearchData !== null) {
                return () => clearTimeout(timer);
            }
        }
    }, [ncicVehicleTimer, NCICTrafficStopSearchData, dispatch]);

    const ClearAll = () => {
        setNcicVehicleSearchData(null);
        setFinalData(null);
        setSearchFilter("");
    };

    useEffect(() => {
        if (tagNumberRef.current) {
            tagNumberRef.current.focus();
        }
        dispatch(GetNcicHistoryByCallId(selectedCall.callID, user.data.defaultAgency));
    }, []);

    function extractVehicleFields(data) {
        const result = {};
        const addedAbbs = new Set();

        data.forEach((item) => {
            if (item) {
                if (item.vehicles && item.vehicles.length > 0) {
                    item.vehicles.forEach((vehicle) => {
                        if (vehicle.fields) {
                            vehicle.fields.forEach((field) => {
                                if (field.value != null && !addedAbbs.has(field.abb)) {
                                    result[field.abb] = field.value;
                                    addedAbbs.add(field.abb);
                                }
                            });
                        }
                    });
                }
            }
        });
        return result;
    }

    const onSubmit = async () => {
        if (selectedCall.callID !== undefined) {
            let data;
            let Vehicle;
            if (Array.isArray(ncicVehicleSearchData) && ncicVehicleSearchData.length > 0) {
                const vehicle = extractVehicleFields(ncicVehicleSearchData);
                if (vehicle) {
                    let color1, color2;
                    if (vehicle.VCO && vehicle.VCO.trim()) {
                        color1 = VehicleColorList.find((option) => option.ncicCode.trim() === vehicle.VCO.trim());
                    } else if (vehicle.COLOR && vehicle.COLOR.trim()) {
                        const colorArray = vehicle.COLOR.trim().split('/');
                        color1 = VehicleColorList.find((option) => option.ncicCode.trim() === colorArray[0].trim());
                        color2 = VehicleColorList.find((option) => option.ncicCode.trim() === colorArray[1]?.trim());
                    } else {
                        color1 = null;
                        color2 = null;
                    }

                    let make = vehicle.MAKE
                        ? VehicleMakeList.find((option) => option.makeDesc.trim() === vehicle.MAKE.trim())
                        : null;

                    let model = vehicle.MODEL
                        ? VehicleModelsAllList.find((option) => option.ncicCode.trim() === vehicle.MODEL.trim())
                        : null;

                    let style;
                    if (vehicle.VST && vehicle.VST.trim()) {
                        style = VehicleStyleList.find((option) => option.ncicCode.trim() === vehicle.VST.trim());
                    } else if (vehicle.STYLE && vehicle.STYLE.trim()) {
                        style = VehicleStyleList.find((option) => option.ncicCode.trim() === vehicle.STYLE.trim());
                    } else {
                        style = null;
                    }

                    let year;
                    if (vehicle.VYR && vehicle.VYR.trim()) {
                        year = VehicleYearsList.find((option) => option.year === parseInt(vehicle.VYR));
                    } else if (vehicle.YEAR && vehicle.YEAR.trim()) {
                        year = VehicleYearsList.find((option) => option.year === parseInt(vehicle.YEAR));
                    } else {
                        year = null;
                    }

                    // Create the Vehicle object safely
                    Vehicle = {
                        VehicleID: 0,
                        Color1ID: isEmptyOrNull(color1) ? 0 : color1.id,
                        Color2ID: isEmptyOrNull(color2) ? 0 : color2.id,
                        StyleID: isEmptyOrNull(style) ? 0 : style.id,
                        TagNumber: isEmptyOrNull(vehicle.LIC) ? "" : vehicle.LIC,
                        TagState: isEmptyOrNull(vehicle.LIS) ? "" : vehicle.LIS,
                        MakeID: isEmptyOrNull(make) ? 0 : make.makeID,
                        ModelID: isEmptyOrNull(model) ? 0 : model.modelID,
                        ModelYear: 0,
                        VIN: isEmptyOrNull(vehicle.VIN) ? "" : vehicle.VIN,
                        TagTypeID: 0,
                        TagYear: isEmptyOrNull(year) ? 0 : year.year,
                        IsSuspectVehicle: "false",
                        Impounded: "false",
                        IsRecovered: "false",
                        PropertyParentTypeID: "4",
                        PropertyLossType: "1",
                        ReportID: "0",
                    };

                    data = {
                        VehicleInvolvedID: 0,
                        CallID: selectedCall.callID,
                        Vehicle: Vehicle,
                    };
                    await dispatch(AddTrafficVehicle(data));
                    if (ncicVehicleSearchData !== null) {
                        const driver = {
                            name: !isEmptyOrNull(vehicle.NAM) ? vehicle.NAM : vehicle.NAME,
                            sex: !isEmptyOrNull(vehicle.SEX) ? vehicle.SEX : "",
                            race: !isEmptyOrNull(vehicle.RAC) ? vehicle.RAC : "",
                            birthState: !isEmptyOrNull(vehicle.POB) ? vehicle.POB : "",
                            dob: !isEmptyOrNull(vehicle.DOB) ? vehicle.DOB : "",
                            wgt: !isEmptyOrNull(vehicle.WGT) ? vehicle.WGT : "",
                            hgt: !isEmptyOrNull(vehicle.HGT) ? vehicle.HGT : "",
                            eyeColor: !isEmptyOrNull(vehicle.EYE) ? vehicle.EYE : "",
                            hairColor: !isEmptyOrNull(vehicle.HAI) ? vehicle.HAI : "",
                        }
                        props.saveVehicle(driver);
                    }
                }
            }
            handleClose();
        };
    }

    const onTagNumberChange = (event) => { setTagNumber(event.target.value) }
    const onVinChange = (event) => { setVin(event.target.value) }
    const handleChangetagState = (event, newValue) => { setTagstate(newValue); }

    const handleClose = () => {
        ClearAll();
        dispatch(setNCICTrafficStopSearch(null));
        dispatch(clearVehicleDetails(null));
        props.handleClose();
    }

    //Start NCIC Search
    const getToken = (token) => {
        setNcicPassword(`${user.data.ncicPassword}${token}`);
        setToken(token);
    }

    const vinSearchClick = (model) => {
        setSearchFilter("VN");
        dispatch(CheckNcicSession(user.data?.defaultAgency, ncicUserName, ncicPassword));
        if (user.data.isNCICTokenRequired) {
            if (token !== undefined && token !== null && token !== "") {
                callNcicDetails("VN");
                setToken("");
            }
            else {
                AddNcicTokenRef.current.openNcicDialog();
            }
        }
        else {
            callNcicDetails("VN");
            setToken("");
        }
    }

    const onVehicleTagSearch = (model) => {
        setSearchFilter("TG");
        dispatch(CheckNcicSession(user.data?.defaultAgency, ncicUserName, ncicPassword));
        if (user.data.isNCICTokenRequired) {
            if (token !== undefined && token !== null && token !== "") {
                callNcicDetails("TG");
                setToken("");
            }
            else {
                AddNcicTokenRef.current.openNcicDialog();
            }
        }
        else {
            callNcicDetails("TG");
            setToken("");
        }
    }

    async function callNcicDetails(model) {
        dispatch(dispatchVehicleLoader(true));
        const baseData = {
            SessionID: "",
            AgencyCode: user.data?.defaultAgency,
            rmdUserID: currentRPSUserDetails?.RPSUserID?.toString() || "0",
            RMDUser: currentRPSUserDetails?.userName || "",
            VehicleYear: model.Year || "",
            VehicleMake: model.Make || "",
            LicenseNum: model.LicenseNum || "",
            LicenseState: model.LicenseState || "",
            LicenseYear: model.LicenseYear || "",
            LicenseType: model.LicenseType || "",
            callId,
            incidentId,
        };

        setFinalData(
            searchFilter === "TG"
                ? baseData
                : { ...baseData, VIN: model.VINNumber || "" }
        );

        const sessionid =
            localStorage.getItem("ncicSessionID") === null
                ? null
                : localStorage.getItem("ncicSessionID");
        if (sessionid === null) {
            // -------check if the NCIC device token is required before proceeding.
            if (user.data.isNCICTokenRequired) {
                // ----If the device token is required, open a dialog to enter the NCIC device token and click the OK button.
                AddNcicTokenRef.current.openNcicDialog();
            } else {
                // ---NCIC login without a device token.
                await ncicLoginCall(ncicPassword);
            }
        } else {
            const response = await checkNcicSession(sessionid);
            if (response.isSuccess) {
                if (response.data.SessionLoggedIn === false) {
                    if (user.data.isNCICTokenRequired) {
                        AddNcicTokenRef.current.openNcicDialog();
                    } else {
                        // ---NCIC login without a device token.
                        await ncicLoginCall(ncicPassword);
                    }
                } else {
                    dispatch(setNcicncicvehiclSucees(true));
                }
            }
        }
        dispatch(dispatchVehicleLoader(false));
        setToken("");
    }

    const ncicLoginCall = async (ncicPassword, newPassword = "") => {
        const response = await ncicLoginNew(
            ncicUserName,
            ncicPassword,
            user.data,
            newPassword
        );
        if (response.isSuccess) {
            localStorage.setItem("ncicSessionID", response.data.sessionID);
            dispatch(showNcicSuccessMessage(response.data.ResponseMessage));
            dispatch(setNcicncicvehiclSucees(true));
        } else {
            dispatch(showNcicFailMessage(response.data.ResponseMessage));
            dispatch(setNcicncicvehiclSucees(false));
            if (response.isExpire) {
                // Open change password dialog
                await changePasswordDialogRef.current.openDialog(ncicPassword);
            }
        }
    };

    const handlePasswordChange = async (currentPassword, newPassword) => {
        // Call ncicLoginNew with the new password
        await ncicLoginCall(currentPassword, newPassword);
    };

    const handleVehicleSearchDataCancel = () => {
        setNcicVehicleSearchData(null);
        dispatch(setNcicDataByCallId([]));
    }

    return (
        <div style={{ position: 'relative' }}>
            <Loader loading={vehicleLoader} />
            <form>
                <Box style={{ height: "500px", overflowY: "auto" }}
                    sx={{
                        border: '1px solid lightgrey',
                        borderTop: 0,
                        borderRadius: '2px',
                        paddingBottom: '50px',
                        paddingLeft: '20px', paddingRight: '20px', paddingTop: '20px'
                    }}
                >
                    {ncicVehicleSearchData === null &&
                        <Grid container spacing={1} className="mb-4 mt-0 flex flex-row">
                            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_TagStateList" />} onReset={() => { }}>
                                    {/* TagState */}
                                    <Autocomplete
                                        disablePortal
                                        id="combo-box-demo"
                                        onChange={handleChangetagState}
                                        classes={{ paper: classes.paperHeight, listbox: classes.listbox }}
                                        options={TagStateList}
                                        getOptionLabel={(option) => option.state}
                                        value={tagstate}
                                        onKeyDown={(event) => {
                                            if (event.key === 'Tab') {
                                                const listboxNode = document.querySelector('[role="listbox"]');
                                                // Ensure the dropdown is open and get the active option
                                                if (listboxNode) {
                                                    const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');
                                                    if (activeOption) {
                                                        // Find the selected option
                                                        const selectedItem = TagStateList.find(option =>
                                                            option.state === activeOption.innerText.trim() // Use trim() to avoid leading/trailing spaces
                                                        );
                                                        if (selectedItem) {
                                                            // Trigger selection
                                                            handleChangetagState(null, selectedItem);
                                                        }
                                                    }
                                                }
                                            }
                                        }}
                                        renderInput={(params) =>
                                            <TextField
                                                {...params}
                                                label={t("tagState")}
                                                InputProps={{
                                                    ...params.InputProps,
                                                    disableUnderline: true, // Optionally customize the input's underline
                                                }}
                                            />
                                        }
                                    />
                                </ErrorBoundary>
                            </Grid>
                            <Grid item xs={12} sm={5} md={7} lg={7} xl={7}>
                                <Controller
                                    name="tagNumber"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            inputRef={tagNumberRef}
                                            className="w-full"
                                            type="text"
                                            label={t("tagNumber")}
                                            variant="outlined"
                                            onChange={onTagNumberChange}
                                            value={tagNumber}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={2} md={2} lg={2} xl={2} className="gap-x-4">
                                <Button
                                    type="button"
                                    color="primary"
                                    autoFocus
                                    variant="contained"
                                    className="m-4 dialogButtonCls"
                                    onClick={() => onVehicleTagSearch()}
                                >
                                    {t("run")}
                                </Button>
                            </Grid>
                            <Grid item xs={12} sm={5} md={10} lg={10} xl={10}>
                                <Controller
                                    name="VIN"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            className="w-full"
                                            type="text"
                                            label={t("vin")}
                                            variant="outlined"
                                            onChange={onVinChange}
                                            value={vin}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={2} md={2} lg={2} xl={2} className="gap-x-2">
                                <Button
                                    type="button"
                                    color="primary"
                                    autoFocus
                                    variant="contained"
                                    className="m-2 dialogButtonCls"
                                    onClick={() => vinSearchClick()}
                                >
                                    {t("run")}
                                </Button>
                            </Grid>
                        </Grid>
                    }
                    {ncicVehicleSearchData !== null &&
                        <>
                            {ncicVehicleSearchData?.map((response, index) => (
                                <>
                                    {response !== null &&
                                        <>
                                            {/* Vehicle Parsing UI */}
                                            {response.vehicles !== undefined && response.vehicles.length > 0 &&
                                                <Box component="fieldset" style={{ height: "400px", overflowY: "auto" }}
                                                    sx={{
                                                        border: "1px solid #ccc",
                                                        borderRadius: "8px",
                                                        padding: "18px",
                                                        overflowY: "auto",
                                                        boxSizing: "border-box",
                                                    }} >
                                                    <legend style={{ padding: '0 10px', fontSize: '1.3rem' }}>{t("parsedResponse")}</legend>
                                                    <div style={{ paddingBottom: "10px", overflow: "auto" }}>
                                                        {response.vehicles.map((item, index) => (
                                                            <>
                                                                <label style={fw_9}>{item.type} :</label>
                                                                <Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
                                                                    {item.fields.map((x, index) => (
                                                                        <Grid item xs={6} style={fw_8} key={index}>
                                                                            {x.title}: <span style={fw_7}>{x.value}</span>
                                                                        </Grid>
                                                                    ))}
                                                                </Grid>
                                                                <br />
                                                            </>
                                                        ))}
                                                    </div>
                                                </Box>
                                            }
                                            <br />
                                        </>
                                    }
                                </>
                            ))}
                        </>
                    }
                </Box>
                {ncicVehicleSearchData !== null &&
                    <Grid container spacing={1} className="mb-4">
                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="float-right mt-4 ">
                            <div className="float-right">
                                <Button
                                    // type="submit"
                                    color="secondary"
                                    onClick={onSubmit}
                                    autoFocus
                                    variant="contained"
                                    className="m-4 dialogButtonCls"
                                >
                                    {t("save")}
                                </Button>
                                <Button
                                    onClick={handleVehicleSearchDataCancel}
                                    className="m-4 dialogButtonCls"
                                    color="primary"
                                    variant="contained"
                                >
                                    {t('cancel')}
                                </Button>
                            </div>
                        </Grid>
                    </Grid>
                }
            </form>
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddNcicToken" />} onReset={() => { }}>
                <AddNcicToken ref={AddNcicTokenRef} passToken={getToken} />
            </ErrorBoundary>
            <ErrorBoundary
                FallbackComponent={(props) => (
                    <ErrorPage {...props} componentName="ChangeNcicPasswordDialog" />
                )}
                onReset={() => { }}>
                <ChangeNcicPasswordDialog
                    ref={changePasswordDialogRef}
                    onSave={handlePasswordChange}
                    disableCurrentPassword={true}
                />
            </ErrorBoundary>
        </div>

    );
}

export default AddNCICVehicle;