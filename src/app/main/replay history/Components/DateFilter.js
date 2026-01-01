import {
    Grid, Card, CardContent, AppBar, Typography, FormControlLabel, Switch, Dialog, DialogTitle,
    DialogContent, DialogActions, Backdrop,
} from "@mui/material";
import withStyles from "@mui/styles/withStyles";
import { DateTimePicker } from '@mui/x-date-pickers';
import IconButton from "@mui/material/IconButton";
import SearchIcon from "@mui/icons-material/Search";
import { green, purple, blue } from "@mui/material/colors";
import { useTranslation } from "react-i18next";
import Icon from "@mui/material/Icon";
import Tooltip from "@mui/material/Tooltip";
import TextField from "@mui/material/TextField";

const GreenButton = withStyles((theme) => ({
    root: {
        color: theme.palette.getContrastText(purple[500]),
        backgroundColor: green[600],
        height: "30px",
        width: "30px",
        // margin: "auto",
        marginLeft: "5px",
        marginTop: "26px",

        "&:hover": {
            backgroundColor: green[700],
        },
    },
}))(IconButton);

function DateFilter(props) {
    const { t } = useTranslation("languageConfig");

    return (
        <>
            <Card className="w-full">
                <CardContent style={{ paddingBottom: "12px", marginTop: "10px" }}>
                    <Grid className="flex">

                        <Grid item xs={12} sm={3} md={5} lg={5} xl={5} className="display-contents">
                            <DateTimePicker
                                label={t("fromDate")}
                                renderInput={(params) => (
                                    <TextField {...params} sx={{ mt: 2, mr: 1 }} />
                                )}
                                className="mr-10 customDTPicker"
                                size="small"
                                autoOk={true}
                                inputVariant="standard"
                                format="MM/dd/yyyy HH:mm"
                                margin="normal"
                                id="date-time-picker-inline"
                                value={props.selectedFromDate}
                                variant="inline"
                                onChange={props.handleFromDateChange}
                                KeyboardButtonProps={{
                                    "aria-label": "change date",
                                }}
                                ampm={false}
                            />
                        </Grid>

                        <Grid item xs={12} sm={3} md={5} lg={5} xl={5} className="display-contents pl-8" >
                            <DateTimePicker
                                className=" m-0 w-12 customDTPicker"
                                autoOk={true}
                                size="small"
                                inputVariant="standard"
                                format="MM/dd/yyyy HH:mm"
                                margin="normal"
                                id="date-picker-inline"
                                ampm={false}
                                value={props.selectedToDate}
                                onChange={props.handleToDateChange}
                                KeyboardButtonProps={{
                                    "aria-label": "change date",
                                }}
                                label={t("toDate")}
                                renderInput={(params) => (
                                    <TextField {...params} sx={{ mt: 2 }} />
                                )}
                            />
                        </Grid>

                        <Tooltip title="Search" placement="top">
                            <GreenButton
                                onClick={() => props.handleSearchClick(props.value)}
                                size="small"
                                variant="contained"
                                color="primary"
                                className="primary"
                            >
                                <SearchIcon />
                            </GreenButton>
                        </Tooltip>
                        <Tooltip title="Reset" placement="top">
                            <GreenButton
                                onClick={() => props.resetClick()}
                                size="small"
                                variant="contained"
                                color="primary"
                                className="primary"
                            >
                                <Icon>cached</Icon>
                            </GreenButton>
                        </Tooltip>
                    </Grid>
                </CardContent>
            </Card></>
    );
}

export default DateFilter;