import { ErrorBoundary } from "react-error-boundary";
import AddNcicToken from "../../Dailog/AddNcicToken";
import {
    Accordion, AccordionDetails, AccordionSummary, Button, DialogActions,
    DialogContent, DialogTitle, Grid, TextField, Typography, Icon, IconButton, Radio, RadioGroup,
    FormControlLabel, FormControl,
    Dialog
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import React, { useRef, useEffect, } from "react";
import { makeStyles } from "@mui/styles";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ErrorPage from "../../SharedComponents/ErrorPage/ErrorPage";

const useStyles = makeStyles((theme) => ({
    formControl: {
        // margin: theme.spacing(1),
        minWidth: 120,
        width: "100%",
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
}));

function VehicleSearchNcic() {
    const { t } = useTranslation('languageConfig');
    const classes = useStyles();
    const [open, setOpen] = React.useState(false);
    const dispatch = useDispatch();
    const user = useSelector(({ auth }) => auth.user);
    const formRef = useRef(null);

    const { control, setValue, formState, handleSubmit, reset, trigger, setError, } = useForm({
        mode: "onChange",
    });

    const AddNcicTokenRef = useRef();
    const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
    const vehicle = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.vehicledata);
    const [expandedForm, setExpandedForm] = React.useState(true);
    const [expanded, setExpanded] = React.useState(true);
    const [expandedCopy, setExpandedCopy] = React.useState(true);
    const [token, setToken] = React.useState("");
    const ncicLoginSucees = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.ncicLoginSucees);
    const handleChangeForm = (panel) => (event, isExpanded) => {
        setExpandedForm(isExpanded ? panel : false);
    };
    const [finalData, setFinalData] = React.useState(null);
    const [ncicUserName, setNcicUserName] = React.useState(user.data.ncicUserName);
    const [ncicPassword, setNcicPassword] = React.useState(user.data.ncicPassword);
    const [searchFilter, setSearchFilter] = React.useState("");

    const handleChange = (panel) => (event, isExpanded) => {
        setExpanded(isExpanded ? panel : false);
    };
    const handleChangeCopy = (panel) => (event, isExpandedCopy) => {
        setExpandedCopy(isExpandedCopy ? panel : false);
    };

    function checkExpandForm() {
        setExpandedForm(expandedForm ? false : true);
    };

    const handleClose = () => {
        clear();
        setOpen(false);
        dispatch(clearVehicleSearchData());
        dispatch(clearVehicleSearchDataCopy());
    };

    const resetClick = () => {
        clear();
        dispatch(clearVehicleSearchData());
        dispatch(clearVehicleSearchDataCopy());
    };

    function callNcicDetails(model) {
        checkExpandForm();
        if (searchFilter === "LN") {
            setFinalData({
                SessionID: "",
                AgencyCode: user.data?.defaultAgency,
                rmdUserID: currentRPSUserDetails !== null ? currentRPSUserDetails.RPSUserID.toString() : "0",
                RMDUser: currentRPSUserDetails !== null ? currentRPSUserDetails.userName : "",
                VehicleYear: !isEmptyOrNull(model.Year) ? model.Year : "",
                VehicleMake: !isEmptyOrNull(model.Make) ? model.Make : "",
                LicenseNum: !isEmptyOrNull(model.LicenseNum) ? model.LicenseNum : "",
                LicenseState: !isEmptyOrNull(model.LicenseState) ? model.LicenseState : "",
                LicenseYear: !isEmptyOrNull(model.LicenseYear) ? model.LicenseYear : "",
                LicenseType: !isEmptyOrNull(model.LicenseType) ? model.LicenseType : "",
                callId: 0
            })
        } else {
            setFinalData({
                SessionID: "",
                AgencyCode: user.data?.defaultAgency,
                rmdUserID: currentRPSUserDetails !== null ? currentRPSUserDetails.RPSUserID.toString() : "0",
                RMDUser: currentRPSUserDetails !== null ? currentRPSUserDetails.userName : "",
                VIN: !isEmptyOrNull(model.VINNumber) ? model.VINNumber : "",
                VehicleYear: !isEmptyOrNull(model.Year) ? model.Year : "",
                VehicleMake: !isEmptyOrNull(model.Make) ? model.Make : "",
                LicenseNum: !isEmptyOrNull(model.LicenseNum) ? model.LicenseNum : "",
                LicenseState: !isEmptyOrNull(model.LicenseState) ? model.LicenseState : "",
                LicenseYear: !isEmptyOrNull(model.LicenseYear) ? model.LicenseYear : "",
                LicenseType: !isEmptyOrNull(model.LicenseType) ? model.LicenseType : "",
                callId: 0
            })
        }
        dispatch(CheckNcicSession(user.data?.defaultAgency, ncicUserName, ncicPassword));
        clear();
        handleClose();
        setToken("");
    };

    function onSubmit(model) {
        if (user.data.isNCICTokenRequired) {
            if (token !== undefined && token !== null && token !== "") {
                callNcicDetails(model)
                setToken("")
                handleClose()
            }
            else {
                AddNcicTokenRef.current.openNcicDialog()
            }
        }
        else {
            callNcicDetails(model);
            setToken("");
            handleClose();
        }
    };

    function clear() {
        reset({
            Year: "", Make: "", Model: "", Color: "", ST: "", TagNumber: "", LicenseNum: "",
            LicenseState: "", LicenseYear: "", LicenseType: "", VINNumber: ""
        });
    };

    const getToken = (token) => {
        //setNcicUserName("5133414")
        setNcicPassword(`${user.data.ncicPassword}${token}`)
        setToken(token)
    }

    const handleSearchChange = event => {
        setSearchFilter(event.target.value);
    };

    useEffect(() => {
        if (ncicLoginSucees && !isEmptyOrNull(finalData)) {
            if (searchFilter !== "") {
                if (searchFilter === "LN") {
                    dispatch(VehicleSearchLicense(finalData))
                }
                else {
                    dispatch(VehicleSearchByVin(finalData))
                }
                clear();
                setToken("");
            }
        }
    }, [ncicLoginSucees]);

    return (
        <div>
            <Dialog
                fullWidth={true}
                maxWidth="md"
                open={open}
                onClose={handleClose}
                aria-labelledby="responsive-dialog-title"
            >
                <IconButton
                    onClick={handleClose}
                    aria-label="show more"
                    className="closeButton"
                >
                    <Icon>close</Icon>
                </IconButton>

                <Accordion
                    expanded={expandedForm}
                    onChange={handleChangeForm("panel1")}
                    TransitionProps={{ unmountOnExit: true }}
                >
                    <AccordionSummary
                        expandIcon={<ExpandMoreIcon />}
                        aria-controls="panel1bh-content"
                        id="panel1bh-header"
                    >
                        <DialogTitle id="responsive-dialog-title">
                            {t("queryVehicle")}
                        </DialogTitle>

                    </AccordionSummary>
                    <AccordionDetails>
                        <Typography className="modelContentDiv">
                            <DialogContent dividers>
                                <form onSubmit={handleSubmit(onSubmit)} ref={formRef}>
                                    <Grid container spacing={1}>
                                        <Grid container spacing={1} className="mb-4 mt-4">
                                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                <Controller
                                                    name="gender"
                                                    control={control}
                                                    render={({ field }) => (
                                                        <FormControl>
                                                            {/* <FormLabel id="demo-row-radio-buttons-group-label">{t("search")}</FormLabel> */}
                                                            <RadioGroup
                                                                {...field}
                                                                row
                                                                aria-labelledby="demo-row-radio-buttons-group-label"
                                                                value={searchFilter}
                                                                onChange={handleSearchChange}
                                                            >
                                                                <FormControlLabel value="LN" control={<Radio />} label={t("searchByLicenseNumber")} />
                                                                <FormControlLabel value="VIN" control={<Radio />} label={t("searchByVINNumber")} />
                                                            </RadioGroup>
                                                        </FormControl>
                                                    )}
                                                />
                                            </Grid>
                                            {searchFilter === "LN" &&
                                                <>
                                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                        <Controller
                                                            name="LicenseNum"
                                                            control={control}
                                                            render={({ field }) => (
                                                                <TextField
                                                                    {...field}
                                                                    className="w-full"
                                                                    type="text"
                                                                    label={t("licenseNum")}
                                                                    variant="outlined"
                                                                />
                                                            )}
                                                        />
                                                    </Grid>
                                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                        <Controller
                                                            name="LicenseState"
                                                            control={control}
                                                            render={({ field }) => (
                                                                <TextField
                                                                    {...field}
                                                                    className="w-full"
                                                                    type="text"
                                                                    label={t("licenseState")}
                                                                    variant="outlined"
                                                                />
                                                            )}
                                                        />
                                                    </Grid>
                                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                        <Controller
                                                            name="LicenseYear"
                                                            control={control}
                                                            render={({ field }) => (
                                                                <TextField
                                                                    {...field}
                                                                    className="w-full"
                                                                    type="text"
                                                                    label={t("licenseYear")}
                                                                    variant="outlined"
                                                                />
                                                            )}
                                                        />
                                                    </Grid>
                                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                        <Controller
                                                            name="LicenseType"
                                                            control={control}
                                                            render={({ field }) => (
                                                                <TextField
                                                                    {...field}
                                                                    className="w-full"
                                                                    type="text"
                                                                    label={t("licenseType")}
                                                                    variant="outlined"
                                                                />
                                                            )}
                                                        />
                                                    </Grid>
                                                </>
                                            }

                                            {searchFilter === "VIN" &&
                                                <>
                                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                        <Controller
                                                            name="VINNumber"
                                                            control={control}
                                                            render={({ field }) => (
                                                                <TextField
                                                                    {...field}
                                                                    className="w-full"
                                                                    type="text"
                                                                    label={t("vinNumber")}
                                                                    variant="outlined"
                                                                />
                                                            )}
                                                        />
                                                    </Grid>
                                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                        <Controller
                                                            name="Year"
                                                            control={control}
                                                            render={({ field }) => (
                                                                <TextField
                                                                    {...field}
                                                                    className="w-full"
                                                                    type="text"
                                                                    label={t("year")}
                                                                    variant="outlined"
                                                                />
                                                            )}
                                                        />
                                                    </Grid>
                                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                        <Controller
                                                            name="Make"
                                                            control={control}
                                                            render={({ field }) => (
                                                                <TextField
                                                                    {...field}
                                                                    className="w-full"
                                                                    type="text"
                                                                    label={t("make")}
                                                                    variant="outlined"
                                                                />
                                                            )}
                                                        />
                                                    </Grid>
                                                </>}{" "}
                                        </Grid>
                                    </Grid>
                                    <DialogActions>
                                        <Button
                                            autoFocus
                                            onClick={resetClick}
                                            color="primary"
                                            variant="contained"
                                        >
                                            {t("reset")}
                                        </Button>
                                        <Button
                                            type="submit"
                                            color="primary"
                                            autoFocus
                                            variant="contained"
                                        >
                                            {t("search")}
                                        </Button>
                                    </DialogActions>
                                </form>
                            </DialogContent>
                        </Typography>
                    </AccordionDetails>
                </Accordion>

                {vehicle.length > 0 && (
                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                        <Accordion
                            expanded={expanded}
                            onChange={handleChange("panel1")}
                            TransitionProps={{ unmountOnExit: true }}
                        >
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                aria-controls="panel1bh-content"
                                id="panel1bh-header"
                            >
                                <DialogTitle id="responsive-dialog-title">
                                    {t("agencyResults")}
                                </DialogTitle>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="QueryVehicleSearchResultAgency" />} onReset={() => { }}>
                                        <QueryVehicleSearchResultAgency />
                                    </ErrorBoundary>
                                </Grid>
                            </AccordionDetails>
                        </Accordion>

                        <Accordion
                            expanded={expandedCopy}
                            onChange={handleChangeCopy("panel1")}
                            TransitionProps={{ unmountOnExit: true }}
                        >
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                aria-controls="panel1bh-content"
                                id="panel1bh-header"
                            >
                                <DialogTitle id="responsive-dialog-title">
                                    {t("ncicResults")}
                                </DialogTitle>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                    {/* <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="QueryVehicleSearchResultNCIC" />} onReset={() => { }}>
                                        <QueryVehicleSearchResultNCIC />
                                    </ErrorBoundary> */}
                                </Grid>
                            </AccordionDetails>
                        </Accordion>
                    </Grid>
                )}

            </Dialog>
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddNcicToken" />} onReset={() => { }}>
                <AddNcicToken ref={AddNcicTokenRef} passToken={getToken} />
            </ErrorBoundary>
        </div>
    );
}

export default VehicleSearchNcic;