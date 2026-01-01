import React from "react";
import { calculateAge, checkValueEmptyOrNull, isEmptyOrNull } from "../../utils/utils";
import Grid from "@mui/material/Grid";
import moment from 'moment';
import DateOfBirthDisplay from "../../Incident/componets/IncidentPerson/IncidentPersondetails/DateOfBirthDisplay/DateOfBirthDisplay";

function DisplayLables(props) {
    const item = props?.editButtonData;

    return (
        <>
            <div>
                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ fontSize: '1.15rem', padding: '0px 10px 15px' }}>
                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ 'display': 'flex' }}>
                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6} style={{ padding: '0px' }}>
                            <span className="callType">{`${item?.LastName}, ${item?.FirstName} ${item?.MiddleName}`}
                            </span><br />

                            {!isEmptyOrNull(item?.ResidenceAddress) && <>
                                <span className="callAddress">{`${checkValueEmptyOrNull(item?.ResidenceAddress?.Add_Number)} ${checkValueEmptyOrNull(item?.ResidenceAddress?.AddNum_Suf)} ${checkValueEmptyOrNull(item?.ResidenceAddress?.St_PreDir)} ${checkValueEmptyOrNull(item?.ResidenceAddress?.St_Name)} ${checkValueEmptyOrNull(item?.ResidenceAddress?.St_PosTyp)}  ${checkValueEmptyOrNull(item?.ResidenceAddress?.St_PosDir)}`}</span><br />
                                <span className="callAddress">{`${checkValueEmptyOrNull(item?.ResidenceAddress?.Post_Comm)}, ${checkValueEmptyOrNull(item?.ResidenceAddress?.State)} ${checkValueEmptyOrNull(item?.ResidenceAddress?.Post_Code)} - ${checkValueEmptyOrNull(item?.ResidenceAddress?.PostCodeEx)}`}</span><br />
                            </>
                            }
                            <span className="callAddress">
                                <span className="callAddress"><DateOfBirthDisplay person={item} />
                                    {`${!checkValueEmptyOrNull(item?.Race) ? "" : "Race- " + item?.Race + ","} ${!checkValueEmptyOrNull(item?.Sex) ? "" : "Sex- " + item?.Sex + ","} ${!checkValueEmptyOrNull(item?.Ethnicity) ? "" : "Ethnicity- " + item?.Ethnicity + ","}`}</span>
                            </span>
                            <span className="callAddress">{`${!checkValueEmptyOrNull(item?.Height) ? "" : "Hgt -" + item?.Height + ","} ${!checkValueEmptyOrNull(item?.Weight) ? "" : "Wgt -" + item?.Weight + ","}  ${!checkValueEmptyOrNull(item?.Hair) ? "" : "Hair -" + item?.Hair + ","}  ${!checkValueEmptyOrNull(item?.Eyes) ? "" : "Eyes - " + item?.Eyes + ","}  `}</span>
                        </Grid>

                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6} style={{ padding: '0px' }}>
                            {item.PhoneNumbers !== null && item.PhoneNumbers !== undefined ? item.PhoneNumbers.map((item, index) => (
                                <div key={`phone-${index}`} style={{
                                    display: 'flex',
                                    alignItems: 'center', // Align items horizontally
                                    gap: '0.2rem',
                                }}>
                                    {/* Label for Phone Type & Number */}
                                    <span className="callCaller">
                                        {`${checkValueEmptyOrNull(item?.Type) + " - "} ${checkValueEmptyOrNull(item?.Extension)} ${checkValueEmptyOrNull(item?.Value)}`}
                                    </span>
                                    <br />
                                </div>
                            )) : (
                                <div key={`phone-1`} style={{
                                    display: 'flex',
                                    alignItems: 'center', // Align items horizontally
                                    gap: '0.2rem',
                                }}>
                                    {/* Label for Phone Type & Number */}
                                    <span className="callCaller">
                                        {`${checkValueEmptyOrNull(item?.PhoneNumberType) + " - "} ${checkValueEmptyOrNull(item?.PhoneNumber)}`}
                                    </span>
                                    <br />
                                </div>
                            )}
                            {item.Emails !== null && item.Emails !== undefined ? item.Emails.map((item, index) => (
                                <div key={`email-${index}`} style={{
                                    display: 'flex',
                                    alignItems: 'center', // Align items horizontally
                                    gap: '0.2rem',
                                }}>
                                    {/* Label for Email Type & Number */}
                                    <span className="callCaller">
                                        {`${checkValueEmptyOrNull(item?.Type) + " - "} ${checkValueEmptyOrNull(item?.Value)}`}
                                    </span>
                                    <br />
                                </div>
                            )) : (
                                <div key={`email-1`} style={{
                                    display: 'flex',
                                    alignItems: 'center', // Align items horizontally
                                    gap: '0.2rem',
                                }}>
                                    {/* Label for Email Type & Number */}
                                    <span className="callCaller">
                                        {`${checkValueEmptyOrNull(item?.EmailType) + " - "} ${checkValueEmptyOrNull(item?.Email)}`}
                                    </span>
                                    <br />
                                </div>
                            )}
                            {item.Id !== null && item.Id !== undefined ? item.Id.map((item, index) => (
                                <div key={`item-${index}`} style={{
                                    display: 'flex',
                                    alignItems: 'center', // Align items horizontally
                                    gap: '0.2rem',
                                }}>
                                    {/* Label for Id Type & Number */}
                                    <span className="callCaller">
                                        {`${checkValueEmptyOrNull(item?.Type) + " - "} ${checkValueEmptyOrNull(item?.Value)}`}
                                    </span>
                                    <br />
                                </div>
                            )) : (
                                <div key={`item-1`} style={{
                                    display: 'flex',
                                    alignItems: 'center', // Align items horizontally
                                    gap: '0.2rem',
                                }}>
                                    {/* Label for Id Type & Number */}
                                    <span className="callCaller">
                                        {`${checkValueEmptyOrNull(item?.IdType) + " - "} ${checkValueEmptyOrNull(item?.IdNumber)}`}
                                    </span>
                                    <br />
                                </div>
                            )}
                        </Grid>
                    </Grid>
                </Grid>
            </div>
        </>
    );
}

export default DisplayLables;
