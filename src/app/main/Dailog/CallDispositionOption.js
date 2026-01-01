import React, { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid";
import "leaflet/dist/leaflet.css";
import { useTranslation } from "react-i18next";
import FormControl from "@mui/material/FormControl";
import ButtonGroup from '@mui/material/ButtonGroup';
import { TextField } from "@mui/material";
import Button from '@mui/material/Button';
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import { CloseDispatchCall } from "../store/dispatchCallSlice";

function CallDispositionOption(props) {
    const dispatch = useDispatch();
    const { t } = useTranslation("languageConfig");
    const navbarTheme = useSelector(selectNavbarTheme);
    const [callDisposition, setCallDisposition] = React.useState(null);
    const [clearedByOtherText, setClearedByOtherText] = React.useState("");
    const [citationCount, setCitationCount] = React.useState(0);
    const [warningCount, setWarningCount] = React.useState(0);
    const [localCount, setLocalCount] = React.useState(0);

    const dispositionMapping = {
        1: "clearedByGoneOnArrival",
        2: "clearedByUnableToLocate",
        3: "clearedByUnfounded",
        4: "clearedByNoActionTaken",
        5: "clearedByNoReportRequired",
        6: "clearedByAccidentReport",
        7: "clearedByIncidentReport",
        8: "clearedByAdvisedOfRights",
        9: "clearedByCitation",
        10: "clearedByWarning",
        11: "clearedByOther",
        12: "clearedByLocalCitation",
        13: "clearedByUnknown",
        14: "clearedByTransported",
        15: "clearedByTransferred",
    };

    const CallDispositionOptionList = [
        { id: 1, description: "Gone on Arrival", checked: false, color: "blue" },
        { id: 2, description: "Unable to Locate", checked: false, color: "blue" },
        { id: 3, description: "Unfounded", checked: false, color: "blue" },
        { id: 4, description: "No Action Taken", checked: false, color: "black" },
        { id: 5, description: "No Report Require", checked: false, color: "red" },
        { id: 6, description: "Accident Report", checked: false, color: "black" },
        { id: 7, description: "Incident Report", checked: false, color: "black" },
        { id: 8, description: "Advised of Rights", checked: false, color: "red" },
        { id: 9, description: "Citation", checked: false, color: "black" },
        { id: 10, description: "Warning", checked: false, color: "black" },
        { id: 11, description: "Other", checked: false, color: "black" },
        { id: 12, description: "Local Citation", checked: false, color: "black" },
        { id: 13, description: "Unknown", checked: false, color: "black" },
        { id: 14, description: "Transported", checked: false, color: "black" },
        { id: 15, description: "Call Transferred", checked: false, color: "black" },
    ];

    const handleChange = (event) => {
        const selectedId = Number(event.target.value);
        setCallDisposition(selectedId);
    };

    const handleTextChange = (event) => {
        setClearedByOtherText(event.currentTarget.value);
    };

    const handleCitationCount = (event) => {
        setCitationCount(event.currentTarget.value);
    };

    const handleWarningCount = (event) => {
        setWarningCount(event.currentTarget.value);
    };

    const handleLocalCount = (event) => {
        setLocalCount(event.currentTarget.value);
    };

    const clear = () => {
        setCallDisposition(null);
        setClearedByOtherText('');
        setCitationCount(0);
        setWarningCount(0);
        setLocalCount(0);
    };

    useEffect(() => {
        if (props.saveClick) {
            handleSave();
        }
    }, [props.saveClick]);

    const handleSave = () => {
        let body = Object.keys(dispositionMapping).reduce((acc, key) => {
            acc[dispositionMapping[key]] = key == callDisposition;
            return acc;
        }, {});
        debugger;
        body = {
            ...body,
            callID: props.callID,
            clearedByOtherText: clearedByOtherText,
            citationCount: citationCount,
            warningCount: warningCount,
            localCitationCount: localCount,
        };
        dispatch(CloseDispatchCall(body));
        props.handleClose();
        clear();
    };

    return (
        <div className="cardPadding" style={{ width: "100%" }}>
            <Card>
                <CardContent>
                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                        <FormControl component="fieldset">
                            <ButtonGroup className="gap-2 grid grid-cols-6 mt-4 shadow-0 mb-14" size="small" color="secondary" variant="contained">
                                {CallDispositionOptionList.map((item) => (
                                    <Button
                                        key={item.id}
                                        className="row-span-4 rounded-2"
                                        onClick={handleChange}
                                        value={item.id}
                                        style={callDisposition === item.id
                                            ? { backgroundColor: navbarTheme.palette.primary.main, color: navbarTheme.palette.primary.contrastText }
                                            : {}
                                        }
                                    >
                                        {item.description.toUpperCase()}
                                    </Button>
                                ))}
                            </ButtonGroup>
                        </FormControl>
                        {callDisposition === 11 &&
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                <TextField
                                    className="w-full"
                                    type="text"
                                    label={t("description")}
                                    variant="outlined"
                                    value={clearedByOtherText}
                                    onChange={handleTextChange}
                                    maxLength={50}
                                />
                            </Grid>
                        }
                        {callDisposition === 9 &&
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                <TextField
                                    className="w-full"
                                    type="number"
                                    label={t("citation")}
                                    variant="outlined"
                                    value={citationCount}
                                    onChange={handleCitationCount}
                                />
                            </Grid>
                        }
                        {callDisposition === 10 &&
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                <TextField
                                    className="w-full"
                                    type="number"
                                    label={t("warningLbl")}
                                    variant="outlined"
                                    value={warningCount}
                                    onChange={handleWarningCount}
                                />
                            </Grid>
                        }
                        {callDisposition === 12 &&
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                <TextField
                                    className="w-full"
                                    type="number"
                                    label={t("localCitation")}
                                    variant="outlined"
                                    value={localCount}
                                    onChange={handleLocalCount}
                                />
                            </Grid>
                        }
                    </Grid>
                </CardContent>
            </Card>
        </div>
    );


}

export default CallDispositionOption;
