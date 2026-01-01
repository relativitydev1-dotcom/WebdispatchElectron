import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import moment from "moment";
import { useTranslation } from "react-i18next";
import PaperComponent from "./PaperComponent";
import React, { forwardRef, useImperativeHandle } from "react";
import { getLocalOffset } from "../../utils/utils";

const InfoDialog = forwardRef((props, ref) => {
    const { t } = useTranslation("languageConfig");
    const [dailogOpen, setDailogOpen] = React.useState(false);
    const [selectedIUnitID, setSelectedIUnitID] = React.useState('');
    const [replayHistory, setReplayHistory] = React.useState([]);

    const handleClickOpen1 = () => {
        setDailogOpen(true);
    };

    useImperativeHandle(ref, () => ({
        handleClickOpenDialog(selectedIUnitID, replayHistory) {
            setSelectedIUnitID(selectedIUnitID);
            setReplayHistory(replayHistory);
            handleClickOpen1();
        },
    }));

    return (
        <Dialog
            fullWidth={true}
            maxWidth="md"
            PaperComponent={PaperComponent}
            open={dailogOpen}
            onClose={() => setDailogOpen(false)}
            aria-labelledby="responsive-dialog-title"
        >
            <DialogTitle style={{ cursor: "move" }} id="draggable-dialog-title">
                {t("apiResponseForUnitnumber")}: {selectedIUnitID}
            </DialogTitle>
            <DialogContent dividers>
                {replayHistory
                    .filter((x) => x.unitID === selectedIUnitID)
                    .map((x) => (
                        <div style={{ paddingTop: 6 }}>
                            {t("name")}:{x.unitName}, {t("number")}: {x.unitNumber}, {t("coordinates")}:{" "}
                            {[x.latitude, x.longitude]},{" "}
                            <span style={{ fontWeight: 600 }}>
                                {t("dateTime")} :{" "}
                                {moment(x.messageDateTime).format("MM/DD/YYYY, HH:mm:ss")}{" "}
                            </span>
                            {t("dateTimeWithLocalOffSet")} :{" "}
                            {moment(x.messageDateTime)
                                .add(getLocalOffset())
                                .format("MM/DD/YYYY, HH:mm:ss")}
                            , {t("callID")} : {x.callID}
                        </div>
                    ))}
            </DialogContent>
            <DialogActions>
                <Button
                    autoFocus
                    onClick={() => setDailogOpen(false)}
                    color="primary"
                    variant="contained"
                >
                    {t("cancel")}
                </Button>
            </DialogActions>
        </Dialog>
    );
});

export default InfoDialog;