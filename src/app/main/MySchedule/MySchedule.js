import React, { useState, useEffect, useRef } from "react";
import _ from "@lodash";
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { useForm, Controller } from 'react-hook-form';
import {
    Grid, CardContent, Card, AppBar, Toolbar, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
    DialogContentText, InputLabel, OutlinedInput, Chip, useTheme, Autocomplete, TextField,
    Backdrop,
} from '@mui/material';

import FuseScrollbars from "@fuse/core/FuseScrollbars";
import { Tree, TreeItem, TreeItemsGroup } from 'smart-webcomponents-react/tree';
import { checkValueEmptyOrNull, convertTo12HourFormat } from "../utils/utils";
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import "./MySchedule.css";
import CircularProgressLoader from "../SharedComponents/CircularProgressLoader/CircularProgressLoader";
import Schedule from "../components/Schedule/Schedule";
import { getShiftAllocationSchedule, removeShiftAllocationScheduleUser, updateShiftAllocationSchedule } from "../store/shiftAllocationScheduleSlice";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../SharedComponents/ErrorPage/ErrorPage";
import AddUserDialog from "../components/Schedule/AddUSerDialog";
import ConfirmationDialog from "../components/ConfirmationDialog/ConfirmationDialog";
import { showMessage } from "app/store/fuse/messageSlice";
import 'smart-webcomponents-react/source/styles/smart.default.css';
import 'smart-webcomponents-react/source/styles/components/smart.scheduler.css';
import FuseLoading from "@fuse/core/FuseLoading";
import { makeStyles } from "@mui/styles";

let dateData = [];

const useStyles = makeStyles((theme) => ({
    backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },

}));


