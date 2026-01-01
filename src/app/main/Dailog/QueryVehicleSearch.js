import React, { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { useTranslation } from "react-i18next";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Icon from "@mui/material/Icon";
import "./dialogStyle.css";
import NCICVehicleSearchForm from "../components/NCICVehicleSearchForm/NCICVehicleSearchForm";
import { setNcicVehicleTimer } from "../store/personSlice";
import { useDispatch, useSelector } from "react-redux";

const QueryVehicleSearch = forwardRef((props, ref) => {
  const { t } = useTranslation('languageConfig');
  const dispatch = useDispatch();

  const ncicVehicleTimer = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.ncicVehicleTimer);

  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (ncicVehicleTimer) {
      dispatch(setNcicVehicleTimer(false)); // Stop the timer in both cases
    }
  }, [ncicVehicleTimer, dispatch]);

  const handleClickOpenVehicle = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  useImperativeHandle(ref, () => ({
    openVehicle() {
      handleClickOpenVehicle();
    },
  }));

  return (
    <div>
      <Dialog
        fullWidth={true}
        maxWidth="md"
        open={open}
        aria-labelledby="responsive-dialog-title"
      >
        <IconButton
          onClick={handleClose}
          aria-label="show more"
          className="closeButton"
        >
          <Icon>close</Icon>
        </IconButton>

        <DialogTitle id="responsive-dialog-title">
          {t("queryVehicle")}
        </DialogTitle>

        <Typography className="modelContentDiv">
          <DialogContent dividers>
            <NCICVehicleSearchForm onClose={handleClose} callId={0} incidentId={""} />
          </DialogContent>
        </Typography>
      </Dialog>
    </div>
  );
});

export default QueryVehicleSearch;