import Tooltip from '@mui/material/Tooltip';
import clsx from 'clsx';
import { useEffect, useLayoutEffect, useState } from 'react';
import IconButton from '@mui/material/IconButton';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { memo, useRef } from 'react';
import Alert from 'src/app/main/Dailog/Alert';

const CallAlertButton = (props) => {


    const callAlertRef = useRef();

    function callAlertClick() {
        callAlertRef.current.handleClickOpen()
    }

    return (
        <>
            <Tooltip title="Alert Calls" placement="bottom">
                <IconButton
                    onClick={callAlertClick}
                    className={clsx('w-40 h-40', props.className)}
                    size="large"
                >
                    <FuseSvgIcon>material-outline:details</FuseSvgIcon>
                </IconButton>
            </Tooltip>
            <Alert ref={callAlertRef} />
        </>
    );
};

export default CallAlertButton;
