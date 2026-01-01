import React, {
    forwardRef,
    useRef,
    useImperativeHandle,
    useEffect,
} from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import { useTranslation } from "react-i18next";
import DialogTitle from "@mui/material/DialogTitle";
// import { checkValueEmptyOrNull, isEmptyOrNull, formatViolationSearchData } from "../utils/utils";
import { checkValueEmptyOrNull, isEmptyOrNull, formatViolationSearchData } from "src/app/main/utils/utils";
import jsPDF from 'jspdf';
import { getIncidentData } from "src/app/main/store/incidentSlice";
import { useDispatch, useSelector } from "react-redux";
import Icon from '@mui/material/Icon';
import IconButton from '@mui/material/IconButton';
import moment from 'moment';
import "../../Incident.css";
import './PDFGenerate.css';
import Grid from "@mui/material/Grid";
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import Tooltip from "@mui/material/Tooltip";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import IncidentDetails from "../IncidentDetails/IncidentDetails";
import DisplayIncidentViolation from "../IncidentViolation/DisplayIncidentViolation";
import DisplayIncidentPerson from "../IncidentPerson/DisplayIncidentPerson";
import DisplayIncidentVehicle from "../IncidentVehicle/DisplayIncidentVehicle";
import DisplayIncidentOrganization from "../IncidentOrganisation/DisplayIncidentOrganisation";
import DisplayIncidentProperty from "../IncidentProperty/DisplayIncidentProperty";
import DisplayIncidentNotes from "../IncidentNotes/DisplayIncidentNotes";
import DisplayIncidentCommunicationLogs from "../IncidentCommunicationLogs/DisplayIncidentCommunicationLogs";
import DisplayIncidentSecurity from "../IncidentSecurity/DisplayIncidentSecurity";
import IncidentHeader from "../../IncidentHeader";

