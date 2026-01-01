import React, { forwardRef, useRef, useImperativeHandle, useEffect, } from "react";
import { useDispatch, useSelector } from "react-redux";
import "./SearchComponent.css";
import { Controller, useForm } from "react-hook-form";
import { Backdrop, TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import { GetPersonSearch, setLoading } from "../../store/personSlice";
import { showMessage } from "app/store/fuse/messageSlice";
import DisplaySearchData from "./DisplayPersonSearchData";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../ErrorPage/ErrorPage";
import FuseLoading from "@fuse/core/FuseLoading";
import { makeStyles } from '@mui/styles';
import Loader from "../Loader/Loader";
import { dispatchPersonLoader } from "../../store/dispatchCallSlice";

const useStyles = makeStyles((theme) => ({
    backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
}))

function SearchComponent(props) {
    const classes = useStyles(props);
    const [name, setName] = React.useState("");
    const dispatch = useDispatch();
    const { t } = useTranslation('languageConfig');
    const { control, setValue, formState, handleSubmit, reset, trigger, setError, } = useForm({
        mode: "onChange",
    });

    const individualpersonSearchData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.individualpersonSearchData);
    const masterpersonSearchData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.masterpersonSearchData);
    const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.isloading);
    const personSearchRef = useRef(null);

    async function onSubmit() {
        if (name !== "") {
            if (props.isTrafficStop) {
                dispatch(dispatchPersonLoader(true))
                await dispatch(GetPersonSearch(name))
                dispatch(dispatchPersonLoader(false))
            } else {
                dispatch(GetPersonSearch(name))
            }
            setName("");
        } else {
            ShowErroMessage("Please enter person name.");
        }
    }

    useEffect(() => {
        if (individualpersonSearchData !== undefined && individualpersonSearchData.length > 0) {
            personSearchRef.current.openSearch(individualpersonSearchData, masterpersonSearchData, "Person Data");
        }
    }, [individualpersonSearchData, masterpersonSearchData]);

    function clear() {
        setName("");
    };

    function onNameChange(event) {
        setName(event.target.value);
    };

    function ShowErroMessage(message) {
        dispatch(showMessage({
            message: message,
            autoHideDuration: 2000,
            anchorOrigin: { vertical: 'top', horizontal: 'center' }, variant: 'warning'
        }));
    };

    return (
        <div style={{ position: 'relative' }}>
            {!props.isTrafficStop &&
                <Backdrop className={classes.backdrop} open={isloadingvalue}>
                    <FuseLoading variant="determinate" />
                </Backdrop>
            }
            <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
                <Grid container spacing={1}>
                    <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
                        <Grid item xs={12} sm={8.5} md={8.5} lg={8.5} xl={8.5}>
                            <Controller
                                name="name"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("search")}
                                        variant="outlined"
                                        onChange={onNameChange}
                                        value={name}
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

            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="DisplaySearchData" />} onReset={() => { }}>
                <DisplaySearchData ref={personSearchRef} handleClear={props.handleClear} isLocalSearch={props.isLocalSearch ? true : false} />
            </ErrorBoundary>
        </div>
    );
};

export default SearchComponent;