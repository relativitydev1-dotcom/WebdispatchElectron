import React, { forwardRef, useRef, useImperativeHandle, useEffect, } from "react";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";
import IconButton from "@mui/material/IconButton";
import { useSelector } from "react-redux";
import Icon from "@mui/material/Icon";
import CircularProgressLoader from "../CircularProgressLoader/CircularProgressLoader";
import { clearSearchData } from "../../store/vehicleSlice";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../ErrorPage/ErrorPage";
import DisplayVehicleSearchTableData from "./DisplayVehicleTable";
import { Backdrop } from "@mui/material";
import FuseLoading from "@fuse/core/FuseLoading";
import { makeStyles } from "@mui/styles";


const useStyles = makeStyles((theme) => ({
    backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
}));

const DisplayVehicleSearchData = forwardRef((props, ref) => {
    const classes = useStyles();
    const { t } = useTranslation('languageConfig');
    const [open, setOpen] = React.useState(false);
    const [loading, setLoading] = React.useState(false);
    const [data, setData] = React.useState([]);
    const dispatch = useDispatch();

    const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.isloading);
    const vehicleDetails = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.vehicleDetails);

    const handleClickOpen = () => {
        setOpen(true);
    };

    useImperativeHandle(ref, () => ({
        openVehicleSearch(data) {
            setData(data)
            handleClickOpen();
        },
    }));

    const handleClose = () => {
        setOpen(false);
        dispatch(clearSearchData())
    };

    useEffect(() => {
        handleClose()
    }, [vehicleDetails]);


    return (
        <div>

            <Dialog
                fullWidth={true}
                maxWidth="xxl"
                open={open}
                //onClose={handleClose}
                aria-labelledby="responsive-dialog-title"
            >
                <div className="flex flex-row-reverse mt-16 mr-16">

                    <IconButton
                        onClick={handleClose}
                        aria-label="show more"
                    >
                        <Icon>close</Icon>
                    </IconButton>
                </div>
                <DialogContent dividers>
                    <Backdrop className={classes.backdrop} open={isloadingvalue}>
                        <FuseLoading variant="determinate" />
                    </Backdrop>
                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="DisplayVehicleSearchTableData" />} onReset={() => { }}>
                        <DisplayVehicleSearchTableData className="mb-80" vehicleData={data} />
                    </ErrorBoundary>
                </DialogContent>
            </Dialog>
        </div>
    );
});

export default DisplayVehicleSearchData;