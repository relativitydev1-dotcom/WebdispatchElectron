import history from "@history";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import moment from "moment";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { setSelectedIncidentCall } from "../store/incidentSlice";
import { checkValueEmptyOrNull } from "../utils/utils";

const IncidentHeader = ({ selectedIncidentCall, isPdfView }) => {
  const { t } = useTranslation("languageConfig");
  const user = useSelector(({ auth }) => auth.user);
  const dispatch = useDispatch();

  const handleBackClick = () => {
    dispatch(setSelectedIncidentCall(null));
    history.push("/apps/incident");
  };

  return (
    <div
      style={{
        padding: "8px 16px",
        borderBottom: isPdfView ? "" : "1px solid #ccc",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flex: "0 0 auto",
        textAlign: "end",
      }}
    >
      <div className="flex flex-col items-start">
        <Typography variant="h6" style={{ fontWeight: "bold" }}>
          {user?.data?.agencyName?.toUpperCase() || ""}
        </Typography>
        <div>
          {/* <Tooltip title={t("back")} placement="right">
            <IconButton
              onClick={handleBackClick}
              aria-label={t("back")}
              sx={{ padding: "4px", width: "24px", height: "24px" }}
            >
              <ArrowBackIosIcon sx={{ fontSize: "12px" }} />
            </IconButton>
          </Tooltip> */}
        </div>
      </div>

      <div style={{ marginRight: "48px" }}>
        <div>
          <Typography variant="subtitle1" style={{ fontWeight: "bold" }}>
            {t("incidentReport")}
          </Typography>
        </div>
        <div>
          <Typography variant="body2" style={{ fontWeight: "bold" }}>
            {t("reportNumber")} -{" "}
            {checkValueEmptyOrNull(selectedIncidentCall) &&
              checkValueEmptyOrNull(selectedIncidentCall?.incidentNumber) !== ""
              ? selectedIncidentCall?.incidentNumber
              : t("noReportNumber")}
          </Typography>
        </div>
        <div>
          <Typography variant="body2" style={{ fontWeight: "bold" }}>
            {t("reportDate")} -{" "}
            {checkValueEmptyOrNull(selectedIncidentCall) &&
              checkValueEmptyOrNull(selectedIncidentCall?.reportDate) !== ""
              ? moment(selectedIncidentCall?.reportDate).format(
                "MM/DD/YYYY, HH:mm"
              )
              : t("noReportDate")}
          </Typography>
        </div>
      </div>
    </div>
  );
};

export default IncidentHeader;