function MySchedule(props) {
    const classes = useStyles(props);
    const { t } = useTranslation('languageConfig');
    const { control, setValue, formState, handleSubmit, reset, trigger, setError } = useForm({
        mode: 'onChange',
    });

    const dispatch = useDispatch();


    const ScheduleAllocationData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.myScheduleSclice.data);
    const ScheduleAllocationFlag = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.myScheduleSclice.flag);
    const shift = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.myScheduleSclice.shift);
    const team = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.myScheduleSclice.Team);
    const deparment = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.myScheduleSclice.Department);
    const users = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.myScheduleSclice.Users);
    const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.myScheduleSclice.isloading);
    //const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.schedule.isloading);
    const [open, setOpen] = React.useState(false);
    const [openEdit, setOpenEdit] = React.useState(false);
    const [removeID, setRemoveID] = React.useState(0);
    const [dropFlag, setDropFlag] = useState(false);
    const scheduler = useRef(null);
    const calendar = useRef(null);
    const treeref = useRef(null);
    const primaryContainer = useRef(null);


    let filteredShiftsData = [...new Map(ScheduleAllocationData.map(item => [item["shiftcode"], item])).values()]

    useEffect(() => {
        dispatch(getShiftAllocationSchedule())
    }, []);



    const getData = () => {
        let data = [];
        ScheduleAllocationData.forEach(function (item, index) {
            let event = {
                label: item.userName + ' - ' + item.teamName,
                dateStart: new Date(item.startDateTime),
                dateEnd: new Date(item.endDateTime),
                status: 'tentative',
                backgroundColor: item.shiftColor,
                repeat: {
                    repeatFreq: 'daily',
                    repeatInterval: 1,
                    repeatEnd: new Date(item.endDateTime),
                },
                data: item
            };
            data.push(event);

        })
        return data;
    }

    let data = getData();

    function ShowErroMessage(message) {
        dispatch(showMessage({
            message: message,
            autoHideDuration: 2000,
            anchorOrigin: { vertical: 'top', horizontal: 'center' }, variant: 'warning'
        }));
    }

    const getTime = (OriginalStartDate, OriginalEndDate, DragStartDate, DragEndDate, shiftDuration) => {
        const StartHours = OriginalStartDate.getHours();
        const StartMinutes = OriginalStartDate.getMinutes();
        const EndMinutes = OriginalEndDate.getMinutes();
        const newStartDate = new Date(DragStartDate);
        newStartDate.setHours(StartHours);
        newStartDate.setMinutes(StartMinutes);
        const newEndDate = new Date(DragEndDate);
        newEndDate.setHours(new Date(newStartDate).getHours() + parseInt(shiftDuration));
        newEndDate.setMinutes(EndMinutes);
        let data = {
            newStartDate,
            newEndDate
        }

        return data
    }

    const dragEnd = (event) => {

        let eventID = event.detail.item.data._id
        let dragData = ScheduleAllocationData.filter(x => x._id === eventID)[0]
        let dragData1 = ScheduleAllocationData.filter(x => new Date(x.startDateTime).toLocaleDateString() == new Date(event.detail.itemDateRange.dateStart).toLocaleDateString())
        let flag = dragData1.filter(x => x.userID == event.detail.item.data.userID && x.shiftcode == event.detail.item.data.shiftcode)
        if (dragData) {
            if (new Date(dragData.endDateTime).toLocaleDateString() !== new Date(event.detail.itemDateRange.dateEnd).toLocaleDateString()) {
                if (flag.length == 0) {
                    setDropFlag(false)
                    let dates = getTime(event.detail.item.dateStart, event.detail.item.dateEnd, event.detail.itemDateRange.dateStart, event.detail.itemDateRange.dateEnd, event.detail.item.data.shiftDuration)
                    let x = {
                        StartDate: new Date(dates.newStartDate),
                        EndDate: new Date(dates.newEndDate),

                    }

                    dispatch(updateShiftAllocationSchedule(x, eventID, "list"))
                }
                else {
                    setDropFlag(true)
                    ShowErroMessage(t("userExist"));
                }
            }
            else {
                setDropFlag(true)
            }


        }
    }


    const onItemClick = (event) => {

        dateData = []
        if (ScheduleAllocationFlag) {
            if (event.detail.item.data) {
                setOpen(true);
                setRemoveID(event.detail.item.data._id);
            } else {
                setOpenEdit(true)
                dateData.push({
                    startDate: new Date(event.detail.item.dateEnd).toLocaleDateString(),
                    endDate: new Date(event.detail.item.dateEnd).toLocaleDateString()
                })
            }
        }
        else {
            setOpenEdit(false);
            setOpen(false);
        }

    }

    const handleClose1 = (newValue) => {
        setOpenEdit(false);

    };
    const handleClose = (newValue) => {
        setOpen(false);
        if (newValue) {
            dispatch(removeShiftAllocationScheduleUser(removeID, "list"));
        }

    };

    const [loading, setLoading] = useState();
    useEffect(() => {
        setLoading(isloadingvalue)
    }, [isloadingvalue]);

    return (
        <>
            <Grid container>
                <Backdrop className={classes.backdrop} open={loading}>
                    <FuseLoading variant="determinate" />
                </Backdrop>
                <div className="w-full flex flex-col">
                    <FuseScrollbars
                        className="flex-grow overflow-x-auto m-16"
                    >
                        <Grid container>
                            <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                                <Tree ref={treeref} filterable={false} toggleElementPosition="far" style={{ width: '99%' }}>
                                    <TreeItemsGroup expanded>{t("legend")}
                                        {filteredShiftsData.map((label) => (
                                            <TreeItem ><FiberManualRecordIcon style={{ color: label.shiftColor }} />{checkValueEmptyOrNull(label.ShiftName)}, {convertTo12HourFormat(label.shiftStartTime)} to {convertTo12HourFormat(label.shiftEndTime)}</TreeItem>
                                        ))}
                                    </TreeItemsGroup>
                                </Tree>
                            </Grid>

                            <Grid item xs={12} sm={10} md={10} lg={10} xl={10} >
                                <div className="divScroll">
                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="Schedule" />} onReset={() => { }}>
                                        {ScheduleAllocationFlag ?
                                            <Schedule
                                                data={data}
                                                todayDate={new Date()}
                                                ScheduleAllocationData={ScheduleAllocationData}
                                                // isDragAndDrop={true}
                                                isDragAndDrop={false}
                                                onItemClick={onItemClick}
                                                onDragEnd={dragEnd}
                                                dropFlag={dropFlag}
                                                disableSelection={false}
                                                disableWindowEditor={false}
                                            ></Schedule>
                                            :
                                            <Schedule
                                                data={data}
                                                todayDate={new Date()}
                                                ScheduleAllocationData={ScheduleAllocationData}
                                                isDragAndDrop={true}
                                                disableSelection={true}
                                                disableWindowEditor={true}
                                            ></Schedule>
                                        }
                                    </ErrorBoundary>
                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="ConfirmationDialog" />} onReset={() => { }}>
                                        <ConfirmationDialog
                                            id="ringtone-menu"
                                            keepMounted
                                            open={open}
                                            text={t("deleteText")}
                                            onClose={handleClose}
                                            value={removeID}
                                        >
                                        </ConfirmationDialog>
                                    </ErrorBoundary>
                                    {openEdit &&
                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddUserDialog" />} onReset={() => { }}>
                                            <AddUserDialog
                                                id="ringtone-menu"
                                                keepMounted
                                                open={openEdit}
                                                // text={t("deleteText")}
                                                onClose={handleClose1}
                                                dates={dateData}
                                                code="list"
                                                ScheduleAllocationData={ScheduleAllocationData}
                                                TeamData={team}
                                                ShiftsArray={shift}
                                                DepartmentData={deparment}
                                                Users={users}
                                            >
                                            </AddUserDialog>
                                        </ErrorBoundary>
                                    }
                                </div>
                            </Grid>
                        </Grid>
                    </FuseScrollbars>
                </div>
            </Grid>

        </>
    );
}



export default MySchedule;
