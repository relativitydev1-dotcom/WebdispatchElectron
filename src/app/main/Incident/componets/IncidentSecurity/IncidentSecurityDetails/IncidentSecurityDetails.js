import React, { useEffect, useRef } from "react";
import "./IncidentSecurityDetails.css";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import { useDispatch, useSelector } from "react-redux";
import { removeIncidentNotes } from "../../../../store/incidentSecuritySlice";
import ConfirmationDialog from "../../../../components/ConfirmationDialog/ConfirmationDialog";
import { useTranslation } from "react-i18next";
import ErrorPage from '../../../../SharedComponents/ErrorPage/ErrorPage';
import { ErrorBoundary } from 'react-error-boundary';
import { IncidentAuditHistory } from "src/app/main/store/incidentSlice";
import DisplayIncidentSecurity from "../DisplayIncidentSecurity";

export default function IncidentSecurityDetails(props) {
  const dispatch = useDispatch();
  const { t } = useTranslation("languageConfig");
  const selectedIncidentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall);
  const [open, setOpen] = React.useState(false);
  const [removeId, setRemoveId] = React.useState(0);
  const [data, setData] = React.useState(null);
  const user = useSelector(({ auth }) => auth.user);

  const deleteUser = (item) => {
    setOpen(true);
    setRemoveId(item.value);
    setData(item);
  };

  const handleClose = (newValue) => {
    setOpen(false);
    if (newValue) {
      let oldvalue = {
        value: data.value,
        label: data.label,
        email: data.email,
        defaultAgency: data.defaultAgency,
        type: data.type,
      }
      let incidentHistory = {
        incidentId: selectedIncidentCall._id,
        changeFrom: "Security Delete",
        changedBy: user.data.fullName,
        email: user.data.email,
        userId: user.data.id,
        incidentFieldChanged: Object.keys(oldvalue),
        incidentOldValue: Object.values(oldvalue),
        incidentCurrentValue: [],
        code: props.code,
        action: "delete"
      };
      dispatch(removeIncidentNotes(removeId, selectedIncidentCall._id, props.code));
      dispatch(IncidentAuditHistory(incidentHistory));
    }
    setData(null);
  };

  useEffect(() => {

  }, [selectedIncidentCall]);

  return (
    <div className='cardPadding'>
      {selectedIncidentCall && selectedIncidentCall.incidentSecurity && selectedIncidentCall.incidentSecurity.map((element, index) =>
        <Grid container item xs={12} style={{ fontSize: '1.15rem', padding: '0px 10px 15px', display: 'flex', alignItems: 'center' }}>
          <Grid item xs={11} style={{ padding: '0px' }}>
            <DisplayIncidentSecurity isPdfView={false} element={element} index={index} />
          </Grid>
          <Grid item xs={1}>
            <div>
              {element?.type != "owner" &&
                <span>
                  <IconButton title="Delete Record" className="Muibutton" fullWidth={false}>
                    <Icon className="Icon" onClick={() => deleteUser(element)}>
                      delete
                    </Icon>
                  </IconButton>
                </span>
              }
            </div>
          </Grid>
        </Grid>
      )}
      <ErrorBoundary
        FallbackComponent={(props) => <ErrorPage {...props} componentName="ConfirmationDialog" />} onReset={() => { }}>
        <ConfirmationDialog
          id="ringtone-menu"
          keepMounted
          open={open}
          text={t("incidentSecurityDeleteMsg")}
          onClose={handleClose}
          value={removeId}
        ></ConfirmationDialog>
      </ErrorBoundary>
    </div >
  );
}
