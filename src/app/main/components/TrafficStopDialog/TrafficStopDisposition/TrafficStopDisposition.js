import React, { forwardRef, useRef, useImperativeHandle, useEffect } from "react";
import Button from "@mui/material/Button";
import { makeStyles } from "@mui/styles";
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from "react-i18next";
import { ButtonGroup } from '@mui/material';
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import { ClearTrafficStopCallWithDisposition, setSelectedClosestLocation } from "../../../store/dispatchCallSlice";
import Loader from "src/app/main/SharedComponents/Loader/Loader";

const fw_50 = {
    fontWeight: '800',
    fontSize: '18px'
}

function TrafficStopDisposition(props) {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const navbarTheme = useSelector(selectNavbarTheme);
    const [callDespositionid, setcallDespositionid] = React.useState("");
    const CallDispositions = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.CallDispositions);
    const CallDispositionSuccess = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.CallDispositionSuccess);
    const trafficStopDispositionLoader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.trafficStopDispositionLoader);

    const handleChange = async (event) => {
        setcallDespositionid(event.currentTarget.value)
        await dispatch(ClearTrafficStopCallWithDisposition({
            "CallID": props.callID,
            "TrafficStopDispositionID": parseInt(event.currentTarget.value),
            "TrafficStopDispositionOtherText": event.currentTarget.name,
        }))
        props.handleClose();
    }

    useEffect(() => {
        if (CallDispositionSuccess) {
            setcallDespositionid("");
            dispatch(setSelectedClosestLocation(null));
        }
    }, [CallDispositionSuccess]);

    return (
        <div style={{ position: 'relative' }}>
            <Loader loading={trafficStopDispositionLoader} />
            <label style={fw_50}>{t("stopCompletion")}</label>
            <ButtonGroup
                className='gap-2 grid grid-cols-6 mt-4 shadow-0'
                size="small"
                color="secondary"
                variant="contained"
                style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px' }} // Grid layout with equal spacing
            >
                {CallDispositions && CallDispositions.map((item, index) => (
                    <Button
                        key={index} className="rounded-2 dialogButtonCls" onClick={handleChange} value={item.id}
                        style={{
                            padding: '8px',
                            textAlign: 'center',
                            backgroundColor: callDespositionid === item.id.toString()
                                ? navbarTheme.palette.primary.main
                                : undefined,
                            color: callDespositionid === item.id.toString()
                                ? navbarTheme.palette.primary.contrastText
                                : undefined,
                            whiteSpace: 'normal',
                            lineHeight: '1.2em',
                            height: '47px',
                        }}
                    >
                        {item.description === 'Arrest/Transport'
                            ? (
                                <>
                                    ARREST<br />TRANSPORT
                                </>
                            )
                            : item.description.toUpperCase()}
                    </Button>
                ))}
            </ButtonGroup>
        </div>
    )
};

export default TrafficStopDisposition;