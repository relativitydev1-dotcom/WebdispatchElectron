import React, { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import "leaflet/dist/leaflet.css";
import AddIncidentPerson from "../AddIncidentPerson/AddIncidentPerson";
import { removeIncidentPerson } from "../../../../store/PersonIncidentSlice";
import ConfirmationDialog from "../../../../components/ConfirmationDialog/ConfirmationDialog";
import { checkValueEmptyOrNull, calculateAge, isEmptyOrNull } from "../../../../utils/utils";
import IconButton from "@mui/material/IconButton";
import Icon from "@mui/material/Icon";
import Grid from "@mui/material/Grid";
import './IncidentPersonDetails.css';
import ErrorPage from '../../../../SharedComponents/ErrorPage/ErrorPage';
import { ErrorBoundary } from 'react-error-boundary';
import { IncidentAuditHistory } from "src/app/main/store/incidentSlice";
import DateOfBirthDisplay from "./DateOfBirthDisplay/DateOfBirthDisplay";
import DisplayIncidentPerson from "../DisplayIncidentPerson";

function IncidentPersonDetails(props) {
  const selectedIncidentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall);
  const dropdownTypes = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.dropdownTypes);
  const personRef = useRef();
  const dispatch = useDispatch();
  const [open, setOpen] = React.useState(false);
  const [removeID, setRemoveID] = React.useState(0);
  const [msg, setmsg] = React.useState("");
  const [data, setData] = React.useState(null);
  const user = useSelector(({ auth }) => auth.user);

  const deleteRecord = (msg, item) => {
    setOpen(true);
    setRemoveID(item.PersonKey);
    setmsg(msg);
    setData(item);
  };

  const handleClose = (newValue) => {
    setOpen(false);
    if (newValue) {
      var OldPersonAddress =
        data.Add_Number + ', ' + data.AddNum_Suf + ', ' + data.St_PreDir + ', ' + data.St_Name + ', ' +
        data.St_PosTyp + ', ' + data.St_PosDir + ', ' + data.Building + ', ' + data.PlaceType + ', ' +
        data.Unit + ', ' + data.Floor + ', ' + data.Post_Comm + ', ' + data.State + ', ' +
        data.Post_Code + ', ' + data.PostCodeEx;

      const oldValue = {
        personId: data.personId,
        PersonKey: data.PersonKey,
        LastName: data.LastName,
        FirstName: data.FirstName,
        MiddleName: data.MiddleName,
        Suffix: data.Suffix,
        DOB: data.DOB,
        Age: data.Age,
        Race: data.Race,
        Sex: data.Sex,
        Ethnicity: data.Ethnicity,
        Height: data.Height,
        Weight: data.Weight,
        Hair: data.Hair,
        Eyes: data.Eyes,
        PhoneNumbers: data.PhoneNumbers,
        Emails: data.Emails,
        Id: data.Id,
        involTagsData: data.involTagsData,
        Address: OldPersonAddress,
        addressValidate: data.addressValidate,
        addressUnableValidate: data.addressUnableValidate,
      }
      const incidentHistory = {
        incidentId: selectedIncidentCall._id,
        changeFrom: "Person Delete",
        changedBy: user.data.fullName,
        email: user.data.email,
        userId: user.data.id,
        incidentFieldChanged: Object.keys(oldValue),
        incidentOldValue: Object.values(oldValue),
        incidentCurrentValue: [],
        code: props.code,
        action: "delete"
      };
      dispatch(removeIncidentPerson(removeID, selectedIncidentCall._id, props.code));
      dispatch(IncidentAuditHistory(incidentHistory));
    }
    setData(null);
  };

  return (
    <div className='cardPadding'>
      {selectedIncidentCall && selectedIncidentCall.incidentPersons && selectedIncidentCall.incidentPersons.slice() // Create a shallow copy of the array to avoid mutating the original array
        .sort((a, b) => {
          const getNumericPart = (tag) => parseInt(tag.replace(/^\d+-/, ''), 10);
          const tagA = a.involTagsData && a.involTagsData.find(tag => /^\d+-/.test(tag))?.split('-')[0] || '';
          const tagB = b.involTagsData && b.involTagsData.find(tag => /^\d+-/.test(tag))?.split('-')[0] || '';
          const numA = getNumericPart(tagA);
          const numB = getNumericPart(tagB);
          return numA - numB;
        }).map((element, index) => (
          <Grid container item xs={12} style={{ fontSize: '1.15rem', padding: '0px 10px 15px', display: 'flex', alignItems: 'center' }}>
            {/* Content Section */}
            <Grid item xs={11} style={{ padding: '0px' }}>
              <DisplayIncidentPerson SocialMediaData={dropdownTypes.SocialMediaData ?? []} isPdfView={false} element={element} index={index} />
            </Grid>

            {/* Action Buttons Section */}
            <Grid item xs={1} style={{ padding: '0px', display: 'flex', justifyContent: 'center', gap: '5px' }}>
              <IconButton className="Muibutton"
                onClick={() => personRef.current.handleClickOpen("Edit", element)}>
                <Icon className="Icon">edit</Icon>
              </IconButton>

              <IconButton title="Delete Record" className="Muibutton"
                onClick={() => deleteRecord(props.deletemsg, element)}>
                <Icon className="Icon">delete</Icon>
              </IconButton>
            </Grid>
          </Grid>
        ))
      }

      <ErrorBoundary
        FallbackComponent={(props) => <ErrorPage {...props} componentName="AddIncidentPerson" />} onReset={() => { }}>
        <AddIncidentPerson ref={personRef} code={props.code} />
      </ErrorBoundary>
      <ErrorBoundary
        FallbackComponent={(props) => <ErrorPage {...props} componentName="ConfirmationDialog" />} onReset={() => { }}>
        <ConfirmationDialog
          id="ringtone-menu"
          keepMounted
          open={open}
          text={msg}
          onClose={handleClose}
          value={removeID}
        >
        </ConfirmationDialog>
      </ErrorBoundary>
    </div>
  );
}

export default IncidentPersonDetails;
