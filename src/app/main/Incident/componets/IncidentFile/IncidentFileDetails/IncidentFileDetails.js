import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Box, Grid, Typography } from "@mui/material";
import moment from "moment";
import { useTranslation } from "react-i18next";
import { ErrorBoundary } from "react-error-boundary";

import { deleteFileFromAws } from "../../../../store/incidentFileUploadSlice";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import MultiFileViewer from "src/app/main/SharedComponents/SharedFormFields/MultiFileViewer";

import "./IncidentFileDetails.css";


const IncidentFileDetails = ({ code }) => {
  const dispatch = useDispatch();
  const { t } = useTranslation("languageConfig");

  const selectedIncidentCall = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall
  );

  const user = useSelector(({ auth }) => auth.user);

  const handleDeleteFile = ({ fileKey, fileId }) => {
    if (!selectedIncidentCall?._id || !fileKey || !fileId) return;

    dispatch(deleteFileFromAws(
      selectedIncidentCall._id,
      fileKey,
      code,
      fileId
    ));

    // You can enable the below when audit logging is finalized.
    /*
    const incidentHistory = {
      incidentId: selectedIncidentCall._id,
      changeFrom: "File Delete",
      changedBy: user?.data?.fullName,
      email: user?.data?.email,
      userId: user?.data?.id,
      incidentFieldChanged: ["file"],
      incidentOldValue: [fileKey],
      incidentCurrentValue: [],
      code,
      action: "delete"
    };
    dispatch(IncidentAuditHistory(incidentHistory));
    */
  };


  return (
    <div className="cardPadding py-16">
      <Grid container spacing={4}>
        {selectedIncidentCall?.incidentFiles?.map((item, index) => (
          <Grid item xs={12} key={index}>
            <Typography component="span" variant="body2" sx={{ fontWeight: 600, fontSize: '15px' }}>
              {t("description")}:
            </Typography>
            <Typography component="span" variant="body2" sx={{ fontWeight: 400, ml: 0.5, fontSize: '15px' }}>
              {item.description || ""}
            </Typography>
            <Box sx={{ pb: 2 }}>
              <Typography component="span" variant="body2" sx={{ fontWeight: 600, fontSize: '15px' }}>
                {t("Uploaded At")}:
              </Typography>
              <Typography component="span" variant="body2" sx={{ fontWeight: 400, ml: 0.5, fontSize: '15px' }}>
                {moment(item.uploadedAt).format("MM/DD/YYYY, HH:mm:ss")}
              </Typography>
            </Box>
            <ErrorBoundary
              FallbackComponent={(props) => (
                <ErrorPage {...props} componentName="MultiFileViewer" />
              )}
            >
              <MultiFileViewer
                attachments={item.files}
                fileId={item.fileId}
                fileDelete={handleDeleteFile}
              />
            </ErrorBoundary>
            <hr style={{ border: "1px solid #00000063", margin: "12px 0 10px" }} />
          </Grid>
        ))}
      </Grid>
    </div>
  );
};

export default IncidentFileDetails;
