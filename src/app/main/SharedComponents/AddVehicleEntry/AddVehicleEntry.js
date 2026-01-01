import React, { useState } from "react";
import FormControl from '@mui/material/FormControl';
import { AppBar, Tab, Tabs } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import { setNCICTrafficStopSearch } from "../../store/personSlice";
import { clearVehicleDetails } from "../../store/vehicleSlice";
import AddVehicleManual from "./AddVehicleManual";
import AddNCICVehicle from "./AddNCICVehicle";
import { useTranslation } from "react-i18next";
import AddVehicleByVIN from "./AddVehicleByVIN";
import Loader from "../Loader/Loader";

const AddVehicleEntry = (props) => {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const { isManualEntry, isNcic, isVIN, saveVehicle, editVehicleData } = props;
    const [selectedTab, setSelectedTab] = useState(isManualEntry ? 0 : isNcic ? 1 : isVIN ? 2 : null);

    const navbarTheme = useSelector(selectNavbarTheme);

    const tab_css = {
        backgroundColor: navbarTheme.palette.secondary.main,
        color: navbarTheme.palette.primary.contrastText
    };

    const handleClose = () => {
        props.cancelCall();
        dispatch(setNCICTrafficStopSearch(null));
        dispatch(clearVehicleDetails());
    };

    const handleTabChange = (event, newValue) => {
        setSelectedTab(newValue);
    };

    const shouldShowTabs =
        (isManualEntry ? 1 : 0) +
        (isNcic ? 1 : 0) +
        (isVIN ? 1 : 0) >= 2;

    return (
        <div style={{ position: 'relative' }}>
            <FormControl style={{ display: "flex", justifyContent: "left" }} >
                {shouldShowTabs && (
                    <AppBar position="static">
                        <Tabs
                            style={tab_css}
                            value={selectedTab}
                            onChange={handleTabChange}
                            variant="standard"
                            scrollButtons="auto"
                            aria-label="scrollable auto tabs exampleTab"
                            id="locationTab"
                            className="locationTab"
                            indicatorColor="primary"
                            textColor="primary"
                        >
                            {isManualEntry && <Tab style={{ color: navbarTheme.palette.primary.contrastText, fontSize: '16px' }}  {...a11yProps(0)} label={t("manual")} />}
                            {isNcic && <Tab style={{ color: navbarTheme.palette.primary.contrastText, fontSize: '16px' }} {...a11yProps(1)} label={t("ncic")} />}
                            {/* {isVIN && <Tab style={{ color: navbarTheme.palette.primary.contrastText, fontSize: '16px' }} {...a11yProps(2)} label={t("SCAN VIN")} />} */}
                        </Tabs>
                    </AppBar>
                )}
            </FormControl>

            {selectedTab === 0 && isManualEntry && <AddVehicleManual handleClose={handleClose} editVehicleData={editVehicleData} />}
            {selectedTab === 1 && isNcic && <AddNCICVehicle handleClose={handleClose} handleTabChange={setSelectedTab} saveVehicle={saveVehicle} />}
            {/* {selectedTab === 2 && isVIN && <AddVehicleByVIN handleClose={handleClose} />} */}
        </div>
    );
};

function a11yProps(index) {
    return {
        id: `scrollable-auto-tab-${index}`,
        "aria-controls": `scrollable-auto-tabpanel-${index}`,
    };
}

export default AddVehicleEntry;