const PDFGenerate = forwardRef((props, ref) => {
    const dispatch = useDispatch();
    const centerRef = useRef(null);
    const [open, setOpen] = React.useState(false);
    const [selectedIncidentCall, setselectedIncidentCall] = React.useState(null);
    const { t } = useTranslation('languageConfig');
    const user = useSelector(({ auth }) => auth.user);

    const violationMappingJson = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.violationMappingJson);
    const dropdownTypes = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.dropdownTypes);

    const handleClickOpen1 = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    useImperativeHandle(ref, () => ({
        handleClickOpen(selectedIncidentCall) {
            setselectedIncidentCall(selectedIncidentCall)
            handleClickOpen1();
        },
    }));

    useEffect(() => {
        if (user?.data?.defaultAgency) {
            dispatch(getIncidentData(user?.data?.defaultAgency, user?.data?.id));
        }
    }, [user]);

    const generatePDF = () => {
        const content = centerRef.current;
        const doc = new jsPDF({
            format: 'a3',
            unit: 'pt',
            lineHeightFactor: 3

        });

        const originalColor = content.style.color;

        content.style.color = "black";

        // Adding the fonts.
        doc.setFont('Inter-Regular', 'normal');
        doc.setFontSize(6);
        const date = new Date();
        const pdfFileName = `${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}_${date.getHours()}.${date.getMinutes()}.${date.getSeconds()}_Incident.pdf`;
        doc.html(content, {
            x: 0,
            y: 0,
            autoPaging: 'text',
            margin: [40, 0, 60, 10],
            callback: function (doc) {
                doc.save(pdfFileName);
                content.style.color = originalColor;
            },

        });
    };

    let violationConvertData;
    if (!isEmptyOrNull(selectedIncidentCall) && checkValueEmptyOrNull(violationMappingJson)) {
        if (!isEmptyOrNull(selectedIncidentCall.incidentViolations)) {
            violationConvertData = formatViolationSearchData(selectedIncidentCall.incidentViolations, violationMappingJson)
        }
    };

    return (
        <div>
            <Dialog
                fullWidth={true}
                maxWidth="md"
                open={open}
                onClose={handleClose}
                aria-labelledby="responsive-dialog-title"
            >
                <DialogTitle id="responsive-dialog-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                        {t("incidentPDF")}
                    </div>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <Tooltip title="Download PDF">
                                <span className="callCaller">
                                    <IconButton className="Muibutton">
                                        <PictureAsPdfIcon onClick={generatePDF} />
                                    </IconButton>
                                </span>
                            </Tooltip>
                            <IconButton onClick={handleClose} aria-label="close">
                                <Icon>close</Icon>
                            </IconButton>
                        </div>
                    </div>
                </DialogTitle>
                <DialogContent dividers>
                    <div>
                        <div id="Grid" style={{ display: 'flex', paddingRight: "20px" }}>
                            {selectedIncidentCall !== undefined && selectedIncidentCall !== null &&
                                <div className='cardPadding' style={{ padding: '10px', height: '100%', width: '100%' }} ref={centerRef} >
                                    {/* Incident Header */}
                                    {selectedIncidentCall._id !== undefined &&
                                        <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ fontSize: '1.15rem' }}>
                                            <IncidentHeader selectedIncidentCall={selectedIncidentCall} isPdfView={true} />
                                        </Grid>
                                    }

                                    <hr style={{ border: "1px solid black", borderRadius: "5px", margin: "10px 0" }} />

                                    {/* Incident */}
                                    {selectedIncidentCall._id !== undefined &&
                                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ fontSize: '1.15rem' }}>
                                            <span className="text-18 font-bold uppercase-text" color="textPrimary">{t("incidentInformation")}</span>
                                            <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ fontSize: '1.15rem' }}>
                                                <IncidentDetails isPdfView={true} />
                                            </Grid>
                                        </Grid>
                                    }
                                    <hr style={{ border: "1px solid black", borderRadius: "5px", marginTop: "20px" }} />
                                    {/* Incident Violation*/}
                                    {selectedIncidentCall.incidentViolations !== undefined && selectedIncidentCall.incidentViolations.length > 0 &&
                                        <>
                                            <br /><br /><span className="text-16 font-bold uppercase-text" color="textPrimary">{t("violations")}</span><br />
                                            {violationConvertData && violationConvertData.map((element, index) => (
                                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ fontSize: '1.15rem' }}>
                                                    <DisplayIncidentViolation isPdfView={true} element={element} index={index} />
                                                </Grid>
                                            ))}
                                        </>
                                    }
                                    {/* Incident Person*/}
                                    {selectedIncidentCall.incidentPersons !== undefined && selectedIncidentCall.incidentPersons.length > 0 &&
                                        <>
                                            <hr style={{ border: "1px solid black", borderRadius: "5px", marginTop: "20px" }} />
                                            <br /><br /><span className="text-16 font-bold uppercase-text" color="textPrimary">{t("persons")}</span><br />
                                            {
                                                selectedIncidentCall.incidentPersons.slice() // Create a shallow copy of the array to avoid mutating the original array
                                                    .sort((a, b) => {
                                                        const getNumericPart = (tag) => parseInt(tag.replace(/^\d+-/, ''), 10);
                                                        const tagA = a.involTagsData && a.involTagsData.find(tag => /^\d+-/.test(tag))?.split('-')[0] || '';
                                                        const tagB = b.involTagsData && b.involTagsData.find(tag => /^\d+-/.test(tag))?.split('-')[0] || '';
                                                        const numA = getNumericPart(tagA);
                                                        const numB = getNumericPart(tagB);
                                                        return numA - numB;
                                                    }).map((element, index) => (
                                                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ fontSize: '1.15rem' }}>
                                                            <DisplayIncidentPerson SocialMediaData={dropdownTypes.SocialMediaData ?? []} isPdfView={true} element={element} index={index} />
                                                        </Grid>
                                                    ))
                                            }
                                        </>
                                    }
                                    {/* Incident Vehicle*/}
                                    {selectedIncidentCall.incidentVehicles !== undefined && selectedIncidentCall.incidentVehicles.length > 0 &&
                                        <>
                                            <hr style={{ border: "1px solid black", borderRadius: "5px", marginTop: "20px" }} />
                                            <br /><br /><span className="text-16 font-bold uppercase-text" color="textPrimary">{t("vehicles")}</span><br />
                                            {selectedIncidentCall.incidentVehicles.map((element, index) => (
                                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ fontSize: '1.15rem' }}>
                                                    <DisplayIncidentVehicle isPdfView={true} element={element} index={index} />
                                                </Grid>
                                            ))}
                                        </>
                                    }
                                    {/* Incident Organization*/}
                                    {selectedIncidentCall.incidentOrganisation !== undefined && selectedIncidentCall.incidentOrganisation.length > 0 &&
                                        <>
                                            <hr style={{ border: "1px solid black", borderRadius: "5px", marginTop: "20px" }} />
                                            <br /><br /><span className="text-16 font-bold uppercase-text" color="textPrimary">{t("organization")}</span>
                                            <br />
                                            {selectedIncidentCall.incidentOrganisation.map((element, index) => (
                                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ fontSize: '1.15rem' }}>
                                                    <DisplayIncidentOrganization isPdfView={true} element={element} index={index} />
                                                </Grid>
                                            ))}
                                        </>
                                    }
                                    {/* Incident Property*/}
                                    {selectedIncidentCall.incidentProperty !== undefined && selectedIncidentCall.incidentProperty.length > 0 &&
                                        <>
                                            <hr style={{ border: "1px solid black", borderRadius: "5px", marginTop: "20px" }} />
                                            <br /><br /><span className="text-16 font-bold uppercase-text" color="textPrimary">{t("property")}</span><br />
                                            {selectedIncidentCall.incidentProperty.map((element, index) => (
                                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ fontSize: '1.15rem' }}>
                                                    <DisplayIncidentProperty isPdfView={true} element={element} index={index} />
                                                </Grid>
                                            ))}
                                        </>
                                    }
                                    {/* Incident Notes*/}
                                    {selectedIncidentCall.incidentNotes !== undefined && selectedIncidentCall.incidentNotes.length > 0 &&
                                        <>
                                            <hr style={{ border: "1px solid black", borderRadius: "5px", marginTop: "20px" }} />
                                            <br /><br /><span className="text-16 font-bold uppercase-text" color="textPrimary">{t("narrative")}</span>
                                            <br />
                                            {selectedIncidentCall.incidentNotes.map((element, index) => (
                                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ fontSize: '1.15rem' }}>
                                                    <DisplayIncidentNotes isPdfView={true} element={element} index={index} />
                                                </Grid>
                                            ))}
                                        </>
                                    }
                                    {/* Incident Communication Logs*/}
                                    {selectedIncidentCall.incidentCommunicationLogs !== undefined && selectedIncidentCall.incidentCommunicationLogs.length > 0 &&
                                        <>
                                            <hr style={{ border: "1px solid black", borderRadius: "5px", marginTop: "20px" }} />
                                            <br /><br /><span className="text-16 font-bold uppercase-text" color="textPrimary">{t("communicationLogs")}</span><br />
                                            {selectedIncidentCall.incidentCommunicationLogs.map((element, index) => (
                                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ fontSize: '1.15rem' }}>
                                                    <DisplayIncidentCommunicationLogs isPdfView={true} element={element} index={index} />
                                                </Grid>
                                            ))}
                                        </>
                                    }
                                    {/* Incident Security*/}
                                    {selectedIncidentCall.incidentSecurity !== undefined && selectedIncidentCall.incidentSecurity.length > 0 &&
                                        <>
                                            <hr style={{ border: "1px solid black", borderRadius: "5px", marginTop: "20px" }} />
                                            <br /><br /><span className="text-16 font-bold uppercase-text" color="textPrimary">{t("security")}</span><br />
                                            {selectedIncidentCall.incidentSecurity.map((element, index) => (
                                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ fontSize: '1.15rem' }}>
                                                    <DisplayIncidentSecurity isPdfView={true} element={element} index={index} />
                                                </Grid>
                                            ))}
                                        </>
                                    }
                                </div>
                            }
                        </div>
                    </div>
                </DialogContent>
                <DialogActions>
                    <Button
                        autoFocus
                        onClick={handleClose}
                        color="primary"
                        variant="contained"
                    >
                        {t("cancel")}
                    </Button>
                </DialogActions>
            </Dialog>
        </div >
    );
});

export default PDFGenerate;
