import React, { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import FusePageCarded from "@fuse/core/FusePageCarded";
import { motion } from "framer-motion";
import {
    ThemeProvider, StyledEngineProvider, Paper, Input, IconButton, Icon,
    Typography, Button, TablePagination,
} from '@mui/material';
import { selectMainTheme } from "app/store/fuse/settingsSlice";
import { useTranslation } from "react-i18next";
import _ from "@lodash";
import { useParams } from "react-router";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import Tooltip from "@mui/material/Tooltip";
import history from "@history";
import Stack from "@mui/material/Stack";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from '@mui/icons-material/Delete';
import { ErrorBoundary } from "react-error-boundary";
import { getNavbarTheme, getRowsPerPageOptions, useWindowResizeHeight } from "../utils/utils";
import CircularProgressLoader from "../SharedComponents/CircularProgressLoader/CircularProgressLoader";
import { newUserAudit } from "../userAuditPage/store/userAuditSlice";
import CommonButton from "../SharedComponents/ReuseComponents/CommonButton";
import ErrorPage from "../SharedComponents/ErrorPage/ErrorPage";
import ConfirmationDialog from "../components/ConfirmationDialog/ConfirmationDialog";
import AddIncident from './componets/AddIncident/AddIncident';
import { IncidentAuditHistory, getIncidentListData, removeIncident, setSelectedIncidentCall } from "../store/incidentSlice";
import InfoIcon from '@mui/icons-material/Info';
import "./Incident.css"
import { useDebounce } from "@fuse/hooks";
import {
    IgrGridModule,
    IgrGridToolbar,
    IgrGridToolbarActions,
    IgrGridToolbarAdvancedFiltering,
    IgrGridToolbarHiding,
    IgrGridToolbarPinning,
    IgrGrid,
    IgrColumn,
    ColumnPinningPosition,
    ColumnPinning
} from "@infragistics/igniteui-react-grids";


IgrGridModule.register();

const pinningConfig = new ColumnPinning();
pinningConfig.columns = ColumnPinningPosition.End;

const rows = [
    {
        id: "IncidentNumber",
        align: "left",
        disablePadding: false,
        label: "Incident Number",
        sort: true,
    },
    {
        id: "Address",
        align: "left",
        disablePadding: false,
        label: "Address",
        sort: true,
    },
    {
        id: "Persons",
        align: "left",
        disablePadding: false,
        label: "Persons",
        sort: true,
    },
    {
        id: "Vehicles",
        align: "left",
        disablePadding: false,
        label: "Vehicles",
        sort: true,
    },
    {
        id: "Organization",
        align: "left",
        disablePadding: false,
        label: "Organization",
        sort: true,
    },
    {
        id: "ReportedDate",
        align: "left",
        disablePadding: false,
        label: "ReportedDate",
        sort: true,
    },
    {
        id: "Action",
        align: "left",
        disablePadding: false,
        label: "Action",
        sort: true,
    },

];

function IncidentList(props) {
    const dispatch = useDispatch();
    const mainTheme = useSelector(selectMainTheme);
    const { t } = useTranslation("languageConfig");
    const incidentRef = useRef();
    const routeParams = useParams();
    const loggedinuser = useSelector(({ auth }) => auth.user);

    const user = useSelector(({ auth }) => auth.user);

    const incident = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.incidentListdata);
    const incidentListCount = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.incidentListCount);
    //.....Call Custom hook to handle window height adjustments dynamically
    const gridHeight = useWindowResizeHeight(window.innerHeight, 275);
    const [open, setOpen] = React.useState(false);
    const [removeID, setRemoveID] = React.useState(0);
    const [searchText, setSearchText] = React.useState("");
    const [pageIndex, setPage] = React.useState(0);
    const [deleteData, setDeleteData] = React.useState(null);
    const [rowsPerPage, setRowsPerPage] = React.useState(100);
    const [order, setOrder] = React.useState({
        direction: "asc",
        id: "St_Name",
    });
    let colorCode = getNavbarTheme();

    useEffect(() => {
        dispatch(
            newUserAudit({
                activity: "Access Incident List",
                user: user,
                appName: "Incident",
            })
        );
    }, []);

    const deleteIncident = (n) => {
        setOpen(true);
        setRemoveID(n._id);
        setDeleteData(n);
    };

    const handleClose = (newValue) => {
        setOpen(false);
        if (newValue) {
            props.value
            let oldvalue = {
                Add_Number: deleteData.Add_Number,
                AddNum_Suf: deleteData.AddNum_Suf,
                St_PreDir: deleteData.St_PreDir,
                St_Name: deleteData.St_Name,
                St_PosTyp: deleteData.St_PosTyp,
                St_PosDir: deleteData.St_PosDir,
                Building: deleteData.Building,
                Addr_Type: deleteData.Addr_Type,
                Unit: deleteData.Unit,
                Floor: deleteData.Floor,
                Post_City: deleteData.Post_City,
                State: deleteData.State,
                Zip_Code: deleteData.Zip_Code,
                Plus_4: deleteData.Plus_4,
                Latitude: deleteData.Latitude,
                Longitude: deleteData.Longitude,
            }
            let incidentHistory = {
                incidentId: deleteData._id,
                changeFrom: "Incident Delete",
                changedBy: user.data.fullName,
                email: user.data.email,
                userId: user.data.id,
                incidentFieldChanged: Object.keys(oldvalue),
                incidentOldValue: Object.values(oldvalue),
                incidentCurrentValue: [],
                code: routeParams.code,
                action: "delete"
            };
            dispatch(removeIncident(removeID, routeParams.code, loggedinuser.data.id));
            dispatch(getIncidentListData(routeParams.code, loggedinuser.data.id, order.id, order.direction, pageIndex * rowsPerPage, rowsPerPage, searchText === '' ? null : searchText));
            dispatch(IncidentAuditHistory(incidentHistory));
        }
        setDeleteData(null);
    };

    function handleChangePage(event, value) {
        setPage(value);
    }

    function handleChangeRowsPerPage(event) {
        setRowsPerPage(event.target.value);
        setPage(0);
    }

    const search = useDebounce((search, pageIndex, rowsPerPage) => {
        dispatch(getIncidentListData(routeParams.code, loggedinuser.data.id, order.id, order.direction, pageIndex * rowsPerPage, rowsPerPage, search === '' ? null : search));
    }, 500);

    useEffect(() => {
        if (loggedinuser.data.id != "" && loggedinuser.data.id != null && loggedinuser.data.id != undefined) {
            if (searchText !== '') {
                search(searchText, pageIndex, rowsPerPage);
            } else {
                dispatch(getIncidentListData(routeParams.code, loggedinuser.data.id, order.id, order.direction, pageIndex * rowsPerPage, rowsPerPage, searchText === '' ? null : searchText));
            }
        }
    }, [props, loggedinuser, pageIndex, rowsPerPage, searchText]);

    const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.isloading);
    const [loading, setLoading] = useState();

    useEffect(() => {
        setLoading(isloadingvalue)
    }, [isloadingvalue]);

    let PagingDetails = {
        pageIndex: pageIndex,
        rowsPerPage: rowsPerPage,
        id: order.id,
        direction: order.direction,
        searchText: searchText === '' ? null : searchText,
    }

    const details = (n) => {
        debugger;
        dispatch(setSelectedIncidentCall(n));
        dispatch(setSelectedIncidentCall(n));
        history.push(`/incident/incident/${routeParams.code}/1/${n._id}`);
    };

    const ActionIcons = (n) => {
        if (n && n.dataContext) {
            let row = n.dataContext.cell.row.data.fullData;

            return (
                <>
                    <div>
                        <Tooltip title={t("viewDetails")}>
                            <IconButton
                                variant="contained"
                                aria-label="Back"
                                color="primary"
                                onClick={() => details(row)}
                                size="large"
                            >
                                <InfoIcon />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title={t("edit")}>
                            <IconButton
                                variant="contained"
                                aria-label="Back"
                                color="primary"
                                onClick={() =>
                                    incidentRef.current.handleClickOpen("Edit", PagingDetails, row, 'Update', row._id)
                                }
                                size="large"
                            >
                                <EditIcon />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title={t("delete")}>
                            <IconButton
                                variant="contained"
                                aria-label="Back"
                                color="primary"
                                onClick={() => deleteIncident(row)}
                                size="large"
                            >
                                <DeleteIcon />
                            </IconButton>
                        </Tooltip>
                    </div >
                </>
            );
        }
    };

    const rowData = (incident !== null && incident !== undefined) && incident.map(item => {
        const row = {};
        rows.forEach(rowConfig => {
            row[rowConfig.id] = item[rowConfig.id];
            row["_id"] = item._id;
            row["incidentNumber"] = item.incidentNumber ?? "";
            row["address"] = `${item.Add_Number ?? ""} ${item.St_Name ?? ""} ${item.St_PosTyp ?? ""} ${item.Post_City ?? ""} ${item.State ?? ""} ${item.Zip_Code ?? ""}`;
            row["persons"] = item.incidentPersons.length ?? "";
            row["vehicles"] = item.incidentVehicles.length ?? "";
            row["organizations"] = item.incidentOrganisation.length ?? "";
            row["reportedDate"] = new Date(item.reportDate).toLocaleDateString("en-US") ?? "";
            row["fullData"] = item;
            row["action"] = ActionIcons(item);
        });
        return row;
    });

    const groupByRowTemplate = (ctx) => {
        const groupRow = ctx.dataContext.implicit;
        return (
            <div style={{ padding: '10px', fontSize: '15px' }}>
                <span>{groupRow.value}</span> - {groupRow.records.length} Items
            </div>
        );
    };

    const incidentDescriptionTemplate = (n) => {
        // const data = props.dataContext.implicit.errors;
        let row = n.dataContext.implicit.fullData;

        return (
            row.incidentViolations.length > 0 &&
            <>
                <Typography className="text" gutterBottom component="div">
                    {t("incidentViolation")}:
                </Typography>
                {row.incidentViolations.map((field, index) => (
                    <div key={index}>
                        <span style={{ marginLeft: "10px" }}>
                            {field.description}
                        </span>
                    </div>
                ))}
            </>
        );


    };

    const rowsPerPageOptions = getRowsPerPageOptions();

    return (
        <>
            {loading && < CircularProgressLoader loading={loading} />}
            <FusePageCarded
                classes={{ content: "flex", header: "min-h-72 h-72 sm:h-136 sm:min-h-136", }}
                header={
                    <div style={{ width: "100%" }}>
                        {routeParams.code !== "list" && (
                            <div className="flex flex-1 items-center justify-between">
                                <div className="flex items-center">
                                    <Tooltip title={t("backtoAgency")} style={{ float: "right" }}>
                                        <Stack direction="row" spacing={2}>
                                            <Button
                                                className="backButton"
                                                variant="contained"
                                                startIcon={<ArrowBackOutlinedIcon />}
                                                onClick={() => history.push(`/admin/agencyOptionsList/${routeParams.code}`)}
                                            >
                                                {t("Back")}
                                            </Button>
                                        </Stack>
                                    </Tooltip>
                                </div>
                            </div>
                        )}
                        <div
                            className="flex flex-1 w-full items-center justify-between"
                            style={routeParams.code === "list" ? { paddingTop: "29px" } : {}}
                        >
                            <div className="flex items-center">
                                <Icon
                                    component={motion.span}
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1, transition: { delay: 0.2 } }}
                                    className="text-32"
                                >
                                    report_problem
                                </Icon>

                                <Typography className="hidden sm:flex mx-0 sm:mx-12" variant="h6">
                                    {t("incidents")}
                                </Typography>
                            </div>
                            <div className="flex flex-1 items-center justify-center px-12">
                                <StyledEngineProvider injectFirst>
                                    <ThemeProvider theme={mainTheme}>
                                        <Paper
                                            component={motion.div}
                                            sx={{ background: mainTheme.palette.mode === 'light' ? 'white' : mainTheme.palette.primary.main }}
                                            initial={{ y: -20, opacity: 0 }}
                                            animate={{ y: 0, opacity: 1, transition: { delay: 0.2 } }}
                                            className="flex items-center w-full max-w-512 px-8 py-4 rounded-8"
                                            elevation={1}
                                        >
                                            <Icon color="action">search</Icon>

                                            <Input
                                                placeholder={t("search")}
                                                className="flex flex-1 mx-8"
                                                disableUnderline
                                                fullWidth
                                                defaultValue={searchText}
                                                inputProps={{
                                                    "aria-label": "Search",
                                                }}
                                                onChange={(ev) => setSearchText(ev.target.value)}
                                            />
                                        </Paper>
                                    </ThemeProvider>
                                </StyledEngineProvider>
                            </div>
                            <ErrorBoundary FallbackComponent={ErrorPage} onReset={() => window.location.reload()} >
                                <CommonButton styleClass="whitespace-no-wrap normal-case ml-16" btnName={t("addIncident")} parentCallback={() => incidentRef.current.handleClickOpen("Add", PagingDetails,)}></CommonButton>
                            </ErrorBoundary>
                        </div>
                    </div>
                }
                content={
                    <div className="w-full flex flex-col">
                        <div className="sticky" style={{ backgroundColor: colorCode.backgroundColor, color: colorCode.color }}>
                            <TablePagination
                                className="tablePaging"
                                component="div"
                                count={incidentListCount}
                                rowsPerPage={rowsPerPage}
                                page={pageIndex}
                                backIconButtonProps={{ "aria-label": "Previous Page", }}
                                nextIconButtonProps={{ "aria-label": "Next Page", }}
                                onPageChange={handleChangePage}
                                onRowsPerPageChange={handleChangeRowsPerPage}
                                rowsPerPageOptions={rowsPerPageOptions}
                            />
                        </div>

                        <div>
                            <IgrGrid
                                id="grid"
                                autoGenerate="false"
                                data={rowData}
                                primaryKey="_id"
                                detailTemplate={incidentDescriptionTemplate}
                                height={`${gridHeight}px`}
                                rowHeight={60}
                                groupRowTemplate={groupByRowTemplate}
                                filterMode="ExcelStyleFilter"
                                moving={true}
                                allowFiltering={false}
                                allowAdvancedFiltering={true}
                                allowPinning={true}
                                pinning={pinningConfig}
                            >
                                <IgrGridToolbar>
                                    <IgrGridToolbarActions>
                                        <IgrGridToolbarAdvancedFiltering />
                                        <IgrGridToolbarHiding />
                                        <IgrGridToolbarPinning />
                                    </IgrGridToolbarActions>
                                </IgrGridToolbar>
                                <IgrColumn
                                    field="incidentNumber"
                                    header={t('incidentNumber')}
                                    resizable={true}
                                    groupable={true}
                                    sortable={true}
                                />
                                <IgrColumn
                                    header={t('address')}
                                    field="address"
                                    resizable={true}
                                    groupable={true}
                                    sortable={true}
                                />
                                <IgrColumn
                                    header={t('persons')}
                                    field="persons"
                                    resizable={true}
                                    groupable={true}
                                    sortable={true}
                                />
                                <IgrColumn
                                    header={t('vehicles')}
                                    field="vehicles"
                                    resizable={true}
                                    groupable={true}
                                    sortable={true}
                                />
                                <IgrColumn
                                    header={t('organization')}
                                    field="organizations"
                                    resizable={true}
                                    groupable={true}
                                    sortable={true}
                                />
                                <IgrColumn
                                    header={t('reportedDate')}
                                    field="reportedDate"
                                    resizable={true}
                                    groupable={true}
                                    sortable={true}
                                />
                                <IgrColumn
                                    header={t('action')}
                                    field="action"
                                    resizable={true}
                                    pinned={true}
                                    bodyTemplate={ActionIcons}
                                />
                            </IgrGrid>
                        </div>

                        <ConfirmationDialog
                            id="ringtone-menu"
                            keepMounted
                            open={open}
                            text={t("incidentDeleteMsg")}
                            onClose={handleClose}
                            value={removeID}
                        >
                        </ConfirmationDialog>
                        <AddIncident ref={incidentRef} code={routeParams.code} />
                    </div>
                }
            />
        </>
    );
}

export default IncidentList;