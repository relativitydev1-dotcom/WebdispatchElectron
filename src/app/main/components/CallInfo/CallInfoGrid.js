import React, { useRef, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import {
    IgrGridModule,
    IgrGridToolbar,
    IgrGridToolbarActions,
    IgrGridToolbarAdvancedFiltering,
    IgrGridToolbarHiding,
    IgrGridToolbarPinning,
    IgrPaginator
} from "@infragistics/igniteui-react-grids";
import {
    IgrGrid,
    IgrColumn,
    ColumnPinningPosition,
    ColumnPinning
} from "@infragistics/igniteui-react-grids";

// Register the module for the IGRGrid.
IgrGridModule.register();

const CallInfoGrid = (props) => {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const gridRef = useRef(null);
    const navbarTheme = useSelector(selectNavbarTheme);
    const [selectedRowId, setSelectedRowId] = useState(null);

    //For Auto resize browser
    const [windowHeight, setWindowHeight] = useState(window.innerHeight)


    const setWindowDimensions = () => {
        setWindowHeight(window.innerHeight)
    };

    const [gridHeight, setGridHeight] = useState(window.innerHeight - 190);

    useEffect(() => {
        const handleResize = () => {
            setGridHeight(window.innerHeight - 190);
        };

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);


    const selectRow = (x) => {
        props.selectCall(x)
        setSelectedRowId(x.callID); // 🔹 Store the selected row IDs
    }

    const groupByRowTemplate = (ctx) => {
        const groupRow = ctx.dataContext.implicit;
        return (
            <div style={{ padding: '10px', fontSize: '15px' }}>
                <span>{groupRow.value}</span> - {groupRow.records.length} Items
            </div>
        );
    };

    useEffect(() => {
        if (gridRef.current) {
            gridRef.current.data = props.data;
            if (props.selectedCall) {
                gridRef.current.selectRows([props.selectedCall.callID], true);
            }
        }
    }, [props.data, props.selectedCall]);

    // After I change ColumnPinning but This also not working
    const pinningConfig = new ColumnPinning();
    pinningConfig.columns = ColumnPinningPosition.End;

    const handleRowSelection = (a, b) => {
        debugger;
        const newSelection = b.detail.newSelection
        const oldSelection = b.detail.oldSelection
        gridRef.current.selectRows([newSelection[0].callID], true);
        props.selectCall(newSelection[0])
    };


    return (
        <IgrGrid
            ref={gridRef}
            autoGenerate={false} // Set to false to use defined columns
            height={`${gridHeight.toString()}px`}
            rowHeight={40}
            groupRowTemplate={groupByRowTemplate}
            filterMode="ExcelStyleFilter"
            allowFiltering={false}
            moving={true}
            allowAdvancedFiltering={true}
            allowPinning={true}
            pinning={pinningConfig}
            rowSelection="single"
            rowSelectionMode="single" // Ensure single row selection
            hideRowSelectors={true}
            rowSelectionChanging={handleRowSelection}
            primaryKey="callID"
        >
            <IgrGridToolbar>
                <IgrGridToolbarActions>
                    <IgrGridToolbarAdvancedFiltering />
                    <IgrGridToolbarHiding />
                    <IgrGridToolbarPinning />

                </IgrGridToolbarActions>
            </IgrGridToolbar>
            {/* <IgrPaginator
                    perPage="100">
                </IgrPaginator> */}

            <IgrColumn
                field="callID"
                header={t("number")}
                width="110px"
                resizable={true}
                groupable={true}
                sortable={true}
            />

            <IgrColumn
                field="callType"
                header={t("type")}
                width="280px"
                resizable={true}
                groupable={true}
                sortable={true}
            />

            <IgrColumn field="callLocation"
                header={t("location")}
                width="320px"
                resizable={true}
                groupable={true}
                sortable={true} />

            <IgrColumn field="callCategory"
                header={t("category")}
                width="120px"
                resizable={true}
                groupable={true}
                sortable={true} />

            <IgrColumn field="callstatus"
                header={t("status")}
                width="100px"
                resizable={true}
                groupable={true}
                sortable={true} />

            <IgrColumn field="priority"
                header={t("priority")}
                width="110px"
                resizable={true}
                groupable={true}
                sortable={true} />

            <IgrColumn field="receiveDateTime"
                header={t("time")}
                width="90px"
                resizable={true}
                groupable={true}
                formatter={(value) => new Date(value).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: false // Change to true for AM/PM format
                })}
                sortable={true} />

            <IgrColumn field="policeUnits"
                header={t("police")}
                width="100px"
                resizable={true}
                groupable={true}
                sortable={true} />

            <IgrColumn field="fireUnits"
                header={t("fire")}
                width="80px"
                resizable={true}
                groupable={true}
                sortable={true} />

            <IgrColumn field="emsUnits"
                header={t("ems")}
                width="85px"
                resizable={true}
                groupable={true}
                sortable={true} />
        </IgrGrid>
    );
};

export default CallInfoGrid;
