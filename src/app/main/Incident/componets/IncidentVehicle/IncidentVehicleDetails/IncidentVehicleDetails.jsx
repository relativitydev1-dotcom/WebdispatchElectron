import React, { useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import "./IncidentVehicleDetails.css";
import AddIncidentVehicle from "../AddIncidentVehicle/AddIncidentVehicle";
import ConfirmationDialog from "../../../../components/ConfirmationDialog/ConfirmationDialog";
import { deleteIncidentVehicle } from "../../../../store/incidentVehicleSlice";
import { useTranslation } from "react-i18next";
import ErrorPage from "../../../../SharedComponents/ErrorPage/ErrorPage";
import { ErrorBoundary } from "react-error-boundary";
import { IncidentAuditHistory } from "src/app/main/store/incidentSlice";
import DisplayIncidentVehicle from "src/app/main/Incident/componets/IncidentVehicle/DisplayIncidentVehicle";

const IncidentVehicleDetails = (props) => {
  const { t } = useTranslation("languageConfig");
  const dispatch = useDispatch();

  const [open, setOpen] = React.useState(false);
  const [removeID, setRemoveID] = React.useState(0);
  const [msg, setmsg] = React.useState("");
  const [data, setData] = React.useState(null);
  const [isAddVehicleOpen, setIsAddVehicleOpen] = React.useState(false);
  const [editVehicleData, setEditVehicleData] = React.useState(null);
  const user = useSelector(({ auth }) => auth.user);

  const selectedIncidentCall = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.incident.selectedIncidentCall
  );

  const deleteRecord = (msg, item) => {
    setOpen(true);
    setRemoveID(item.vehicleKey);
    setmsg(msg);
    setData(item);
  };

  const handleClose = (newValue) => {
    setOpen(false);
    if (newValue) {
      const oldValue = {
        vehicleId: data.vehicleId,
        vehicleKey: data.vehicleKey,
        modelYear: data.modelYear,
        makeDesc: data.makeDesc,
        modelDesc: data.modelDesc,
        tagState: data.tagState,
        vehicleColor1: data.vehicleColor1,
        vehicleColor2: data.vehicleColor2,
        tagNumber: data.tagNumber,
        vin: data.vin,
        ownerInformation: data?.ownerInformation,
        driverInformation: data.driverInformation,
      };
      const incidentHistory = {
        incidentId: selectedIncidentCall._id,
        changeFrom: "Vehicle Delete",
        changedBy: user.data.fullName,
        email: user.data.email,
        userId: user.data.id,
        incidentFieldChanged: Object.keys(oldValue),
        incidentOldValue: Object.values(oldValue),
        incidentCurrentValue: [],
        code: props.code,
        action: "delete",
      };
      dispatch(
        deleteIncidentVehicle(removeID, selectedIncidentCall._id, props.code)
      );
      dispatch(IncidentAuditHistory(incidentHistory));
    }
    setData(null);
  };

  const handleEditVehicle = (element) => {
    setEditVehicleData(element);
    setIsAddVehicleOpen(true);
  };

  const handleAddVehicleClose = () => {
    setIsAddVehicleOpen(false);
    setEditVehicleData(null);
  };

  return (
    <div className="cardPadding">
      {selectedIncidentCall &&
        selectedIncidentCall.incidentVehicles &&
        selectedIncidentCall.incidentVehicles.map((element, index) => (
          <Grid
            item
            xs={12}
            sm={12}
            md={12}
            lg={12}
            xl={12}
            style={{
              fontSize: "1.15rem",
              padding: "0px 10px 15px",
              display: "flex",
              alignItems: "center",
            }}
          >
            <Grid item xs={11} style={{ padding: "0px" }}>
              <DisplayIncidentVehicle
                isPdfView={false}
                element={element}
                index={index}
              />
            </Grid>
            <Grid
              item
              xs={12}
              sm={1}
              md={1}
              lg={1}
              xl={1}
              style={{ display: "flex", padding: "0px" }}
            >
              <span className="callCaller">
                <IconButton
                  className="Muibutton"
                  fullWidth={false}
                  onClick={() => handleEditVehicle(element)}
                >
                  <Icon className="Icon">edit</Icon>
                </IconButton>
              </span>
              <span className="callCaller">
                <IconButton
                  className="Muibutton"
                  title="Delete Record"
                  fullWidth={false}
                  onClick={() => deleteRecord(props.deletemsg, element)}
                >
                  <Icon className="Icon">delete</Icon>
                </IconButton>
              </span>
            </Grid>
          </Grid>
        ))}

      <ErrorBoundary
        FallbackComponent={(props) => (
          <ErrorPage {...props} componentName="AddIncidentVehicle" />
        )}
        onReset={() => {}}
      >
        <AddIncidentVehicle 
          code={props.code} 
          open={isAddVehicleOpen}
          onClose={handleAddVehicleClose}
          initialData={editVehicleData}
        />
      </ErrorBoundary>
      <ErrorBoundary
        FallbackComponent={(props) => (
          <ErrorPage {...props} componentName="ConfirmationDialog" />
        )}
        onReset={() => {}}
      >
        <ConfirmationDialog
          id="ringtone-menu"
          keepMounted
          open={open}
          text={msg}
          onClose={handleClose}
          value={removeID}
        ></ConfirmationDialog>
      </ErrorBoundary>
    </div>
  );
};

export default IncidentVehicleDetails;
