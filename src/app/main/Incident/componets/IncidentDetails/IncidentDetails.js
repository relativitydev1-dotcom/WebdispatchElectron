import { Grid } from "@mui/material";
import moment from "moment/moment";
import { useSelector } from "react-redux";
import { checkValueEmptyOrNull } from "src/app/main/utils/utils";

export default function IncidentDetails(props) {
    const selectedIncidentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall);

    return (
        <Grid item xs={12} style={{ fontSize: '1.15rem' }}>
            <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ fontSize: '1.15rem' }}>
                <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                    <span className="callCaller">{checkValueEmptyOrNull(selectedIncidentCall) && `${checkValueEmptyOrNull(selectedIncidentCall?.Add_Number)} ${checkValueEmptyOrNull(selectedIncidentCall?.AddNum_Suf)} ${checkValueEmptyOrNull(selectedIncidentCall?.St_PreDir)} ${checkValueEmptyOrNull(selectedIncidentCall?.St_Name)} ${checkValueEmptyOrNull(selectedIncidentCall?.St_PosTyp)}  ${checkValueEmptyOrNull(selectedIncidentCall?.St_PosDir)}`}</span>
                </Grid>
                <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                    <span className="callCaller">{checkValueEmptyOrNull(selectedIncidentCall) && `${checkValueEmptyOrNull(selectedIncidentCall?.Post_Comm)} ${checkValueEmptyOrNull(selectedIncidentCall?.State)} ${checkValueEmptyOrNull(selectedIncidentCall?.Post_Code)} - ${checkValueEmptyOrNull(selectedIncidentCall?.PostCodeEx)}`}</span>
                </Grid>
                <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                    <span className="callCaller">
                        {checkValueEmptyOrNull(selectedIncidentCall) && `${checkValueEmptyOrNull(
                            selectedIncidentCall?.reportedDate
                                ? moment(new Date(selectedIncidentCall?.reportedDate)).format("MM/DD/YYYY, HH:mm")
                                : ""
                        )}`}
                    </span>
                </Grid>
            </Grid>
        </Grid>
    );
}