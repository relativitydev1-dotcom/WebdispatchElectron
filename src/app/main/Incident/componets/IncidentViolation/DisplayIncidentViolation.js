import { Grid } from "@mui/material";
import { checkValueEmptyOrNull } from "src/app/main/utils/utils";
import { useTranslation } from "react-i18next";

export default function DisplayIncidentViolation(props) {
    const { t } = useTranslation("languageConfig");
    const isPdfView = props?.isPdfView ?? false;
    const element = props?.element ?? null;

    return (
        // Check for PDF view Also
        <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ fontSize: '1.15rem', padding: isPdfView ? '0px 10px 15px' : '0px' }} key={props.index}>
            {/* Title & Statute */}
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
                <br />
                <span className={isPdfView ? "text-14 font-semibold uppercase-text" : "callType"}>
                    {`${checkValueEmptyOrNull(element?.title)} - ${checkValueEmptyOrNull(element?.statute)}`}
                </span>
                <hr style={{ border: '1px solid #00000063', marginTop: isPdfView ? "25px" : "0px" }} />
                <br />
            </Grid>

            {/* Details Section */}
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ display: 'flex' }}>

                {/* Left Section */}
                <Grid item xs={isPdfView ? 4 : 8} sm={isPdfView ? 4 : 8} md={isPdfView ? 4 : 8} lg={isPdfView ? 4 : 8} xl={isPdfView ? 4 : 8} style={{ width: "600px" }}>
                    <span className={isPdfView ? "callCaller text-11" : "callCaller"}>
                        {`${checkValueEmptyOrNull(element?.displayName)} `}
                    </span>
                    <br />
                    <span className={isPdfView ? "callCaller text-11" : "bold"}>
                        {`${t("NIBRS")} -`}
                    </span>
                    <span className={isPdfView ? "callCaller text-11" : "callCaller"}>
                        {`${checkValueEmptyOrNull(element?.data?.nibrs)}: ${checkValueEmptyOrNull(element?.data?.nibrsDescription)}`}
                    </span>
                </Grid>

                {/* Right Section */}
                <Grid item xs={12} sm={isPdfView ? 7 : 4} md={isPdfView ? 7 : 4} lg={isPdfView ? 7 : 4} xl={isPdfView ? 7 : 4} style={{ padding: '0px 0px 0px 30px' }}>
                    <span className={isPdfView ? "callCaller text-11" : "callCaller"}>
                        {`${t("counts")} - ${checkValueEmptyOrNull(element?.data?.count) ? element?.data?.count : 0}`}
                    </span>
                    <br />
                    {
                        element?.data?.attemtedOrCompleted && (
                            <>
                                <span className={isPdfView ? "callCaller text-11" : "callCaller"}>
                                    {`${checkValueEmptyOrNull(element?.data?.attemtedOrCompleted)}`}
                                </span>
                                <br />
                            </>
                        )
                    }
                    <span className={isPdfView ? "callCaller text-11" : "callCaller"}>
                        {`${checkValueEmptyOrNull(element?.data?.misdOrFelony)}`}
                    </span>
                </Grid>
            </Grid>
            <br />
        </Grid>
    );
}