import React, { useRef, useState } from "react";
import Typography from '@mui/material/Typography';
import Tooltip from "@mui/material/Tooltip";
import IconButton from '@mui/material/IconButton';
import CropFreeIcon from '@mui/icons-material/CropFree';
import DrivingLicenses from "src/app/main/SharedComponents/DrivingLicenses/DrivingLicenses";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../ErrorPage/ErrorPage";
import { useForm } from "react-hook-form";
import { Box } from "@mui/system";

const DrivingLicense = (props) => {

    const { control, setValue, formState, handleSubmit, reset, trigger, setError, } = useForm({ mode: "onChange", });

    const drivingLicenseRef = useRef(null);
    const [sexValue, setSex] = useState("");
    const [individualRace, setIndividualRace] = useState("");
    const [individualEthnicity, setindividualEthnicity] = useState("");
    const [statePerson, setPersonState] = useState("");
    const [date, setDate] = useState(new Date());

    const getGender = (value) => {
        switch (value) {
            case "Male":
                return "M";
            case "Female":
                return "F";
            case "Unknown":
                return "U";
            default:
                return "U";
        }
    }

    const getRace = (value) => {
        switch (value) {
            case "U":
                return "U";
            case "W":
                return "W";
            case "B":
                return "B";
            case "I":
                return "I";
            case "A":
                return "A";
            case "P":
                return "P";
            default:
                return "U";
        }
    }

    const getEthnicity = (value) => {
        switch (value) {
            case "U":
                return "U";
            case "H":
                return "H";
            case "N":
                return "N";
            default:
                return "U";
        }
    }

    const formatDateFromString = (dateString) => {
        if (dateString.length !== 8) {
            throw new Error('Date string must be in MMddyyyy format.');
        }
        // Parse the date string
        const month = parseInt(dateString.substring(0, 2));
        const day = parseInt(dateString.substring(2, 4));
        const year = parseInt(dateString.substring(4, 8));

        const date = new Date(`${month}/${day}/${year}`);
        return date;
    }

    const getDrivingLicenseData = (data) => {
        if (data.length > 0) {
            const mappedData = data.reduce((acc, element) => {
                acc[element.key] = element.value;
                return acc;
            }, {});

            setValue("FName", mappedData.firstNames || "");
            setValue("MName", mappedData.middleNames || "");
            setValue("LName", mappedData.familyName || "");
            setValue("Sex", mappedData.sex === "Male" || "");
            setValue("PersonZip", mappedData.zip || "");
            setValue("PersonCity", mappedData.city || "");
            setSex(getGender(mappedData.sex));
            setIndividualRace(getRace(mappedData.raceEthnicity) || "");
            setindividualEthnicity(getEthnicity(mappedData.raceEthnicity) || "");
            setPersonState(mappedData.state || "");
            setDate(formatDateFromString(mappedData.dateOfBirth) || new Date());
        }
    }

    return (
        <>
            <Box sx={{
                border: '1px solid lightgrey',
                borderTop: 0,
                borderRadius: '2px',
                paddingBottom: '50px',
                paddingLeft: '20px', paddingRight: '20px', paddingTop: '20px'
            }}
            >
                <div className="flex flex-row justify-center content-center" style={{ marginTop: '8%' }}>
                    <div>
                        <Typography className="font-semibold mb-4 mt-10 text-15">{"ScanDriversLicense"}: </Typography>
                    </div>
                    <div >
                        <span className="mr-8">
                            <Tooltip title="Scan License">
                                <IconButton
                                    className="Muibutton"
                                    onClick={() => drivingLicenseRef.current.handleClickOpen()}
                                    fullWidth={false}
                                >
                                    <CropFreeIcon />
                                </IconButton>
                            </Tooltip>
                        </span>
                    </div>
                </div>
                <ErrorBoundary
                    FallbackComponent={(props) => <ErrorPage {...props} componentName="DrivingLicenses" />} onReset={() => { }}>
                    <DrivingLicenses ref={drivingLicenseRef} getDrivingLicenseData={getDrivingLicenseData} />
                </ErrorBoundary>
            </Box>
        </>
    )
}

export default DrivingLicense;