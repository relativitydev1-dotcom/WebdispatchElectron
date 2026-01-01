import React, { useRef } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import InfoIcon from '@mui/icons-material/Info';
import ControlPointIcon from '@mui/icons-material/ControlPoint';
import { GetDispatchIndivByMasterNameID } from "../../store/personSlice";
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

IgrGridModule.register();

const pinningConfig = new ColumnPinning();
pinningConfig.columns = ColumnPinningPosition.End;

function DisplayMasterPersonSearchData(props) {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const gridRef = useRef(null);
    const user = useSelector(({ auth }) => auth.user);
    const GetDispatchIndivByMasterNameId = (x) => {
        dispatch(GetDispatchIndivByMasterNameID(x.ngMasterNameID))
    }

    const ActionIcons = (n) => {
        if (n && n.dataContext) {
            let x = n.dataContext.cell.row.data;
            if (props.isLocalSearch) {
                return (
                    <>
                        <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
                            {user?.showPersonAlert &&
                                <InfoIcon onClick={() => GetDispatchIndivByMasterNameId(x)} />
                            }
                        </div>
                    </>
                );
            }

            return (
                <>
                    <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
                        <ControlPointIcon onClick={() => GetDispatchIndivByMasterNameId(x)} />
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
            <span className="font-semibold">Master Persons Data</span>
            <div className="igrGridClass">
                <div>
                    <IgrGrid
                        id="grid"
                        autoGenerate="false"
                        data={props.MatserData}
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
                        <IgrColumn field="searchName1" header={t("name")} width="140px"
                            resizable={true}
                            groupable={true}
                            sortable={true} />

                        <IgrColumn field="sex" header={t("sex")} width="140px"
                            resizable={true}
                            groupable={true}
                            sortable={true} />

                        <IgrColumn field="race" header={t("race")} width="140px"
                            resizable={true}
                            groupable={true}
                            sortable={true} />

                        <IgrColumn field="dob" header={t("dob")} width="130px"
                            resizable={true}
                            groupable={true}
                            sortable={true} />

                        <IgrColumn field="ssn" header={t("ssn")} width="110px"
                            resizable={true}
                            groupable={true}
                            sortable={true} />

                        <IgrColumn field="dlNumber" header={t("dlNumber")} width="110px"
                            resizable={true}
                            groupable={true}
                            sortable={true} />

                        <IgrColumn field="phoneNumber" header={t("phoneNumber")} width="280px"
                            resizable={true}
                            groupable={true}
                            sortable={true} />

                        <IgrColumn field="address" header={t("address")} width="280px"
                            resizable={true}
                            groupable={true}
                            sortable={true} />

                    </IgrGrid>
                </div>
            </div>
        </div>
    );

};

export default DisplayMasterPersonSearchData;