import React from "react";
import {
  Card,
  CardContent,
  Grid,
  Badge,
} from "@mui/material";
import { withStyles } from "@mui/styles";
import { useSelector } from "react-redux";
import moment from "moment";
import "leaflet/dist/leaflet.css";
import { checkValueEmptyOrNull } from "../../../utils/utils";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";

const StyledBadge = withStyles((theme) => ({
  badge: {
    right: -9,
    top: 12,
    border: `2px solid ${theme.palette.background.paper}`,
    padding: "0 4px",
  },
}))(Badge);

const borderStyles = {
  high: { borderLeft: "5px solid #d84315" },
  medium: { borderLeft: "5px solid #ff9800" },
  low: { borderLeft: "5px solid #039be5" },
};

const fontStyles = {
  fw_8: { fontWeight: 600, fontSize: "13px" },
  fw_4: { fontWeight: 400, fontSize: "12px" },
  fw_80: { fontWeight: 800, fontSize: "14px" },
};

function IncidentInfo({ value }) {
  const selectedIncidentCall = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall
  );

  const navbarTheme = useSelector(selectNavbarTheme);
  const isSelected = selectedIncidentCall?._id === value?._id;

  const formatAddressPart = (...parts) =>
    parts.map(checkValueEmptyOrNull).filter(Boolean).join(" ");

  const formattedDate = value?.reportDate
    ? moment(value.reportDate).format("MM/DD/YYYY, HH:mm:ss")
    : moment(value?.reportedDate).format("MM/DD/YYYY, HH:mm:ss");

  return (
    <Card
      variant="outlined"
      className="borderRdaius"
      style={{ cursor: "pointer", margin: "1px" }}
    >
      <CardContent
        style={
          isSelected
            ? {
              backgroundColor: navbarTheme.palette.primary.main,
              color: navbarTheme.palette.primary.contrastText,
            }
            : {}
        }
      >
        {value && (
          <Grid container fontSize="1.15rem">
            <Grid item xs={1}>
              <span style={{ ...borderStyles.high, display: "inline-block", height: "100%" }} />
            </Grid>

            <Grid item xs={9}>
              <Grid item xs={12}>
                <span style={fontStyles.fw_80}>
                  {checkValueEmptyOrNull(value.Post_Comm).toUpperCase()}
                </span>
              </Grid>

              <Grid item xs={12} style={{ padding: 0 }}>
                <span className="callCaller">
                  {formatAddressPart(
                    value.Add_Number,
                    value.AddNum_Suf,
                    value.St_PreDir,
                    value.St_Name,
                    value.St_PosTyp,
                    value.St_PosDir
                  )}
                </span>
              </Grid>

              <Grid item xs={12} style={{ padding: 0 }}>
                <span className="callCaller">
                  {formatAddressPart(
                    value.Building,
                    value.Floor,
                    value.PlaceType
                  )}
                </span>
              </Grid>

              <Grid item xs={12} style={{ padding: 0 }}>
                <span className="callCaller">
                  {formatAddressPart(value.Post_Comm, value.State)}
                </span>
              </Grid>

              <Grid item xs={12}>
                <span style={fontStyles.fw_8}>{formattedDate}</span>
              </Grid>
            </Grid>
          </Grid>
        )}
      </CardContent>
    </Card>
  );
}

export default IncidentInfo;
