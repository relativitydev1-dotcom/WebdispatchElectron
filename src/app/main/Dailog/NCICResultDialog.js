import React, { forwardRef, useRef, useImperativeHandle, useEffect, } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import { useTranslation } from "react-i18next";
import Icon from "@mui/material/Icon";
import "./dialogStyle.css";
import { useDispatch, useSelector } from 'react-redux';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import { createSearchType } from "../utils/utils";
import { UpdateNcicIsViewFlag } from "../store/personSlice";
import Box from '@mui/material/Box';
import NCICDisplayInfo from '../components/NCICComponent/NCICDisplayInfo'

const fw_9 = {
    fontWeight: '900',
    fontSize: '14px',
    paddingBottom: "10px"
};

const fw_7 = {
    fontWeight: '500',
    fontSize: '13px'
};

const fw_8 = {
    fontWeight: '800',
    fontSize: '14px',
};

const NCICResultDialog = forwardRef((props, ref) => {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const [open, setOpen] = React.useState(false);
    const [data, setData] = React.useState([]);
    const [parseData, setParseData] = React.useState(null);
    const [image, setImageData] = React.useState(null);
    const agencyCode = localStorage.getItem("agencyCode");
    const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
    const rawResponseRef = useRef(null);

    const NCICSearchResultData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.NCICSearchResultData);

    const handleClickOpen = () => {
        setOpen(true);
    };

    useEffect(() => {
        setImageData(null);
        if (NCICSearchResultData !== null && open === true) {
            setData(NCICSearchResultData);
            if (NCICSearchResultData.parsedResponse !== undefined) {
                setParseData(NCICSearchResultData.parsedResponse);
            }
            switch (NCICSearchResultData.searchType) {
                case 'PersonSearchByDL':
                    if (NCICSearchResultData.data !== undefined) {
                        const getImageString = NCICSearchResultData.data.NCICMessageResponse.split("IMR/")
                        if (getImageString.length > 1) {
                            const regex = /\s*\*{5} END OF RECORD \*{5}\s*\* \* \* END \* \* \*\s*/;
                            const filteredImageString = getImageString[1].split(regex);

                            if (filteredImageString.length > 0) {
                                const base64Image = filteredImageString[0].trim(); // Trim to remove any unexpected spaces
                                validateImage(base64Image);
                            }
                        }
                    }
                    break;
                case 'PersonSearchByName':
                    if (NCICSearchResultData.data !== undefined) {
                        const getImageString = NCICSearchResultData.data.NCICMessageResponse.split("IMR/")
                        if (getImageString.length > 1) {
                            const regex = /\s*\*{5} END OF RECORD \*{5}\s*\* \* \* END \* \* \*\s*/;
                            const filteredImageString = getImageString[1].split(regex);

                            if (filteredImageString.length > 0) {
                                const base64Image = filteredImageString[0].trim(); // Trim to remove any unexpected spaces
                                validateImage(base64Image);
                            }
                        }
                    }
                    break;
                default:
                    break;
            }
            const rpsId = currentRPSUserDetails === null ? "0" : currentRPSUserDetails.RPSUserID;
            dispatch(UpdateNcicIsViewFlag(data.messageID, agencyCode, rpsId));
        }
    }, [NCICSearchResultData]);

    useImperativeHandle(ref, () => ({
        openNCICResult(data) {
            setData(data);
            if (data.parsedResponse !== undefined) {
                setParseData(data.parsedResponse);
            }
            setImageData(null);
            switch (data.searchType) {
                case 'PersonSearchByDL':
                    if (data.data !== undefined) {
                        debugger
                        const getImageString = data.data.NCICMessageResponse.split("IMR/");
                        if (getImageString.length > 1) {
                            const regex = /\s*\*{5} END OF RECORD \*{5}\s*\* \* \* END \* \* \*\s*/;
                            const filteredImageString = getImageString[1].split(regex);

                            if (filteredImageString.length > 0) {
                                const base64Image = filteredImageString[0].trim(); // Trim to remove any unexpected spaces
                                validateImage(base64Image);
                            }
                        }
                    }
                    break;
                case 'PersonSearchByName':
                    if (data.data !== undefined) {
                        const getImageString = data.data.NCICMessageResponse.split("IMR/")
                        if (getImageString.length > 1) {
                            const regex = /\s*\*{5} END OF RECORD \*{5}\s*\* \* \* END \* \* \*\s*/;
                            const filteredImageString = getImageString[1].split(regex);

                            if (filteredImageString.length > 0) {
                                const base64Image = filteredImageString[0].trim(); // Trim to remove any unexpected spaces
                                validateImage(base64Image);
                            }
                        }
                    }
                    break;
                default:
                    break;
            }
            const rpsId = currentRPSUserDetails === null ? "0" : currentRPSUserDetails.RPSUserID;
            dispatch(UpdateNcicIsViewFlag(data.messageID, agencyCode, rpsId));
            handleClickOpen();
        },
    }));

    const handleClose = () => {
        setOpen(false);
    };

    const validateImage = (base64) => {
        debugger;
        const img = new Image();
        img.src = `data:image/png;base64, ${base64}`;
        img.onload = () => {
            setImageData(base64);
        };
    };

    useEffect(() => {
        if (rawResponseRef.current) {
            rawResponseRef.current.scrollTop = 0; // Reset scroll position to top
        }
    }, []);

    return (
        <div>
            <Dialog
                fullWidth={true}
                maxWidth="xl"
                open={open}
                onClose={handleClose}
                aria-labelledby="responsive-dialog-title"
            >
                <div className="flex flex-row-reverse justify-between">
                    <IconButton
                        onClick={handleClose}
                        aria-label="show more"
                    >
                        <Icon>close</Icon>
                    </IconButton>
                    <DialogTitle id="responsive-dialog-title">
                        {t("ncicResult")}
                    </DialogTitle>
                </div>
                <DialogContent dividers>
                    <Card className="cursor-pointer mx-3 my-8 drop-shadow-sm">
                        <CardContent>
                            <Grid container>
                                <Grid container spacing={1} >
                                    <Grid item xs={6} className='' style={{ paddingBottom: "19px" }}>
                                        <Grid item style={{ fontSize: '1.15rem', padding: '0px' }}>
                                            <span className="NCICCallType"><b>{t("searchString")}:</b> {data?.searchString}</span>
                                        </Grid>
                                        <Grid item style={{ fontSize: '1.15rem', padding: '0px' }}>
                                            <span className='NCICCallAddress'><b>{t("messageId")}:</b> {data.messageID}</span>

                                        </Grid>
                                        <Grid item style={{ padding: '0px' }}>
                                            <span className='NCICCallAddress'><b>{t("searchType")}:</b> {createSearchType(data.searchType)} </span>
                                        </Grid>
                                        <Grid item style={{ padding: '0px' }}>
                                            <span className='NCICCallAddress'><b>{t("searchResponse")}:</b> </span>
                                            <br></br>
                                        </Grid>
                                    </Grid>

                                    {image !== null &&
                                        <Grid item xs={6} className='' style={{ paddingBottom: "19px" }}>
                                            <Grid item style={{ fontSize: '1.15rem', padding: '0px' }}>
                                                <span className='NCICCallAddress'>
                                                    <img
                                                        src={`data:image/png;base64, ${image}`}
                                                        className="NCICImage2"></img>
                                                </span>
                                            </Grid>
                                        </Grid>
                                    }
                                </Grid>

                                {parseData !== null && parseData !== undefined &&
                                    <Grid container spacing={2} style={{ width: '100%' }}>
                                        <Grid item xs={6} sm={6} md={6} lg={6} xl={6}>
                                            <legend style={{ padding: '0 10px', fontSize: '1.3rem' }}>{t("parsedResponse")}</legend>
                                            {
                                                Array.isArray(parseData) ?
                                                    <>
                                                        {parseData?.map((response, index) => (
                                                            <>
                                                                {response !== null &&
                                                                    <>
                                                                        {/* Boat Parsing UI */}
                                                                        {response.boats !== undefined && response.boats.length > 0 &&
                                                                            <Box
                                                                                sx={{
                                                                                    border: "1px solid #ccc",
                                                                                    borderRadius: "8px",
                                                                                    padding: "16px",
                                                                                    overflowY: "auto",
                                                                                    boxSizing: "border-box",
                                                                                }} >
                                                                                <div style={{ paddingBottom: "15px", overflow: "auto" }}>
                                                                                    {response.boats.map((item, index) => (
                                                                                        <>
                                                                                            <label style={fw_9}>{item.type} :</label>
                                                                                            <Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
                                                                                                {item.fields.map((x, index) => (
                                                                                                    <Grid item xs={6} style={fw_8} key={index}>
                                                                                                        {x.title}: <span style={fw_7}>{x.value}</span>
                                                                                                    </Grid>
                                                                                                ))}
                                                                                            </Grid>
                                                                                            <br />
                                                                                        </>
                                                                                    ))}
                                                                                </div>
                                                                            </Box>
                                                                        }

                                                                        {/* Article Parsing UI */}
                                                                        {response.articles !== undefined && response.articles.length > 0 &&
                                                                            <Box
                                                                                sx={{
                                                                                    border: "1px solid #ccc",
                                                                                    borderRadius: "8px",
                                                                                    padding: "16px",
                                                                                    overflowY: "auto",
                                                                                    boxSizing: "border-box",
                                                                                }} >
                                                                                <div style={{ paddingBottom: "15px", overflow: "auto" }}>
                                                                                    {response.articles.map((item, index) => (
                                                                                        <>
                                                                                            <label style={fw_9}>{item.type} :</label>
                                                                                            <Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
                                                                                                {item.fields.map((x, index) => (
                                                                                                    <Grid item xs={6} style={fw_8} key={index}>
                                                                                                        {x.title}: <span style={fw_7}>{x.value}</span>
                                                                                                    </Grid>
                                                                                                ))}
                                                                                            </Grid>
                                                                                            <br />
                                                                                        </>
                                                                                    ))}
                                                                                </div>
                                                                            </Box>
                                                                        }

                                                                        {/* Gun Parsing UI */}
                                                                        {response.guns !== undefined && response.guns.length > 0 &&
                                                                            <Box
                                                                                sx={{
                                                                                    border: "1px solid #ccc",
                                                                                    borderRadius: "8px",
                                                                                    padding: "16px",
                                                                                    overflowY: "auto",
                                                                                    boxSizing: "border-box",
                                                                                }} >
                                                                                <div style={{ paddingBottom: "15px", overflow: "auto" }}>
                                                                                    {response.guns.map((item, index) => (
                                                                                        <>
                                                                                            <label style={fw_9}>{item.type} :</label>
                                                                                            <Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
                                                                                                {item.fields.map((x, index) => (
                                                                                                    <Grid item xs={6} style={fw_8} key={index}>
                                                                                                        {x.title}: <span style={fw_7}>{x.value}</span>
                                                                                                    </Grid>
                                                                                                ))}
                                                                                            </Grid>
                                                                                            <br />
                                                                                        </>
                                                                                    ))}
                                                                                </div>
                                                                            </Box>
                                                                        }

                                                                        {/* Person Parsing UI */}
                                                                        {response.persons !== undefined && response.persons.length > 0 &&
                                                                            <Box
                                                                                sx={{
                                                                                    border: "1px solid #ccc",
                                                                                    borderRadius: "8px",
                                                                                    padding: "16px",
                                                                                    overflowY: "auto",
                                                                                    boxSizing: "border-box",
                                                                                }} >
                                                                                <div style={{ paddingBottom: "10px", overflow: "auto" }}>
                                                                                    {response.persons.map((item, index) => (
                                                                                        <>
                                                                                            <label style={fw_9}>{item.type} :</label>
                                                                                            <Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
                                                                                                {item.fields.map((x, index) => (
                                                                                                    <Grid item xs={6} style={fw_8} key={index}>
                                                                                                        {x.title}: <span style={fw_7}>{x.value}</span>
                                                                                                    </Grid>
                                                                                                ))}
                                                                                            </Grid>
                                                                                            <br />
                                                                                        </>
                                                                                    ))}
                                                                                </div>
                                                                            </Box>
                                                                        }

                                                                        {/* Vehicle Parsing UI */}
                                                                        {response.vehicles !== undefined && response.vehicles.length > 0 &&
                                                                            <Box
                                                                                sx={{
                                                                                    border: "1px solid #ccc",
                                                                                    borderRadius: "8px",
                                                                                    padding: "16px",
                                                                                    overflowY: "auto",
                                                                                    boxSizing: "border-box",
                                                                                }} >
                                                                                <div style={{ paddingBottom: "10px", overflow: "auto" }}>
                                                                                    {response.vehicles.map((item, index) => (
                                                                                        <>
                                                                                            <label style={fw_9}>{item.type} :</label>
                                                                                            <Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
                                                                                                {item.fields.map((x, index) => (
                                                                                                    <Grid item xs={6} style={fw_8} key={index}>
                                                                                                        {x.title}: <span style={fw_7}>{x.value}</span>
                                                                                                    </Grid>
                                                                                                ))}
                                                                                            </Grid>
                                                                                            <br />
                                                                                        </>
                                                                                    ))}
                                                                                </div>
                                                                            </Box>
                                                                        }
                                                                        <br />
                                                                    </>
                                                                }
                                                            </>
                                                        ))}
                                                    </>
                                                    :
                                                    <Box component="fieldset"
                                                        sx={{
                                                            border: "1px solid #ccc",
                                                            borderRadius: "8px",
                                                            padding: "16px",
                                                            height: "100%",
                                                            overflowY: "auto",
                                                            boxSizing: "border-box",
                                                        }}
                                                    >
                                                        {
                                                            parseData !== null && data.searchType === "QueryArticleSearch" && parseData.article !== undefined && parseData.article !== null &&
                                                            <div style={{ paddingBottom: "40px" }}>
                                                                <label style={fw_9}>ARTICLE INFORMATION</label>
                                                                {parseData.article.map((element, index) => (
                                                                    <NCICDisplayInfo data={element} />
                                                                ))}
                                                            </div>
                                                        }
                                                        {
                                                            parseData !== null && data.searchType === "QueryGunSearch" && parseData.guns !== undefined && parseData.article !== null &&
                                                            <div style={{ paddingBottom: "40px" }}>
                                                                <label style={fw_9}>GUN INFORMATION</label>
                                                                {parseData.guns.map((element, index) => (
                                                                    <NCICDisplayInfo data={element} />
                                                                ))}
                                                            </div>
                                                        }

                                                        {
                                                            parseData !== null && data.searchType === "PersonSearchByName" && parseData.persons !== undefined && parseData.persons !== null &&
                                                            <div style={{ paddingBottom: "40px" }}>
                                                                <label style={fw_9}>PERSON INFORMATION</label>
                                                                {parseData.persons.map((element, index) => (
                                                                    <NCICDisplayInfo data={element} />
                                                                ))}
                                                            </div>
                                                        }

                                                        {parseData !== null && parseData.person !== undefined && parseData.person !== null &&
                                                            <div style={{ paddingBottom: "40px" }}>
                                                                <label style={fw_9}>PERSON INFORMATION</label>
                                                                <NCICDisplayInfo data={parseData.person} />
                                                            </div>
                                                        }

                                                        {parseData !== null && parseData.initialInfo !== undefined && parseData.initialInfo !== null &&
                                                            <div style={{ paddingBottom: "40px" }}>
                                                                <label style={fw_9}>IMPOUNDED VEHICLE CONFIRM WITH ORI</label>
                                                                <NCICDisplayInfo data={parseData.initialInfo} />
                                                            </div>
                                                        }

                                                        {parseData !== null && parseData.vehicle !== undefined && parseData.vehicle !== null &&
                                                            <div style={{ paddingBottom: "40px" }}>
                                                                <label style={fw_9}>VEHICLE INFORMATION</label>
                                                                <NCICDisplayInfo data={parseData.vehicle} />
                                                            </div>
                                                        }

                                                        {parseData !== null && parseData.owner !== undefined && parseData.owner !== null &&
                                                            <div style={{ paddingBottom: "40px" }}>
                                                                <label style={fw_9}>OWNER INFORMATION</label>
                                                                <NCICDisplayInfo data={parseData.owner} />
                                                            </div>
                                                        }

                                                        {parseData !== null && parseData.insurance !== undefined && parseData.insurance !== null &&
                                                            <div style={{ paddingBottom: "40px" }}>
                                                                <label style={fw_9}>INSURANCE INFORMATION</label>
                                                                <NCICDisplayInfo data={parseData.insurance} />
                                                            </div>}

                                                        {parseData !== null && parseData.lien !== undefined && parseData.lien !== null &&
                                                            <div style={{ paddingBottom: "40px" }}>
                                                                <label style={fw_9}>LIEN INFORMATIONN</label>
                                                                <NCICDisplayInfo data={parseData.lien} />
                                                            </div>
                                                        }

                                                        {parseData !== null && parseData.vehicles !== undefined && parseData.vehicles.length > 0 &&
                                                            <>
                                                                {parseData.vehicles.map((response, index) => (
                                                                    <div style={{ paddingBottom: "40px" }}>
                                                                        <NCICDisplayInfo data={response} />
                                                                        <br /><hr />
                                                                    </div>
                                                                ))}
                                                            </>
                                                        }
                                                    </Box>
                                            }
                                        </Grid>

                                        <Grid item xs={6} sm={6} md={6} lg={6} xl={6}>
                                            <legend style={{ padding: '0 10px', fontSize: '1.3rem' }}>{t("rawResponse")}</legend>
                                            {
                                                Array.isArray(parseData) ?
                                                    <>
                                                        {parseData?.map((response, index) => (
                                                            <>
                                                                {response?.rawString &&
                                                                    <>
                                                                        <label style={fw_9}>
                                                                            {t("receivedOn")} : {response?.receiveDateTime ? new Date(response.receiveDateTime).toLocaleString() : ""}
                                                                        </label>
                                                                        <Box
                                                                            sx={{
                                                                                border: "1px solid #ccc",
                                                                                borderRadius: "8px",
                                                                                padding: "16px",
                                                                                overflowY: "auto",
                                                                                boxSizing: "border-box",
                                                                            }}
                                                                        >
                                                                            <div
                                                                                dangerouslySetInnerHTML={{
                                                                                    __html: response?.rawString.replace(/(?:\r\n|\r|\n)/g, '<br>'),
                                                                                }}
                                                                            ></div>
                                                                        </Box>
                                                                        <br />
                                                                    </>
                                                                }
                                                            </>
                                                        ))}
                                                    </>
                                                    :
                                                    <>
                                                        <Box component="fieldset"
                                                            sx={{
                                                                border: "1px solid #ccc",
                                                                borderRadius: "8px",
                                                                padding: "16px",
                                                                height: "100%",
                                                                overflow: "auto",
                                                                boxSizing: "border-box",
                                                            }}
                                                        >
                                                            <Grid className="flex flex-row" item style={{ padding: '10px' }}>
                                                                <div ref={rawResponseRef} className='NCICCallCaller'
                                                                    dangerouslySetInnerHTML={{
                                                                        __html: data?.data?.NCICMessageResponse.replace(/(?:\r\n|\r|\n)/g, '<br>')
                                                                    }}
                                                                ></div>
                                                            </Grid>
                                                        </Box>
                                                    </>
                                            }
                                        </Grid>
                                    </Grid>
                                }
                            </Grid>
                        </CardContent>
                    </Card>
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={handleClose}
                        type="submit"
                        color="primary"
                        autoFocus
                        variant="contained"
                    >
                        {t("okay")}
                    </Button>
                    <Button
                        autoFocus
                        onClick={handleClose}
                        color="primary"
                        variant="contained"
                    >
                        {t("close")}
                    </Button>
                </DialogActions>
            </Dialog>
        </div >
    );
});

export default NCICResultDialog;