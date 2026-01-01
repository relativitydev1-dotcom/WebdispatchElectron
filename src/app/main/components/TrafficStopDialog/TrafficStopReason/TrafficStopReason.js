import React, { forwardRef, useRef, useImperativeHandle, useEffect } from "react";
import Button from "@mui/material/Button";
import { makeStyles } from "@mui/styles";
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from "react-i18next";
import { Backdrop, ButtonGroup, TextField } from '@mui/material';
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import { SaveTrafficStopReasonForCall } from "src/app/main/store/dispatchCallSlice";
import Loader from "src/app/main/SharedComponents/Loader/Loader";

const useStyles = makeStyles((theme) => ({
    formControl: {
        minWidth: 120,
        width: "100%",
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
    paperHeight: {
        height: 230, // Set the height of options here
    },
    backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
}));

const fw_50 = {
    fontWeight: '800',
    fontSize: '18px'
}

function TrafficStopReason(props) {
    const { t } = useTranslation('languageConfig');
    const classes = useStyles();
    const dispatch = useDispatch();
    const navbarTheme = useSelector(selectNavbarTheme);
    const [trafficStopReasonid, setTrafficStopReasonId] = React.useState(props.probableCauseID.toString());
    const TrafficStopReasons = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.TrafficStopReasons);
    const trafficStopReasonLoader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.trafficStopReasonLoader);

    const handleChange = (event) => {
        setTrafficStopReasonId(event.currentTarget.value);
        dispatch(SaveTrafficStopReasonForCall({
            "CallID": props.callID,
            "TrafficStopProbableCauseID": parseInt(event.currentTarget.value),
            "ProbableCauseOtherReason": event.currentTarget.name,
            "VehicleSearched": 0,
            "SearchResultNote": ""
        }));
        props.setShowCancel(false);
    }

    return (
        <div style={{ position: 'relative' }}>
            <Loader loading={trafficStopReasonLoader} />
            <label style={fw_50}>{t("trafficStopReasons")}</label>
            <ButtonGroup
                className='gap-2 grid grid-cols-6 mt-4 shadow-0'
                size="small"
                color="secondary"
                variant="contained"
                style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px' }} // Grid layout with equal spacing
            >
                {TrafficStopReasons && TrafficStopReasons.map((item, index) => (
                    <Button
                        key={index} className="rounded-2 dialogButtonCls" onClick={handleChange} name={item.description} value={item.id}
                        style={{
                            padding: '8px',
                            textAlign: 'center',
                            backgroundColor: trafficStopReasonid === item.id.toString()
                                ? navbarTheme.palette.primary.main
                                : undefined,
                            color: trafficStopReasonid === item.id.toString()
                                ? navbarTheme.palette.primary.contrastText
                                : undefined,
                            whiteSpace: 'normal',
                            lineHeight: '1.2em',
                            height: '47px',
                        }}
                    >
                        {item.description.toUpperCase()}
                    </Button>
                ))}
            </ButtonGroup>
        </div>

    )
};

export default TrafficStopReason;
