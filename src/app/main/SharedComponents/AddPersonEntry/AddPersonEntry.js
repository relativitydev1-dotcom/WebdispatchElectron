import React, { useState } from "react";
import FormControl from '@mui/material/FormControl';
import { AppBar, Tab, Tabs } from "@mui/material";
import AddPersonByDL from './AddPersonByDL'
import AddNCICPerson from "./AddNCICPerson";
import { useDispatch, useSelector } from "react-redux";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import { clearPersonDetails, setNCICTrafficStopSearch } from "../../store/personSlice";
import AddManualPerson from "./AddManualPerson";
import { useTranslation } from "react-i18next";

const AddPersonEntry = (props) => {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const { isManualEntry, isNcic, isDrivingLicense } = props;
    const [selectedTab, setSelectedTab] = useState(isManualEntry ? 0 : isNcic ? 1 : isDrivingLicense ? 2 : null);
    
    const navbarTheme = useSelector(selectNavbarTheme);

    const tab_css = {
        backgroundColor: navbarTheme.palette.secondary.main,
        color: navbarTheme.palette.primary.contrastText
    };

    const handleClose = () => {
        props.cancelCall();
        dispatch(setNCICTrafficStopSearch(null));
        dispatch(clearPersonDetails());
    };

    const handleTabChange = (event, newValue) => {
        setSelectedTab(newValue);
    };

    const shouldShowTabs =
        (isManualEntry ? 1 : 0) +
        (isNcic ? 1 : 0) +
        (isDrivingLicense ? 1 : 0) >= 2;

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
                            {isManualEntry && <Tab style={{ color: navbarTheme.palette.primary.contrastText, fontSize: '16px' }} {...a11yProps(0)} label={t("manual")} />}
                            {isNcic && <Tab style={{ color: navbarTheme.palette.primary.contrastText, fontSize: '16px' }} {...a11yProps(1)} label={t("ncic")} />}
                            {/* {isDrivingLicense && <Tab style={{ color: navbarTheme.palette.primary.contrastText, fontSize: '16px' }} {...a11yProps(2)} label={t("SCAN DL")} />} */}
                        </Tabs>
                    </AppBar>
                )}
            </FormControl>

            {selectedTab === 0 && isManualEntry && <AddManualPerson handleClose={handleClose} />}
            {selectedTab === 1 && isNcic && <AddNCICPerson handleClose={handleClose} handleTabChange={setSelectedTab} />}
            {/* {selectedTab === 2 && isDrivingLicense && <AddPersonByDL handleClose={handleClose} />} */}
        </div>
    );
};

function a11yProps(index) {
    return {
        id: `scrollable-auto-tab-${index}`,
        "aria-controls": `scrollable-auto-tabpanel-${index}`,
    };
}

export default AddPersonEntry;