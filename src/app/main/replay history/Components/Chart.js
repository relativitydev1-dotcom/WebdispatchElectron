import { Grid } from "@mui/material";
import Chart from "react-apexcharts";
import { useTranslation } from "react-i18next";

function MapChart(props) {
    const { t } = useTranslation("languageConfig");

    return (
        <>
            <p className="maxSpeed">
                {t("maxSpeed")}:{" "}
                <span
                    className="text-18 mx-6 font-bold logo-text"
                    color="inherit"
                >
                    {props.maxSpeed}
                </span>
            </p>
            <Grid container>
                <div className="line" style={{ width: "100%", color: "inherit" }}>
                    <Chart
                        options={props.lineChartData.options}
                        series={props.lineChartData.series}
                        type="line"
                        width="100%"
                        height={120}
                    />
                </div>
            </Grid>
        </>
    )
}

export default MapChart;