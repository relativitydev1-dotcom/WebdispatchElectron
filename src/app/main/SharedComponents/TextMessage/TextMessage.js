import { useDispatch, useSelector } from 'react-redux';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import "./TextMessage.css"

function TextMessage({ message }) {

    const dispatch = useDispatch();

    return (
        <div>
            <p className="textMessage">{message}</p>
        </div>
    );
}

export default TextMessage;
