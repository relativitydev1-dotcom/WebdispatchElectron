import React, { useEffect, } from "react";
import { useTranslation } from "react-i18next";
import Box from '@mui/material/Box';
import NCICDisplayInfo from "../../NCICComponent/NCICDisplayInfo";

const fw_9 = {
    fontWeight: '900',
    fontSize: '14px',
    paddingBottom: "10px"
};

function NCICParsedResult(props) {
    const { t } = useTranslation('languageConfig');
    const vinSearchData = props.vinSearchData;

    return (
        <div>
            {vinSearchData !== undefined &&
                <Box component="fieldset" sx={{ border: '1px solid #ccc', padding: 2, paddingLeft: 5, borderRadius: '5px' }}>
                    <legend style={{ padding: '0 10px', fontSize: '1.3rem' }}>{t("parsedResponse")}</legend>
                    <div style={{ paddingBottom: "40px" }}>
                        <label style={fw_9}>VEHICLE INFORMATION</label>
                        <NCICDisplayInfo data={vinSearchData.vehicle} />
                    </div>

                    <div style={{ paddingBottom: "40px" }}>
                        <label style={fw_9}>OWNER INFORMATION</label>
                        <NCICDisplayInfo data={vinSearchData.owner} />
                    </div>

                    <div style={{ paddingBottom: "40px" }}>
                        <label style={fw_9}>INSURANCE INFORMATION</label>
                        <NCICDisplayInfo data={vinSearchData.insurance} />
                    </div>

                    <div style={{ paddingBottom: "40px" }}>
                        <label style={fw_9}>LIEN INFORMATIONN</label>
                        <NCICDisplayInfo data={vinSearchData.lien} />
                    </div>
                </Box>
            }
        </div >
    );
};

export default NCICParsedResult;