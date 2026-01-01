import React from "react";
import { Grid } from "@mui/material";
import { checkValueEmptyOrNull, formatValues } from "src/app/main/utils/utils";
import moment from 'moment';
import DateOfBirthDisplay from "./IncidentPersondetails/DateOfBirthDisplay/DateOfBirthDisplay";
import SocialMediaDisplay from "./SocialMediaDisplay";
import IncidentPersonAddressDetails from "./IncidentPersonAddressDetails";
export default function DisplayIncidentPerson(props) {
    const isPdfView = props?.isPdfView ?? false;
    const element = props?.element ?? null;
    const isLabelView = props?.isLabelView ?? false;



    return (
        // Check for PDF view Also
        <Grid
            item xs={12} sm={12} md={12} lg={12} xl={12}
            style={{
                fontSize: '1.15rem',
                padding: isPdfView ? '0px 10px 15px' : '0px',
                marginTop: isPdfView ? "12px" : "0px"
            }}
            key={props.index}
        >
            {!isLabelView &&
                <>
                    {/* Header Section */}
                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
                        <span className={isPdfView ? "text-14 font-semibold uppercase-text" : "callType"}>
                            {Array.isArray(element?.involTagsData) && element?.involTagsData.length > 0 ? element?.involTagsData?.map(str => str.replace(/^\d+-/, '')).join(" / ") : "-"}
                        </span>

                        <hr style={{ border: '1px solid #00000063', marginTop: isPdfView ? "20px" : "0px" }} />
                        <br />
                    </Grid>
                </>
            }

            {/* Content Section */}
            <Grid container spacing={isPdfView ? 0 : 2} style={{ display: 'flex', padding: isPdfView ? '0px' : '15px' }}>
                {/* Person Details */}
                <Grid item xs={12} sm={7} md={7} lg={7} xl={7} style={{ padding: '0px' }}>
                    <span className="callAddress">
                        {`${element?.Title?.Description ?? ""} ${element?.LastName}, ${element?.FirstName} ${element?.MiddleName} ${element?.Suffix?.Code === "N" ? "" : element?.Suffix?.Description ?? ""}`}
                    </span>
                    <br /><br />

                    {/* Address Details */}
                    <IncidentPersonAddressDetails address={element?.ResidenceAddress} />

                    {/* Personal Details */}
                    <span className="callAddress">
                        <span className="callAddress"><DateOfBirthDisplay person={element} />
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

                {/* Contact Information */}
                <Grid item xs={12} sm={3} md={3} lg={3} xl={3} style={{ padding: '0px' }}>
                    {element.PhoneNumbers !== undefined && element?.PhoneNumbers?.map((item, index) => (
                        <div key={`phone-${index}`} style={{
                            display: 'flex',
                            alignItems: 'center', // Align items horizontally
                            gap: '0.2rem',
                        }}>
                            {/* Label for Phone Type & Number */}
                            {(() => {
                                const number = formatValues([
                                    item?.Type,
                                    item?.Extension,
                                    item?.Value
                                ])

                                return (
                                    number && number !== "" && (
                                        <>
                                            <span className="callCaller">
                                                {`${checkValueEmptyOrNull(item?.Type) + " - "} ${checkValueEmptyOrNull(item?.Extension)} ${item?.Value}`}
                                            </span>
                                            <br />
                                        </>
                                    )
                                )
                            })()}
                        </div>
                    ))}
                    {element.Emails !== undefined && element?.Emails?.map((item, index) => (
                        <div key={`phone-${index}`} style={{
                            display: 'flex',
                            alignItems: 'center', // Align items horizontally
                            gap: '0.2rem',
                        }}>
                            {/* Label for Email Type & Number */}
                            {(() => {
                                const emails = formatValues([
                                    item?.Type,
                                    item?.Value
                                ])

                                return (
                                    emails && emails !== "" && (
                                        <span className="callCaller">
                                            {`${checkValueEmptyOrNull(item?.Type) + " - "} ${checkValueEmptyOrNull(item?.Value)}`}
                                            <br />
                                        </span>
                                    )
                                )
                            })()}
                        </div>
                    ))}
                    {element.Id !== undefined && element?.Id?.map((item, index) => (
                        <div key={`phone-${index}`} style={{
                            display: 'flex',
                            alignItems: 'center', // Align items horizontally
                            gap: '0.2rem',
                        }}>
                            {/* Label for Id Type & Number */}
                            {(() => {
                                const ids = formatValues([
                                    item?.Type,
                                    item?.Value
                                ])

                                return (
                                    ids && ids !== "" && (<>
                                        <span className="callCaller">
                                            {`${(
                                                typeof item?.Type === "string"
                                                    ? item.Type
                                                    : typeof item?.Type?.name === "string"
                                                        ? item.Type.name
                                                        : ""
                                            )} - ${checkValueEmptyOrNull(item?.Value)}`}
                                        </span>
                                        <br />
                                    </>)
                                )
                            })()}
                        </div>
                    ))}

                    {/* Social Media Links */}
                    {element.SocialMedia && <SocialMediaDisplay list={props.SocialMediaData ?? []} socialMedia={element.SocialMedia} />}
                </Grid>
            </Grid>
        </Grid >
    );
}