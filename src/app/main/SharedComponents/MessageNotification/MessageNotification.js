import Icon from "@mui/material/Icon";
import clsx from "clsx";
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import MessageIcon from '@mui/icons-material/Message';
import Badge from '@mui/material/Badge';
import MailIcon from '@mui/icons-material/Mail';
import IconButton from '@mui/material/IconButton';


function MessageNotification(props) {
    debugger;
    const dispatch = useDispatch();

    return (
        <div>
            {
                props.notificationcount > 0 && <Badge badgeContent={props.notificationcount} color="secondary" >
                    <MessageIcon />
                </Badge>
            }
        </div>
    );
}

export default MessageNotification;

