import React, { forwardRef, useRef, useImperativeHandle, useEffect, useState } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from 'react-i18next';
import VideoCall from '../components/VideoPlayer/VideoCall';
import AgoraRTC from 'agora-rtc-sdk-ng';
import {
    Grid, Card, CardContent, AppBar, Typography, Backdrop, Tabs,
    Tab, ButtonGroup, Button, List, Icon,
} from "@mui/material";
import "./videoCalling.css";
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../SharedComponents/ErrorPage/ErrorPage';

const client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });

const videoCalling = () => {
    const dispatch = useDispatch();
    const { t } = useTranslation('languageConfig');
    const [open, setOpen] = useState(false);

    const handleClickOpen = () => {
        setOpen(true);
    };

    const appId = '43529388e183438a837da2ef1b734053';
    const channel = 'relativitytest4';
    const token = '007eJxTYHCSTFFyy28qXH+/8sT2oKbz96ZFvp/7jWnVg1Jel3ztrGAFBhNjUyNLYwuLVEMLYxNji0QLY/OURKPUNMMkc2MTA1PjdmuftIZARoZMkXVMjAwQCOLzMxSl5iSWZJZlllSWpBaXmDAwAAB01yJc';  // Token can be null for testing purposes
    const uid = null; // Automatically assigns a UID if null

    return (
        <div className="scrollable-video-call">
            {/* <h1>Agora Video Call</h1> */}
            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="VideoCall" />} onReset={() => { }}>
                <VideoCall appId={appId} channel={channel} token={token} uid={uid} />
            </ErrorBoundary>
        </div>
    );
};

export default videoCalling;

