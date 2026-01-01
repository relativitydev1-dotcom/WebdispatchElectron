import React from 'react';
import { IconButton, Icon, Tooltip } from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import TwitterIcon from '@mui/icons-material/Twitter';
import { withStyles } from '@mui/styles';
import Badge from '@mui/material/Badge';
import { isEmptyOrNull } from '../../utils/utils';

const StyledBadge = withStyles((theme) => ({
    badge: {
        right: -8,
        top: 12,
        border: `2px solid ${theme.palette.background.paper}`,
        padding: '0 4px',
    },
}))(Badge);

const CallActionsToolbar = ({
    callDetails,
    selectedCall,
    DispatchUserCurrentStatus,
    user,
    pinnedCall,
    traficStopEditCallClick,
    securityEditCallClick,
    tweetRef,
    dispatch,
    setPinnedCall,
    setUnpinnedCall,
    t
}) => {
    return (
        <>
            {!isEmptyOrNull(callDetails) &&
                <>
                    {!isEmptyOrNull(selectedCall) &&
                        <>
                            {(selectedCall.callType === "TRAFFIC STOP") && DispatchUserCurrentStatus.callID === callDetails.callID &&
                                <IconButton style={{ paddingRight: '18px' }}>
                                    <OpenInNewIcon onClick={() => traficStopEditCallClick()} style={{ float: "right", cursor: "pointer" }}>

                                    </OpenInNewIcon>
                                </IconButton>
                            }
                            {(selectedCall.callType.toLowerCase() === "security check") && DispatchUserCurrentStatus.callID === callDetails.callID &&
                                <IconButton style={{ paddingRight: '18px' }}>
                                    <OpenInNewIcon onClick={() => securityEditCallClick()} style={{ float: "right", cursor: "pointer" }}>
                                    </OpenInNewIcon>
                                </IconButton>
                            }
                        </>
                    }
                    <IconButton style={{ paddingRight: '18px' }}>
                        <StyledBadge badgeContent={selectedCall.policeUnits} color="secondary">
                            <Icon>local_police</Icon>
                        </StyledBadge>
                    </IconButton>
                    <IconButton style={{ paddingRight: '18px' }}>
                        <StyledBadge badgeContent={selectedCall.fireUnits} color="secondary">
                            <Icon> local_fire_department</Icon>
                        </StyledBadge>
                    </IconButton>
                    <IconButton style={{ paddingRight: '18px' }}>
                        <StyledBadge badgeContent={selectedCall.emsUnits} color="secondary">
                            <Icon>local_pharmacy</Icon>
                        </StyledBadge>
                    </IconButton>
                </>
            }
            {user.data.showTwitterIcon &&
                <IconButton aria-label="twitter" color="primary" className="pr-10">
                    {!isEmptyOrNull(callDetails) ?
                        <TwitterIcon style={{ fontSize: 25 }} onClick={() => tweetRef.current.openTweet(callDetails)} />
                        : <TwitterIcon style={{ fontSize: 25 }} onClick={() => tweetRef.current.openTweet([])} />
                    }
                </IconButton>
            }
            {!isEmptyOrNull(selectedCall) && pinnedCall.callID !== selectedCall.callID &&
                <Tooltip title={t("pinCall")} placement="bottom">
                    <IconButton onClick={() => dispatch(setPinnedCall(selectedCall))} className="pr-5">
                        <Icon>push_pin</Icon>
                    </IconButton>
                </Tooltip>
            }
            {!isEmptyOrNull(selectedCall) && pinnedCall.callID === selectedCall.callID &&
                <Tooltip title={t("unpinCall")} placement="bottom">
                    <IconButton onClick={() => dispatch(setUnpinnedCall())} className="pushunpincalls">
                        <Icon>push_pin</Icon>
                    </IconButton>
                </Tooltip>
            }
        </>
    );
};

export default CallActionsToolbar;
