import React, { useRef, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import ControlPointIcon from '@mui/icons-material/ControlPoint';
import { GetVehicleByID } from "../../store/vehicleSlice";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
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
    ColumnPinning,
    IgrPaginator
} from "@infragistics/igniteui-react-grids";
//import "@infragistics/igniteui-react-grids/grids/combined";
//import "@infragistics/igniteui-react-grids/grids/themes/light/bootstrap.css";

IgrGridModule.register();

const pinningConfig = new ColumnPinning();
pinningConfig.columns = ColumnPinningPosition.End;


function DisplayVehicleSearchTableData(props) {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();

    const gridRef = useRef(null);
    const navbarTheme = useSelector(selectNavbarTheme);

    const GetVehicleById = (x) => {
        dispatch(GetVehicleByID(x.vehicleID))
    }


    const ActionIcons = (n) => {
        if (n && n.dataContext) {
            let x = n.dataContext.cell.row.data;
            return (
                <>
                    <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
                        <ControlPointIcon onClick={() => GetVehicleById(x)} />
                    </div>
                </>
            );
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
        <div className="w-full flex flex-col">
            <div className="igrGridClass">
                <div>
                    <IgrGrid
                        id="grid"
                        autoGenerate="false"
                        data={props.vehicleData}
                        primaryKey="_id"
                        ref={gridRef}
                        height="700px"
                        rowHeight={60}
                        groupRowTemplate={groupByRowTemplate}
                        filterMode="ExcelStyleFilter"
                        allowFiltering={false}
                        moving={true}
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
                        <IgrPaginator
                            perPage="100">
                        </IgrPaginator>
                        <IgrColumn
                            field="action"
                            header={t("Action")}
                            width="100px"
                            resizable={true}
                            //pinned={true}
                            bodyTemplate={ActionIcons}
                        />
                        <IgrColumn field="tagState" header={t("tagState")} width="150px     "
                            resizable={true}
                            groupable={true}
                            sortable={true} />

                        <IgrColumn field="tagNumber" header={t("tagNumber")} width="180px"
                            resizable={true}
                            groupable={true}
                            sortable={true} />

                        <IgrColumn field="make" header={t("make")} width="220px"
                            resizable={true}
                            groupable={true}
                            sortable={true} />

                        <IgrColumn field="model" header={t("model")} width="220px"
                            resizable={true}
                            groupable={true}
                            sortable={true} />

                        <IgrColumn field="modelYear" header={t("Year")} width="150px"
                            resizable={true}
                            groupable={true}
                            sortable={true} />

                        <IgrColumn field="color1" header={t("color1")} width="170px"
                            resizable={true}
                            groupable={true}
                            sortable={true} />

                        <IgrColumn field="color2" header={t("color2")} width="170px"
                            resizable={true}
                            groupable={true}
                            sortable={true} />

                        <IgrColumn field="vin" header={t("vin")} width="300px"
                            resizable={true}
                            groupable={true}
                            sortable={true} />

                    </IgrGrid>
                </div>
            </div>
        </div>
    );
};

export default DisplayVehicleSearchTableData;