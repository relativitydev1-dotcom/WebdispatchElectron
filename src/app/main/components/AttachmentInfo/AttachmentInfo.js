import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import 'leaflet/dist/leaflet.css';
import moment from 'moment';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import DownloadIcon from '@mui/icons-material/Download';
import { Tooltip, IconButton, Switch } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { DownLoadAttachmentByChildIdFileId, dispatchLoader, dispatchLoaderFalse } from '../../store/dispatchCallSlice';
import { save } from 'save-file'
import axios from 'axios';
import { decrypt } from 'src/app/security';
import { ErrorBoundary } from 'react-error-boundary';
import ViewAttachmentsDlg from '../../Dailog/ViewAttachmentsDlg';
import ErrorPage from '../../SharedComponents/ErrorPage/ErrorPage';

const fw_8 = {
    fontWeight: '600',
    fontSize: '13px'
};

function AttachmentInfo(props) {
    const dispatch = useDispatch()
    const [preview, setPreview] = React.useState(null)
    const { t } = useTranslation('languageConfig');
    const rows = [
        { label: 'Name', sort: true },
        { label: 'Description', sort: true },
        { label: 'CreatedDate', sort: true },
        { label: 'Action', sort: true },
    ];
    const imageRef = useRef();

    const handleClickDownload = async (data) => {
        dispatch(dispatchLoader())
        const response = await axios.get(`dispatch/api/dispatch/DownLoadAttachment/${data.childIDFileID}`)
        response.data = JSON.parse(decrypt(response.data));
        dispatch(dispatchLoaderFalse())
        await save(response.data.imageBlob, data.attachFileName)

    }

    const handleviewImage = async (data) => {
        dispatch(dispatchLoader())
        const response = await axios.get(`dispatch/api/dispatch/DownLoadAttachment/${data.childIDFileID}`)
        response.data = JSON.parse(decrypt(response.data));
        dispatch(dispatchLoaderFalse())
        const extension = data.attachFileName.split('.').pop().toLowerCase()
        imageRef.current.openViewImageDialog(response.data.imageBlob, data.attachFileName, extension)
    }


    return <div>
        <Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
            <CardContent>
                <TableContainer component={Paper}>
                    <Table size="small" aria-label="a dense table">
                        <TableHead>
                            <TableRow>
                                {rows.map((row) => (
                                    <TableCell>{t(row.label)}</TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {props.value.map((row) => (
                                <TableRow key={row.callID}>
                                    <Tooltip title="View File">
                                        <TableCell component="th" scope="row" onClick={() => handleviewImage(row)}>
                                            {row.attachFileName}
                                        </TableCell>
                                    </Tooltip>
                                    <TableCell>{row.attachDesc}</TableCell>
                                    <TableCell>{row.createdDate !== ""
                                        ? (
                                            <span style={fw_8}>
                                                {moment(new Date(row.createdDate)).format('MM/DD/YYYY, HH:mm:ss')}
                                            </span>
                                        )
                                        : <span style={fw_8}>{row.createdDate} </span>
                                    }</TableCell>
                                    <TableCell>
                                        <Tooltip title="Download file">
                                            <IconButton
                                                aria-label="Delete"
                                                color="primary"
                                                onClick={() => handleClickDownload(row)}
                                                size="large">
                                                <DownloadIcon />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>


                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </CardContent>
        </Card>
        <ErrorBoundary
            FallbackComponent={(props) => <ErrorPage {...props} componentName="ViewAttachmentsDlg" />}
            onReset={() => { }}>
            <ViewAttachmentsDlg ref={imageRef} />
        </ErrorBoundary>
    </div>
}

export default AttachmentInfo;