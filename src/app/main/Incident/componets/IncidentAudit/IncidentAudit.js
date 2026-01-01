import {
    Box, IconButton, TableCell, Icon,
    TableRow, Typography, Button, Dialog, DialogActions,
    DialogContent, DialogTitle, TablePagination,
} from '@mui/material';
import { useDispatch, useSelector } from "react-redux";
import React, { forwardRef, useRef, useImperativeHandle, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { getIncidentAuditData } from "src/app/main/store/incidentSlice";
import CircularProgressLoader from "src/app/main/SharedComponents/CircularProgressLoader/CircularProgressLoader";
import { newUserAudit } from 'src/app/main/store/userAuditSlice';
import "./IncidentAudit.css";
import {
    IgrGridModule,
    IgrGridToolbar,
    IgrGridToolbarActions,
    IgrGridToolbarAdvancedFiltering,
    IgrGridToolbarHiding,
    IgrGridToolbarPinning,
    IgrGrid,
    IgrColumn,
} from "@infragistics/igniteui-react-grids";
// import "@infragistics/igniteui-react-grids/grids/combined";
// import "@infragistics/igniteui-react-grids/grids/themes/light/bootstrap.css";

IgrGridModule.register();

const rows = [
    {
        id: "ChangeFrom",
        align: "left",
        disablePadding: false,
        label: "Change From",
        sort: true,
    },
    {
        id: "ChangedBy",
        align: "left",
        disablePadding: false,
        label: "Changed By",
        sort: true,
    },
    {
        id: "Date",
        align: "left",
        disablePadding: false,
        label: "Date",
        sort: true,
    },

];

const IncidentAudit = forwardRef((props, ref) => {
    const dispatch = useDispatch();
    const [open, setOpen] = React.useState(false);
    const { t } = useTranslation('languageConfig');
    const user = useSelector(({ auth }) => auth.user);
    const gridRef = useRef();

    const incidentAuditData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.incidentAuditData);
    const incidentAuditCount = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.incidentAuditCount);

    const [selectedIncidentCall, setSelectedIncidentCall] = React.useState(null);
    const [pageIndex, setPage] = React.useState(0);
    const [rowsPerPage, setRowsPerPage] = React.useState(10);
    const [order, setOrder] = React.useState({
        direction: "asc",
        id: "changeFrom",
    });

    useEffect(() => {
        dispatch(
            newUserAudit({
                activity: "Access Incident Audit",
                user: user,
                appName: "Admin",
            })
        );
    }, []);

    function handleChangePage(event, value) {
        setPage(value);
    }

    function handleChangeRowsPerPage(event) {
        setRowsPerPage(event.target.value);
    }

    const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.incidentAuditLoading);
    const [loading, setLoading] = useState();

    useEffect(() => {
        setLoading(isloadingvalue)
    }, [isloadingvalue]);

    const handleClickOpen1 = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
        setSelectedIncidentCall(null);
    };

    useImperativeHandle(ref, () => ({
        handleClickOpen(selectedIncidentCall) {
            setSelectedIncidentCall(selectedIncidentCall);
            handleClickOpen1();
        },
    }));

    useEffect(() => {
        if (selectedIncidentCall != undefined && selectedIncidentCall != null && selectedIncidentCall._id != undefined) {
            dispatch(getIncidentAuditData(props.code, selectedIncidentCall._id, order.id, order.direction, pageIndex, rowsPerPage));
        }
    }, [selectedIncidentCall, pageIndex, rowsPerPage]);

    function createData(id, changeFrom, changedBy, changeDate, incidentFieldChanged, incidentOldValue, incidentCurrentValue) {
        return {
            id,
            changeFrom,
            changedBy,
            changeDate,
            incidentFieldChanged,
            incidentOldValue,
            incidentCurrentValue,
        };
    }

    const rowData = (incidentAuditData !== null && incidentAuditData !== undefined) && incidentAuditData.map(item => {
        const row = {};
        rows.forEach(rowConfig => {
            row[rowConfig.id] = item[rowConfig.id];
            row["_id"] = item._id;
            row["ChangeFrom"] = item.changeFrom ?? "";
            row["ChangedBy"] = item.changedBy ?? "";
            row["Date"] = new Date(item.changeDate).toLocaleDateString("en-US") ?? "";
        });
        return row;
    });

    const auditTemplate = (props) => {
        if (props) {
            const id = props.dataContext.implicit._id;

            const row = incidentAuditData.find(x => x._id === id);

            if (row.changeFrom === "Violation Save") {
                return <Row key={row.id} row={createData(row._id, row.changeFrom, row.changedBy, row.changeDate, row.incidentFieldChanged, row.incidentOldValue, row.incidentCurrentValue)} />
            }

            return <Row key={row.id} row={createData(row.id, row.changeFrom, row.changedBy, row.changeDate, row.incidentFieldChanged, row.incidentOldValue, row.incidentCurrentValue)} />
        }

    };

    const groupByRowTemplate = (ctx) => {
        const groupRow = ctx.dataContext.implicit;
        return (
            <div style={{ padding: '10px', fontSize: '15px' }}>
                <span>{groupRow.value}</span> - {groupRow.records.length} Items
            </div>
        );
    };

    return (
        <div>
            <Dialog
                fullWidth={true}
                maxWidth="lg"
                open={open}
                onClose={handleClose}

                aria-labelledby="responsive-dialog-title"
            >
                <DialogTitle id="responsive-dialog-title" style={{ display: "flex", justifyContent: "space-between" }}>
                    {t("Incident Audit")}
                    <div className="floatingRigtht" style={{ display: 'flex' }}>
                        <div >
                            <IconButton onClick={handleClose} aria-label="show more">
                                <Icon>close</Icon>
                            </IconButton>
                        </div>
                    </div>
                </DialogTitle>

                <DialogContent dividers>
                    {loading && < CircularProgressLoader loading={loading} />}
                    <TablePagination
                        className="tablePaging"
                        component="div"
                        count={incidentAuditCount}
                        rowsPerPage={rowsPerPage}
                        page={pageIndex}
                        backIconButtonProps={{ "aria-label": "Previous Page", }}
                        nextIconButtonProps={{ "aria-label": "Next Page", }}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />

                    <div>
                        <IgrGrid
                            id="grid"
                            autoGenerate="false"
                            data={rowData}
                            primaryKey="_id"
                            detailTemplate={auditTemplate}
                            ref={gridRef}
                            height="650px"
                            rowHeight={60}
                            groupRowTemplate={groupByRowTemplate}
                            filterMode="ExcelStyleFilter"
                            moving={true}
                            allowFiltering={false}
                            allowAdvancedFiltering={true}
                            allowPinning={true}
                        >
                            <IgrGridToolbar>
                                <IgrGridToolbarActions>
                                    <IgrGridToolbarAdvancedFiltering />
                                    <IgrGridToolbarHiding />
                                    <IgrGridToolbarPinning />
                                </IgrGridToolbarActions>
                            </IgrGridToolbar>
                            <IgrColumn
                                field="ChangeFrom"
                                header={t('changeFrom')}
                                resizable={true}
                                groupable={true}
                                sortable={true}
                            />
                            <IgrColumn
                                header={t('changedBy')}
                                field="ChangedBy"
                                resizable={true}
                                groupable={true}
                                sortable={true}
                            />
                            <IgrColumn
                                header={t('date')}
                                field="Date"
                                resizable={true}
                                groupable={true}
                                sortable={true}
                            />
                        </IgrGrid>
                    </div>
                </DialogContent>
                <DialogActions>
                    <Button
                        autoFocus
                        onClick={handleClose}
                        color="primary"
                        variant="contained"
                    >
                        {t("cancel")}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
});

export default IncidentAudit;

function Row(props) {
    const { row } = props;

    return (
        <>
            <TableRow>
                <TableCell style={{ paddingBottom: 0, paddingTop: 0 }}>
                    <Box margin={1}>
                        <Typography variant="h6" gutterBottom component="div">
                            Details
                        </Typography>
                        {row.incidentFieldChanged.map((field, index) => (
                            <div key={index}>
                                <strong>{field}:</strong>
                                <span style={{ color: 'red', marginLeft: '5px' }}>
                                    {(row.incidentOldValue.length > 0 && typeof row.incidentOldValue[index] === "string") ? row.incidentOldValue[index] : ""}
                                </span>
                                <span style={{ color: 'green', marginLeft: '5px' }}>
                                    {(row.incidentCurrentValue.length > 0 && typeof row.incidentCurrentValue[index] === "string") ? row.incidentCurrentValue[index] : ""}
                                </span>
                            </div>
                        ))}
                    </Box>
                </TableCell>
            </TableRow>
        </>
    );
}