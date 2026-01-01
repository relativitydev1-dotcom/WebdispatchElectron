import React, { useRef, useEffect, } from "react";
import { useDispatch, useSelector } from "react-redux";
import "./SearchComponent.css";
import { Controller, useForm } from "react-hook-form";
import { Backdrop, TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import { GetVehicleSearch, setLoading } from "../../store/vehicleSlice";
import DisplayVehicleSearchData from "./DisplayVehicleSearchData";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../ErrorPage/ErrorPage";
import FuseLoading from "@fuse/core/FuseLoading";
import { makeStyles } from "@mui/styles";
import { showMessage } from "app/store/fuse/messageSlice";
import Loader from "../Loader/Loader";
import { dispatchVehicleLoader } from "../../store/dispatchCallSlice";

const useStyles = makeStyles((theme) => ({
    backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
}));

function VehicleSearch(props) {
    const [tagNumber, setTagNumber] = React.useState("");
    const [vin, setVin] = React.useState("");
    const classes = useStyles();
    const dispatch = useDispatch();
    const { t } = useTranslation('languageConfig');

    const { control, setValue, formState, handleSubmit, reset, trigger, setError, } = useForm({
        mode: "onChange",
    });
    const vehicleSearchData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.vehicleSearchData);
    const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.isloading);

    const vehicleDialogRef = useRef(null);

    async function onSubmit() {
        if (tagNumber !== "" || vin !== "") {
            if (props.isTrafficStop) {
                dispatch(dispatchVehicleLoader(true));
                await dispatch(GetVehicleSearch(tagNumber, vin))
                dispatch(dispatchVehicleLoader(false));
            } else {
                dispatch(GetVehicleSearch(tagNumber, vin))
            }
        } else {
            ShowErroMessage("Please enter Vin or Tag Number to search.");
        }
    }

    function ShowErroMessage(message) {
        dispatch(showMessage({
            message: message,
            autoHideDuration: 2000,
            anchorOrigin: { vertical: 'top', horizontal: 'center' }, variant: 'warning'
        }));
    };

    useEffect(() => {
        if (vehicleSearchData.length > 0) {
            vehicleDialogRef.current.openVehicleSearch(vehicleSearchData);
        }
    }, [vehicleSearchData]);

    function clear() {
        setTagNumber("")
        setVin("")
    }

    function onTagChangeChange(event) {
        setTagNumber(event.target.value)
    }

    function onVinChange(event) {
        setVin(event.target.value)
    }

    return (
        <div>
            <form
                onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
                <Grid container spacing={1} sx={{ position: 'relative' }}>
                    {!props.isTrafficStop &&
                        <Backdrop className={classes.backdrop} open={isloadingvalue}>
                            <FuseLoading variant="determinate" />
                        </Backdrop>
                    }
                    <Grid container spacing={1} className="mb-4 mt-4 ml-3 flex flex-row">
                        <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
                            <Controller
                                name="tagnumber"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("tagNumber")}
                                        variant="outlined"
                                        onChange={onTagChangeChange}
                                        value={tagNumber}
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={4.5} md={4.5} lg={4.5} xl={4.5}>
                            <Controller
                                name="vin"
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
                        <Grid item xs={12} sm={3.5} md={3.5} lg={3.5} xl={3.5} className="gap-x-4">
                            <div >
                                <Button
                                    type="submit"
                                    color="primary"
                                    autoFocus
                                    variant="contained"
                                    className="m-4 dialogButtonCls"
                                    onClick={(e) => { e.preventDefault(); onSubmit(); }}
                                >
                                    {t("search")}
                                </Button>
                                <Button
                                    autoFocus
                                    onClick={clear}
                                    color="primary"
                                    variant="contained"
                                    className="m-4 dialogButtonCls"
                                >
                                    {t("reset")}
                                </Button>

                            </div>
                        </Grid>
                    </Grid>
                </Grid>
            </form>

            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="DisplayVehicleSearchData" />} onReset={() => { }}>
                <DisplayVehicleSearchData ref={vehicleDialogRef} />
            </ErrorBoundary>
        </div>
    );
};

export default VehicleSearch;