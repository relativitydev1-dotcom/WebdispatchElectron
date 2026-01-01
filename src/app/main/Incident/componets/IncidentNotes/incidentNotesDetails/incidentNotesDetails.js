import React, { useEffect, useRef } from "react";
import "./incidentNotesDetails.css";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import { useDispatch, useSelector } from "react-redux";
import { removeIncidentNotes } from "../../../../store/incidentNotesSlice";
import ConfirmationDialog from "../../../../components/ConfirmationDialog/ConfirmationDialog";
import { useTranslation } from "react-i18next";
import ErrorPage from '../../../../SharedComponents/ErrorPage/ErrorPage';
import { ErrorBoundary } from 'react-error-boundary';
import AddIncidentNotes from "../AddIncidentNotes/AddIncidentNotes";
import moment from "moment";
import { checkValueEmptyOrNull } from "src/app/main/utils/utils";
import { IncidentAuditHistory } from "src/app/main/store/incidentSlice";
import DisplayIncidentNotes from "../DisplayIncidentNotes";

const fw_8 = {
  fontWeight: "600",
  fontSize: "13px",
};

export default function incidentNotesDetails(props) {

  const dispatch = useDispatch();
  const noteEditRef = useRef();
  const { t } = useTranslation("languageConfig");
  const selectedIncidentCall = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.incident.selectedIncidentCall
  );
  const [open, setOpen] = React.useState(false);
  const [removeNoteID, setremoveNoteID] = React.useState(0);
  const [data, setData] = React.useState(null);
  const user = useSelector(({ auth }) => auth.user);

  const deleteNote = (item) => {
    setOpen(true);
    setremoveNoteID(item.noteId);
    setData(item);
  };

  const handleClose = (newValue) => {
    setOpen(false);
    if (newValue) {
      let oldvalue = {
        noteId: data.noteId,
        incidentNote: data.incidentNote,
        author: data.author,
        noteDateTime: data.noteDateTime,
        category: data.category,
      }
      let incidentHistory = {
        incidentId: selectedIncidentCall._id,
        changeFrom: "Narrative Delete",
        changedBy: user.data.fullName,
        email: user.data.email,
        userId: user.data.id,
        incidentFieldChanged: Object.keys(oldvalue),
        incidentOldValue: Object.values(oldvalue),
        incidentCurrentValue: [],
        code: props.code,
        action: "delete"
      };
      dispatch(removeIncidentNotes(removeNoteID, selectedIncidentCall._id, props.code));
      dispatch(IncidentAuditHistory(incidentHistory));
    }
    setData(null);
  };

  useEffect(() => {
  }, [selectedIncidentCall]);

  return (
    <div className='cardPadding'>
      {selectedIncidentCall && selectedIncidentCall.incidentNotes && selectedIncidentCall.incidentNotes.map((element, index) =>
        element.incidentNote.indexOf("</") !== -1 ? (
          <Grid container item xs={12} style={{ fontSize: '1.15rem', padding: '0px 10px 15px', display: 'flex', alignItems: 'center' }}>
            <Grid item xs={11} style={{ padding: '0px' }}>
              <DisplayIncidentNotes isPdfView={false} element={element} index={index} />
            </Grid>
            <Grid item xs={1}>
              <div>
                <span className="callCaller">
                  <IconButton className="Muibutton"
                    fullWidth={false}
                    onClick={() => noteEditRef.current.handleClickOpen("Edit", element, "Update")}>
                    <Icon className="Icon">edit</Icon>
                  </IconButton>
                </span>
                <span>
                  <IconButton title="Delete Record" className="Muibutton" fullWidth={false}>
                    <Icon className="Icon" onClick={() => deleteNote(element)}>
                      delete
                    </Icon>
                  </IconButton>
                </span>
              </div>
            </Grid>
            <hr style={{ 'border': '1px solid #00000063;' }} /><br />
          </Grid>
        ) : (
          <span style={fw_8}>{element.incidentNote} </span>
        )
      )}
      <ErrorBoundary
        FallbackComponent={(props) => <ErrorPage {...props} componentName="AddIncidentNotes" />} onReset={() => { }}>
        <AddIncidentNotes ref={noteEditRef} code={props.code} />
      </ErrorBoundary>
      <ErrorBoundary
        FallbackComponent={(props) => <ErrorPage {...props} componentName="ConfirmationDialog" />} onReset={() => { }}>
        <ConfirmationDialog
          id="ringtone-menu"
          keepMounted
          open={open}
          text={t("incidentNoteDeleteMsg")}
          onClose={handleClose}
          value={removeNoteID}
        ></ConfirmationDialog>
      </ErrorBoundary>
    </div>
  );
}
