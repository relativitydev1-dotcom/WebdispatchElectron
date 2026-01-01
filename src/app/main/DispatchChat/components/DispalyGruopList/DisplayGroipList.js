import Avatar from '@mui/material/Avatar';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import { makeStyles } from '@mui/styles';
import clsx from 'clsx';
import React, { useEffect, useState } from 'react';
import { styled } from '@mui/material/styles';
import { Box } from '@mui/system';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import StatusIcon from 'src/app/main/DispatchChat/components/StatusIcon';
import { getIcon } from "src/app/main/utils/utils";
import MessageNotification from 'src/app/main/SharedComponents/MessageNotification/MessageNotification';
import { useDispatch, useSelector } from 'react-redux';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from 'src/app/main/SharedComponents/ErrorPage/ErrorPage';

const StyledListItem = styled(ListItem)(({ theme, active }) => ({
    ...(active && {
        backgroundColor: theme.palette.background.paper,
    }),
}));

const fw_80 = {
    fontWeight: '580',
    fontSize: '13px'
}
const fw_8 = {
    fontWeight: '580',
    fontSize: '10px'
}

function getRandomColor() {
    var letters = '0123456789ABCDEF';
    var color = '#';
    for (var i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}

let chatChannelCount = 0
function DisplayGroipList(props) {
    const dispatch = useDispatch();
    const chatNotification = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.chatNotification);
    let data = {}
    data[props.groupUser.userAgency + "-" + props.groupUser.groupName] =
        props.unreadMessage.filter(
            item => item.channel.replace("-Broadcast", "") === props.groupUser.userAgency + "-" + props.groupUser.groupName
        ).length;

    return (
        <StyledListItem
            button
            className="listheight"
        >
            <div className="relative pl-30">
                <div className="absolute right-0 bottom-0 -m-4 z-10">
                </div>

                <Avatar
                    src={getIcon('defaultgroupuser')}
                    alt={props.groupUser.userName}
                    sizes={window.innerWidth < 1612 ? 20 : 10}
                >
                    {props.groupUser.userName}
                </Avatar>
            </div>

            <ListItemText classes={{ root: "min-w-px px-4", primary: "font-medium text-14", secondary: "truncate", }} >
                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                        <span className='whitespace-nowrap font-extrabold pl-8'
                            style={window.innerWidth < 1612 ? fw_8 : fw_80}>
                            {props.groupUser.groupName}
                        </span>
                        <div style={{ 'padding-left': '190px' }}>
                            {Object.keys(data).length !== 0 &&
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="MessageNotification" />} onReset={() => { }}>
                                    <MessageNotification notificationcount={data[props.groupUser.userAgency + "-" + props.groupUser.groupName]}></MessageNotification>
                                </ErrorBoundary>
                            }
                        </div>
                    </Grid>
                </Grid>
            </ListItemText>
        </StyledListItem >
    );
}

export default DisplayGroipList;
