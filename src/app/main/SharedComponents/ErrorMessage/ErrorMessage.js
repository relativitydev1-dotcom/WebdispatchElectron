import { useDispatch, useSelector } from 'react-redux';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import "./ErrorMessage.css"

function ErrorMessage({ message }) {

    const dispatch = useDispatch();

    return (
        <div>
            <p className="errorMessage">{message}</p>
        </div>
    );
}

export default ErrorMessage;
