import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import ImageListItem from '@mui/material/ImageListItem';
import "./ChatImgaeDisplay.css"
import ViewImageDialog from "src/app/main/Dailog/ViewImageDialog";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";

const itemstyle = {
    hidden: { opacity: 0, y: 40 },
    show: { opacity: 1, y: 0 },
};

function ChatImgaeDisplay(props) {
    const imageRef = useRef();
    return (
        <>
            <ImageListItem
                component={motion.div}
                variants={itemstyle}
                className="w-full rounded-16 shadow overflow-hidden"
                style={{ height: '100px', width: '150px' }}
            >
                {props.item.attachmentType === "image" && <img src={props.item.attachmentUrl} width="10" height="10" onClick={() => imageRef.current.openCitation(props.item.attachmentUrl, props.item.attachmentType, "", "")}></img>}
            </ImageListItem>
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="ViewImageDialog" />} onReset={() => { }}>
                <ViewImageDialog ref={imageRef} />
            </ErrorBoundary>
        </>
    );
}

export default ChatImgaeDisplay;
