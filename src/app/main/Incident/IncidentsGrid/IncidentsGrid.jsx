import { IgrButton } from "@infragistics/igniteui-react";
import {
  ColumnPinning,
  ColumnPinningPosition,
  IgrColumn,
  IgrGrid,
  IgrGridModule,
  IgrGridToolbar,
  IgrGridToolbarActions,
  IgrGridToolbarAdvancedFiltering,
  IgrGridToolbarHiding,
  IgrGridToolbarPinning,
} from "@infragistics/igniteui-react-grids";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import CircularProgressLoader from "../../../main/SharedComponents/CircularProgressLoader/CircularProgressLoader";
import {
  getAgencyByCode,
  getAgencyDetailsWithCode,
  getIncidentData,
} from "../../store/incidentSlice";
import { useWindowResizeHeight } from "../../utils/utils";
import AddIncident from "../componets/AddIncident/AddIncident";
import ActionIcons from "./ActionIcons";

IgrGridModule.register();

const pinningConfig = new ColumnPinning();
pinningConfig.columns = ColumnPinningPosition.End;

const IncidentsGrid = () => {
  const page = 0;
  const rowsPerPage = 100;
  const gridHeight = useWindowResizeHeight(window.innerHeight, 100);
  const { t, i18n } = useTranslation("languageConfig");
  const incidentRef = useRef(null);
  const user = useSelector(({ auth }) => auth.user);
  const incidents = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.incidentData
  );
  const isloadingvalue = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.isloading
  );
  const agencyState = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.agencyState
  );

  const dispatch = useDispatch();
  const [loading, setLoading] = useState();

  // Preprocess incidents to add incidentViolationsString
  const processedIncidents = useMemo(() => {
    return incidents.map((incident) => ({
      ...incident,
      incidentViolationsString: (incident.incidentViolations || [])
        .map((v) => v.nibrsTitle)
        .filter(Boolean)
        .join(", "), // Comma-separated nibrsTitle values
    }));
  }, [incidents]);

  // Format date and time to locale
  const formatDateToLocale = (dateValue, locale) => {
    if (!dateValue) return "";
    try {
      const date = new Date(dateValue);
      if (isNaN(date.getTime())) return dateValue; // Return original if invalid
      return new Intl.DateTimeFormat(locale, {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(date);
    } catch (error) {
      console.warn("Invalid date format:", dateValue, error);
      return dateValue; // Fallback to raw value
    }
  };

  useEffect(() => {
    if (user?.data?.defaultAgency) {
      dispatch(getIncidentData(user?.data?.defaultAgency, user?.data?.id));
      dispatch(getAgencyDetailsWithCode(user?.data?.defaultAgency));
      getAgency();
    }
  }, [user]);

  useEffect(() => {
    setLoading(isloadingvalue);
  }, [isloadingvalue]);

  const getAgency = async () => {
    await dispatch(getAgencyByCode(user?.data?.defaultAgency));
  };

  const handleAddClick = () => {
    if (incidentRef.current) {
      incidentRef.current.handleClickOpen("Add", null, undefined, agencyState);
    } else {
      console.error("AddIncident ref is not initialized");
    }
  };

  if (loading) return <CircularProgressLoader loading={loading} />;
  if (!loading && processedIncidents.length === 0)
    return <div>No Incidents</div>;

  return (
    <>
      {loading && <CircularProgressLoader loading={loading} />}
      <IgrGrid
        id="grid"
        autoGenerate="false"
        data={processedIncidents}
        primaryKey="_id"
        height={`${gridHeight}px`}
        rowHeight={60}
        filterMode="ExcelStyleFilter"
        allowFiltering={false}
        moving={true}
        allowAdvancedFiltering={true}
        allowPinning={true}
        pinning={pinningConfig}
        virtualization="true"
        virtualizationState={{
          startIndex: page * rowsPerPage,
          chunkSize: rowsPerPage,
        }}
      >
        <IgrGridToolbar>
          <IgrGridToolbarActions>
            <IgrGridToolbarAdvancedFiltering key="advanced-filtering" />
            <IgrGridToolbarHiding key="hiding" />
            <IgrGridToolbarPinning key="pinning" />
            <IgrButton
              key="add-button"
              variant="outlined"
              clicked={handleAddClick}
            >
              <span className="material-icons" style={{ marginRight: "5px" }}>
                add
              </span>
              <span>{t("addIncident")}</span>
            </IgrButton>
          </IgrGridToolbarActions>
        </IgrGridToolbar>
        <IgrColumn
          field="incidentNumber"
          header={t("incidentNumber")}
          width="200px"
          resizable={true}
          groupable={true}
          sortable={true}
          filterable={true}
        />
        <IgrColumn
          field="reportDate"
          header={t("reportDate")}
          width="280px"
          resizable={true}
          groupable={true}
          sortable={true}
          bodyTemplate={(props) => {
            const dateValue = props.dataContext.cell.value;
            return <span>{formatDateToLocale(dateValue, i18n.language)}</span>;
          }}
        />
        <IgrColumn
          field="incidentViolationsString" // Use flat string field for filtering
          header={t("violations")}
          bodyTemplate={(props) => {
            const items =
              props.dataContext.cell.row.data.incidentViolations || [];
            return (
              <div className="flex flex-col gap-y-0">
                {items.map((item) => (
                  <div key={item._id}>{item.nibrsTitle}</div>
                ))}
              </div>
            );
          }}
          resizable={true}
          groupable={true}
          sortable={true}
        />
        <IgrColumn
          field="action"
          header={t("action")}
          width="200px"
          resizable={true}
          pinned={true}
          bodyTemplate={ActionIcons}
          filterable={false}
        />
      </IgrGrid>

      <AddIncident ref={incidentRef} code={user?.data?.defaultAgency} />
    </>
  );
};

export default IncidentsGrid;
