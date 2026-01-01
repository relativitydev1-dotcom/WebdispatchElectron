import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import "leaflet/dist/leaflet.css";
import AddCitationPerson from "../AddCitationPerson/AddCitationPerson";
import { removeCitationPerson } from "../../../../store/personCitationSlice";
import ConfirmationDialog from "src/app/main/components/ConfirmationDialog/ConfirmationDialog";
import IconButton from "@mui/material/IconButton";
import Icon from "@mui/material/Icon";
import Grid from "@mui/material/Grid";
import './CitationPersonDetails.css';
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import { ErrorBoundary } from 'react-error-boundary';
import { calculateAge, checkValueEmptyOrNull, isEmptyOrNull } from "src/app/main/utils/utils";
import moment from "moment";

function CitationPersonDetails(props) {
    const selectedCitationCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.selectedCitationCall);

    const personRef = useRef();
    const dispatch = useDispatch();
    const { t } = useTranslation("languageConfig");
    const [open, setOpen] = React.useState(false);
    const [removeID, setRemoveID] = React.useState(0);
    const [msg, setmsg] = React.useState("");

    const modifyValues = (arr) => {
        return arr
            .map(value => (typeof value === "string" ? value.trim() : value)) // Convert non-strings safely
            .filter(value => value) // Remove empty, null, or undefined values
            .join(", ");
    }

    const deleteRecord = (msg, id) => {
        setOpen(true);
        setRemoveID(id);
        setmsg(msg);
    };

    const handleClose = (newValue) => {
        setOpen(false);
        if (newValue) {
            dispatch(
                removeCitationPerson(removeID, selectedCitationCall._id, props.code)
            );
        }
    };

    return (
        <div className='cardPadding'>
            {selectedCitationCall && selectedCitationCall?.citationPerson?.map((element, index) => (
                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ fontSize: '1.15rem', padding: '0px 10px 15px' }}>
                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}
                        style={{ fontSize: '1.15rem', padding: '0px 10px 15px' }}>
                        <Grid container spacing={2} style={{ display: 'flex', padding: '15px' }}>
                            <Grid item xs={12} sm={6} md={6} lg={6} xl={6} style={{ padding: '0px' }}>
                                <span className="callAddress">{`${element.LastName}, ${element.FirstName} ${element.MiddleName}`}
                                </span><br />
                                {/* Address Details */}
                                {!isEmptyOrNull(element?.ResidenceAddress) && (
                                    <>
                                        {(() => {
                                            const address = modifyValues([
                                                element?.ResidenceAddress?.Add_Number,
                                                element?.ResidenceAddress?.AddNum_Suf,
                                                element?.ResidenceAddress?.St_PreDir,
                                                element?.ResidenceAddress?.St_Name,
                                                element?.ResidenceAddress?.St_PosTyp,
                                                element?.ResidenceAddress?.St_PosDir
                                            ])
                                            return (
                                                address && address !== "" && (
                                                    <>
                                                        <span className="callAddress">{address}</span>
                                                        <br />
                                                    </>
                                                )
                                            )
                                        })()}
                                        {(() => {
                                            const address2 = modifyValues([
                                                element?.ResidenceAddress?.Post_Comm,
                                                element?.ResidenceAddress?.State,
                                                element?.ResidenceAddress?.Post_Code,
                                                element?.ResidenceAddress?.PostCodeEx
                                            ])
                                            return (
                                                address2 && address2 !== "" && (
                                                    <>
                                                        <span className="callAddress">{address2}</span>
                                                        <br />
                                                    </>
                                                )
                                            )
                                        })()}
                                    </>
                                )}
                                {/* Personal Details */}
                                <span className="callAddress">
                                    <span className="callAddress">{`DOB -  ${moment(new Date(element.DateOfBirth)).format('MM/DD/YYYY')}, Age - ${calculateAge(element.DateOfBirth)}, `}
                                        {`${!checkValueEmptyOrNull(element?.Race) ? "" : "Race- " + element?.Race + ","} ${!checkValueEmptyOrNull(element?.Sex) ? "" : "Sex- " + element?.Sex + ","} ${!checkValueEmptyOrNull(element?.Ethnicity) ? "" : "Ethnicity- " + element?.Ethnicity + ","}`}</span>
                                </span>
                                <br />
                                <span className="callAddress">
                                    {element?.Height && `Hgt- ${element?.Height}, `}
                                    {element?.Weight && `Wgt- ${element?.Weight}, `}
                                    {element?.Hair && `Hair- ${element?.Hair}, `}
                                    {element?.Eyes && `Eyes- ${element?.Eyes}, `}
                                </span>
                            </Grid>

                            <Grid item xs={12} sm={5} md={5} lg={5} xl={5} style={{ padding: '0px' }}>
                                <span className="callCaller">{`${checkValueEmptyOrNull(element.PhoneNumberType)} - ${checkValueEmptyOrNull(element.PhoneNumber)}`}</span><br />
                                <span className="callCaller">{`${checkValueEmptyOrNull(element.IdType)} - ${checkValueEmptyOrNull(element.IdNumber)}`}
                                </span><br />
                                <span className="callCaller">{`${checkValueEmptyOrNull(element.EmailType)} - ${checkValueEmptyOrNull(element.Email)}`}</span>
                            </Grid>

                            <Grid item xs={12} sm={1} md={1} lg={1} xl={1} style={{ padding: '0px' }}>
                                <span className="callCaller">
                                    <IconButton
                                        title="Delete Record"
                                        className="Muibutton"
                                        fullWidth={false}
                                        onClick={() => deleteRecord(props.deletemsg, element.PersonKey)}
                                    >
                                        <Icon className="Icon">delete</Icon>
                                    </IconButton>
                                </span>
                            </Grid>
                        </Grid>
                    </Grid>
                </Grid>
            ))}

            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddCitationPerson" />} onReset={() => { }}>
                <AddCitationPerson ref={personRef} code={props.code} />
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

export default CitationPersonDetails;