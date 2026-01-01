import Avatar from "@mui/material/Avatar";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import { makeStyles } from "@mui/styles";
import clsx from "clsx";
import StatusIcon from "src/app/main/DispatchChat/components/StatusIcon";
import { styled } from "@mui/material/styles";
import { Box } from '@mui/system';
import { useDispatch, useSelector } from "react-redux";
import React, { useEffect, useState } from "react";
import { createChannel, getIcon, presence } from "src/app/main/utils/utils";
import MessageNotification from "src/app/main/SharedComponents/MessageNotification/MessageNotification";
import ContactAvatar from "./ContactAvatar";
import ErrorPage from '../../../SharedComponents/ErrorPage/ErrorPage';
import { ErrorBoundary } from 'react-error-boundary';

const StyledListItem = styled(ListItem)(({ theme, active }) => ({
    ...(active && {
        backgroundColor: theme.palette.background.paper,
    }),
}));

const fw_80 = {
    fontSize: '13px'
}
const fw_8 = {
    fontSize: '10px'
}

function getRandomColor() {
    var letters = "0123456789ABCDEF";
    var color = "#";
    for (var i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}


function DisplayUserList(props) {
    const [currentRPSUserDetails, setCurrentRPSUserDetails] = useState(JSON.parse(localStorage.getItem('RPSUserDetails')));
    const PlayerLists = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.PlayerList);
    const agencyCode = localStorage.getItem('agencyCode');
    let channel = createChannel(agencyCode, props.users.rpsUserID, currentRPSUserDetails.RPSUserID)
    let data = {}
    data[channel] = props.unreadMessage.filter(item1 => item1.channel === channel).length;
    const userChatStatus = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.userChatStatus);

    return (
        <StyledListItem
            button
            className="listheightUser"
        >
            <div className="relative pt-24 ">
                <div className="absolute right-0 bottom-0 -m-4 z-10 pt-16">
                    <ErrorBoundary
                        FallbackComponent={(props) => <ErrorPage {...props} componentName="ContactAvatar" />} onReset={() => { }}>
                        <ContactAvatar className="absolute right-0 bottom-0 -m-4 z-10 text-80" users={props.users} profilePic={null} contact={presence(props.users.rpsUserID, userChatStatus)} />
                    </ErrorBoundary>
                </div>
            </div>

            <ListItemText
                classes={{ root: "min-w-px px-16", primary: "font-medium whitespace-nowrap text-14 titleResolution", secondary: "truncate", }}
            >
                <span className='whitespace-nowrap pl-8 userlabel'
                    style={window.innerWidth < 1612 ? fw_8 : fw_80}>
                    {props.users.userName}
                </span>
            </ListItemText>

            {Object.keys(data).length !== 0 &&
                props.selectedchannel !== channel &&
                <ErrorBoundary
                    FallbackComponent={(props) => <ErrorPage {...props} componentName="MessageNotification" />} onReset={() => { }}>
                    <MessageNotification notificationcount={data[channel]}></MessageNotification>
                </ErrorBoundary>
            }

        </StyledListItem>
    );
}

export default DisplayUserList;




