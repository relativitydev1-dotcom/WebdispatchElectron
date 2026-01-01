import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import SaveCancelButtonGroup from "src/app/main/SharedComponents/SharedFormFields/SaveCancelButtonGroup";
import { updateIncidentMetadata } from "src/app/main/store/incidentSlice";
import IncidentMetadataForm from "./IncidentMetadataForm";

const IncidentMetadataDialog = ({ incident, onClose }) => {
  const [isOpen, setIsOpen] = useState(true);
  const { t } = useTranslation("languageConfig");
  const user = useSelector(({ auth }) => auth.user);
  const agencyByCode = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.agencyData
  );
  const dispatch = useDispatch();

  const methods = useForm({
    mode: "onChange",
    defaultValues: {
      incidentStatus: incident?.incidentStatus || "",
      reportDate: incident?.reportDate ? new Date(incident.reportDate) : null,
      reportingOfficer: incident?.reportingOfficer || user?.data?.fullName,
      exceptionalClearance: incident?.exceptionalClearance
        ? {
            Code: incident?.exceptionalClearance?.Code || "N",
            Description:
              incident?.exceptionalClearance?.Description || "Not Applicable",
          }
        : { Code: "N", Description: "Not Applicable" },
      exceptionalClearanceDate: incident?.exceptionalClearanceDate
        ? new Date(incident.exceptionalClearanceDate)
        : null,
      cargoTheftReport: incident?.incidentViolations?.some(
        (incident) => incident.cargoTheft
      ),
      domesticViolenceReport: incident?.domesticViolenceReport || false,
      sealedReport: incident?.sealedReport || false,
    },
  });

  const { handleSubmit } = methods;

  const handleSave = (data) => {
    debugger;
    dispatch(
      updateIncidentMetadata(
        {
          ...data,
          incidentId: incident._id,
          incidentNumber: incident.incidentNumber,
          code: agencyByCode.code,
          reportingAgency: agencyByCode.name,
          reportingORI: agencyByCode.nibrsOri,
        },
        user.data.id
      )
    );
    setIsOpen(false);
    onClose();
  };

  const handleClose = () => {
    setIsOpen(false);
    onClose();
  };

  return (
    <FormProvider {...methods}>
      <Dialog
        fullWidth={true}
        maxWidth="md"
        open={isOpen}
        aria-labelledby="responsive-dialog-title"
      >
        <DialogTitle
          style={{ display: "flex", justifyContent: "space-between" }}
          id="responsive-dialog-title"
        >
          <div>{t("incidentInformation")}</div>
          <div>
            <IconButton onClick={handleClose} aria-label="close">
              <Icon>close</Icon>
            </IconButton>
          </div>
        </DialogTitle>

        <DialogContent dividers style={{ height: "510px", overflow: "auto" }}>
          <Grid container spacing={1}>
            <Grid item xs={12}>
              <IncidentMetadataForm incident={incident} />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions
          style={{
            position: "sticky",
            bottom: 0,
            zIndex: 1,
            padding: "8px 24px",
          }}
        >
          <SaveCancelButtonGroup
            onSave={handleSubmit(handleSave)}
            onCancel={handleClose}
            saveText={t("save")}
            cancelText={t("cancel")}
            saveButtonId="save"
            cancelButtonId="cancel"
          />
        </DialogActions>
      </Dialog>
    </FormProvider>
  );
};

export default IncidentMetadataDialog;
