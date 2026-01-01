import axios from 'axios';
import Cookies from 'js-cookie';
import React, { useEffect } from 'react';
import { decrypt, encrypt } from 'src/app/security';
import { isBurglary } from './nibrs-utils';
// Social media icons
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import InstagramIcon from '@mui/icons-material/Instagram';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import YouTubeIcon from '@mui/icons-material/YouTube';
import RedditIcon from '@mui/icons-material/Reddit';
import PinterestIcon from '@mui/icons-material/Pinterest';
import PublicIcon from '@mui/icons-material/Public';
// import SnapchatIcon from '@mui/icons-material/Snapchat';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import LanguageIcon from '@mui/icons-material/Language';

export const getLocalOffset = () => {
    var offset = new Date().toString().match(/([-\+][0-9]+)\s/)[1];
    return `${offset.slice(0, 3)}:${offset.slice(3, offset.length)}`
};

//for only testing purpose
export const justAnAlert = () => {
    alert('hello');
};

export const isValueNullOrUndefined = (value) => {
    return (value === undefined || value === null || value === "") ? true : false;
}

export const isObjectNullOrEmpty = (obj) => {
    return (
        obj === null ||
        obj === undefined ||
        (typeof obj === 'object' && Object.keys(obj).length === 0)
    );
};

export const isArrayEmpty = (array) => {
    return !Array.isArray(array) || array.length === 0;
};

export const getRotationAngle = (lat1, lon1, lat2, lon2) => {
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const y = Math.sin(dLon) * Math.cos(lat2 * (Math.PI / 180));
    const x =
        Math.cos(lat1 * (Math.PI / 180)) * Math.sin(lat2 * (Math.PI / 180)) -
        Math.sin(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.cos(dLon);
    const angle = Math.atan2(y, x) * (180 / Math.PI);
    return (angle + 360) % 360; // Convert angle to range [0, 360]
};

export const removeTokenFromStorage = () => {
    if (localStorage.getItem('jwt_access_token') !== undefined && localStorage.getItem('jwt_access_token') !== null) {
        localStorage.removeItem('jwt_access_token')
    }
}

export const getMapIcon = (type) => {
    let url = "";
    if (!isEmptyOrNull(type)) {
        switch (type.toLowerCase()) {
            case 'police':
                url = require('../mapIcon/PoliceUnitIcon.svg');
                break;
            case 'sheriff':
                url = require('../mapIcon/PoliceUnitIcon.svg');
                break;
            case 'fire':
                url = require('../mapIcon/FireTruckIcon.svg');
                break;
            case 'medical':
                url = require('../mapIcon/EMSIcon.svg');
                break;
            case 'ems':
                url = require('../mapIcon/EMSIcon.svg');
                break;
            case 'sanitation':
                url = require('../mapIcon/sanitation.svg');
                break;
            case 'hydrant':
                url = require('../mapIcon/FfireHydrant.svg');
                break;
            default:
                url = require('../mapIcon/arrow.svg');
        }
    }
    else {
        url = require('../mapIcon/PoliceUnitIcon.svg');
    }
    return url.default;
};

export const getIcon = (type) => {
    let url = "";
    if (!isEmptyOrNull(type)) {
        switch (type.toLowerCase()) {
            case 'pdf':
                url = require('../Icons/pdf.png');
                break;
            case 'word':
                url = require('../Icons/word.jpg');
                break;
            case 'excel':
                url = require('../Icons/excel.png');
                break;
            case 'ppt':
                url = require('../Icons/ppt.jpg');
                break;
            case 'noimage':
                url = require('../Icons/noImageFound.jpg');
                break;
            case 'defaultuser':
                url = require('../Icons/user_profile1.jpg');
                break;
            case 'defaultgroupuser':
                url = require('../Icons/group_profile.jpg');
                break;
            default:
                url = require('../Icons/pdf.png');
        }
    }
    else {
        url = require('../Icons/pdf.png');
    }
    return url;
};

export const getStadiaMap = async (darkMode) => {
    if (darkMode) {
        return require('../stadiaMapJson/osm_bright_dark.json');

    } else {
        return require('../stadiaMapJson/osm_bright.json');
    }
}

export const getStadiaMapFromDB = async (mode) => {
    debugger;
    try {
        const response = await axios(
            'admin/api/settings/GetStadiaMapConfiguration'
        );
        debugger;
        const data = await JSON.parse(decrypt(response.data));
        if (response.status !== 200) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        else {
            return data
        }
    } catch (error) {
        debugger
        if (error.response) {
            console.error('Response error:', error.response.status, error.response.data);
        } else if (error.request) {
            console.error('Request error:', error.request);
        } else {
            console.error('Axios Error:', error.message);
        }
    }
}

export const getCountyExtentsByCoordinate = async (longitude, latitude) => {

    const response = await axios.get(`admin/api/citycountyextents/getCountyExtentsByCoordinate/${longitude}/${latitude}`);
    const decryptResponse = await JSON.parse(decrypt(response.data));
    if (decryptResponse === null) {
        return null
    }
    else {
        return decryptResponse;
    }
}

export const getCityExtentsByCoordinate = async (longitude, latitude) => {
    const response = await axios.get(`admin/api/citycountyextents/getCityExtentsByCoordinate/${longitude}/${latitude}`);
    const decryptResponse = await JSON.parse(decrypt(response.data));
    if (decryptResponse === null) {
        return null
    }
    else {
        return decryptResponse;
    }
}

export const getCityCountyData = async (city, county) => {
    let data = await axios.get(`admin/api/citycountyextents/getcitycountyextents/${city}/${county}`);
    return data.data;
}

export const isEmptyOrNull = (value) => {
    let val = (value === undefined || value === null || value === "" || value.length === 0 || Object.keys(value).length === 0) ? true : false;
    return val;
}

export const isUndefinedOrNull = (value) => {
    return (value === undefined || value === null || value === "") ? true : false;
}

export const isCallId = (value) => {
    let val = (value === undefined || value === null || value === "" || value === 0) ? false : true;
    return val;
}

export const IsCallLocationEmpltyOrZero = (value) => {
    if (value !== undefined) {
        return ((value.latitude === "" && value.longitude === "") || (value.latitude === 0 && value.longitude === 0) || (value.latitude === undefined && value.longitude === undefined)) ? true : false;
    }
    return true;
}

export const isValidLocation = (location) => {
    if (location.latitude === 0 || location.longitude === 0 || location.latitude === "" || location.longitude === "") {
        return false
    }
    else {
        return true;
    }

};

export const generateRandomId = () => {
    return Math.floor(Math.random() * 1000000); // Generates a random integer between 0 and 999999
}

export const IsCheckLatLangEmptyOrZero = (value) => {
    let val = (value === undefined || value === null || value === "" || value === "0") ? true : false;
    return val;
}

export const IsMapEmptyOrnull = (value) => {
    let val = (value === undefined || value === null || value === "") ? true : false;
    return val;
}

export const SetView = (callDetails, callUnits, defaultlatlan) => {
    if (callDetails.isGeoLocated) {
        return callDetails;
    } else {
        let unitLocation = callUnits.find((name) => name.hasLocation === true);
        if (!isEmptyOrNull(unitLocation)) {
            return unitLocation;
        } else {
            var defaultValues = [];
            defaultValues.latitude = defaultlatlan.MinY;
            defaultValues.longitude = defaultlatlan.MinX;
            return defaultValues;
        }
    }
}

export const getDefaultUnitLocation = (callUnits, defaultlatlan) => {
    let unitLocation = callUnits.find((name) => name.hasLocation === true);
    if (!isEmptyOrNull(unitLocation)) {
        return unitLocation;
    } else {
        var defaultValues = [];
        defaultValues.latitude = defaultlatlan.MinY;
        defaultValues.longitude = defaultlatlan.MinX;
        return defaultValues;
    }
}

export const getDefaultLocation = (callUnits, defaultlatlan) => {
    let unitLocation = callUnits.find((name) => name.isGeoLocated === true);
    if (!isEmptyOrNull(unitLocation)) {
        return unitLocation;
    } else {
        var defaultValues = [];
        defaultValues.latitude = defaultlatlan.MinY;
        defaultValues.longitude = defaultlatlan.MinX;
        return defaultValues;
    }
}

export const calculateAge = (birthday) => {
    // birthday is a date
    var date = new Date(birthday);
    var ageDifMs = Date.now() - date.getTime();
    var ageDate = new Date(ageDifMs); // miliseconds from epoch
    return Math.abs(ageDate.getUTCFullYear() - 1970);
}

export const getInvolementTags = () => {
    const InvolvementData = [
        { id: 1, Name: "COMPLAINANT", checked: false, color: "blue", disabled: false },
        { id: 2, Name: "CALLER", checked: false, color: "blue", disabled: false },
        { id: 3, Name: "VICTIM", checked: false, color: "blue", disabled: false },
        { id: 4, Name: "WITNESS", checked: false, color: "black", disabled: false },
        { id: 5, Name: "SUSPECT", checked: false, color: "red", disabled: false },
        { id: 6, Name: "ARRESTEE", checked: false, color: "red", disabled: false },
        { id: 7, Name: "ASSOCIATED", checked: false, color: "black", disabled: false },
        { id: 8, Name: "DRIVER", checked: false, color: "black", disabled: false },
        { id: 9, Name: "PASSENGER", checked: false, color: "black", disabled: false },
        { id: 10, Name: "CYCLIST", checked: false, color: "black", disabled: false },
        { id: 11, Name: "PEDESTRIAN", checked: false, color: "black", disabled: false },
    ]
    return InvolvementData;
}

//#region Use sanitizeProperty for processing the properties," I mean that when you are preparing the data to be sent to your API, you should call the sanitizeProperty function for each property you want to validate or clean. This ensures that any empty, null, or invalid values are handled appropriately before making the actual API request.
export const sanitizeProperty = (value) => {
    if (value === undefined || value === null || value === "" || value === "NULL" || value === "null") {
        return null;
    }
    return value ?? null;
}
//#endregion

export const checkValueEmptyOrNull = (value) => {
    return (value === undefined || value === null || value === "" || value === "NULL" || value === "null") ? "" : value;
}

// It is used for same chhanel for both user..
export const createChannel = (agencycode, userRpsId, loginUserId) => {
    return userRpsId > loginUserId ? `${agencycode}_${userRpsId.toString()}${loginUserId.toString()}` : `${agencycode}_${loginUserId.toString()}${userRpsId.toString()}`;
};

//It is user for presence 
export const presence = (loginUserId, PlayerLists) => {
    let id;
    if (PlayerLists.length > 0) {
        id = PlayerLists.find((value) => value.userId == loginUserId)
    }
    return id ? "online" : "offline";
};

export const GetRedirectURl = (accessRightValue, dispatchVersion) => {
    let url = dispatchVersion === "socketVersion"
        ? `/${process.env.REACT_APP_REDIRECTURLSOCKET}`
        : `/${process.env.REACT_APP_REDIRECTURL}`;
    if (!isEmptyOrNull(accessRightValue)) {
        switch (accessRightValue.toLowerCase()) {
            case 'Chat':
                url = "apps/dispatchChat";
                break;
            case 'Current':
                url = "/apps/currentMap";
                break;
            case 'Replay':
                url = "/apps/ReplayHistory";
                break;
            case 'Watches':
                url = "/apps/watches";
                break;
            default:
                url = url;
        }
    }
    return url;
};

export const passwordGenerator = (len) => {
    const length = (len);
    const stringLower = "abcdefghijklmnopqrstuvwxyz";
    const stringUpper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const numeric = '0123456789';
    const punctuation = '@@@@';
    let password = "";
    let character = "";
    while (password.length < length) {
        character += stringUpper.charAt(Math.ceil(stringUpper.length * Math.random() * Math.random()));
        character += stringLower.charAt(Math.ceil(stringLower.length * Math.random() * Math.random()));
        character += numeric.charAt(Math.ceil(numeric.length * Math.random() * Math.random()));
        character += stringUpper.charAt(Math.ceil(stringUpper.length * Math.random() * Math.random()));
        character += numeric.charAt(Math.ceil(numeric.length * Math.random() * Math.random()));
        character += stringUpper.charAt(Math.ceil(stringUpper.length * Math.random() * Math.random()));
        character += punctuation.charAt(Math.ceil(punctuation.length * Math.random() * Math.random()));
        character += stringLower.charAt(Math.ceil(stringLower.length * Math.random() * Math.random()));
        password = character;
    }
    password = password.split('').sort(function () { return 0.5 - Math.random() }).join('');
    return password.substr(0, len);
}

export const getDeviceLicenseCode = async () => {
    let devicelicenseData = null;
    try {
        //let data = await axios.get(`http://127.0.0.1:31002/`);
        // This call is made from a local machine service, not our API, so we simply pass it through without using an interceptor
        // let data = axios.get('http://127.0.0.1:31002/', {
        //     headers: {
        //         'X-Bypass-Interceptor': 'true'
        //     }
        // })
        // devicelicenseData = data.data.info

        devicelicenseData = null;
    } catch (error) {
        devicelicenseData = null;
    }
    return devicelicenseData

}

//Convert 24 hours time format to 12 hours format
export const convertTo12HourFormat = (time24) => {
    // Extract the hours and minutes from the 24-hour time string
    const [hours, minutes] = time24.split(':');

    // Convert the hours to a number
    let hoursNum = parseInt(hours, 10);

    // Determine the meridiem (AM/PM)
    const meridiem = hoursNum >= 12 ? 'PM' : 'AM';

    // Convert the hours to 12-hour format
    if (hoursNum === 0) {
        hoursNum = 12; // Special case: 0 hours (midnight)
    } else if (hoursNum > 12) {
        hoursNum -= 12; // Convert to 12-hour format
    }

    // Construct the 12-hour time string
    const time12 = `${hoursNum}:${minutes} ${meridiem}`;

    return time12;
}

export const moveAgencyToFirst = (uniqueAgencyObjArray, targetAgency) => {
    const index = uniqueAgencyObjArray.findIndex((agency) => agency.userAgency === targetAgency);
    if (index !== -1) {
        // Remove the target agency from its current position
        const removedAgency = uniqueAgencyObjArray.splice(index, 1)[0];
        // Add the target agency to the beginning of the array
        uniqueAgencyObjArray.unshift(removedAgency);
        return uniqueAgencyObjArray
    }
    else {
        const removedAgency = "Jonesboro Police Department Test Server";
        // Add the target agency to the beginning of the array
        uniqueAgencyObjArray.unshift(removedAgency);
        return uniqueAgencyObjArray
    }
}

export const getMasterList = () => {

    let finalData = [];
    const individualTitlesList = [
        { Name: "Dr" },
        { Name: "Hnbl" },
        { Name: "Mr" },
        { Name: "Mrs" },
        { Name: "Ms" },
        { Name: "Sir" },
    ]
    finalData.push(individualTitlesList)

    const SexList = [
        { Name: "Male", Id: "M" },
        { Name: "Female", Id: "F" },
        { Name: "Unknown", Id: "U" },
    ]

    finalData.push(SexList)
    const ResidentStatus = [
        { id: 0, status: "U", label: "Unknown" },
        { id: 1, status: "R", label: "Resident" },
        { id: 2, status: "N", label: "Nonresident" },

    ]
    finalData.push(ResidentStatus)
    const AddressTypeData = [
        { id: 0, type: "Home" },
        { id: 1, type: "Work" },
        { id: 8, type: "Dispatch Arrest Location" },
    ]

    finalData.push(AddressTypeData)
    const PhoneType = [
        { phoneType: "Home", phoneTypeId: 1 },
        { phoneType: "Work", phoneTypeId: 2 },
        { phoneType: "Other", phoneTypeId: 3 },
        { phoneType: "Business", phoneTypeId: 4 },
        { phoneType: "PersonalCell", phoneTypeId: 5 },
        { phoneType: "WorkCell", phoneTypeId: 6 },
    ]

    finalData.push(PhoneType)
    const IndividualRaceList = [
        { Name: "Unknown", Id: "U" },
        { Name: "White", Id: "W" },
        { Name: "Black /African American", Id: "B" },
        { Name: "American Indian / Alaskan Native ", Id: "I" },
        { Name: "Asian", Id: "A" },
        { Name: "Native Hawaiian / Other Pacific Islander", Id: "P" },
    ]

    finalData.push(IndividualRaceList)
    const IndividualEthnicityList = [
        { Name: "Unknown", Id: "U" },
        { Name: "Hispanic/Latino", Id: "H" },
        { Name: "Not Hispanic/Latino", Id: "N" },
    ]

    finalData.push(IndividualEthnicityList)
    const MaritalStatusList = [
        { Name: "Unknown", Id: 0 },
        { Name: "NeverMarried", Id: 1 },
        { Name: "Married", Id: 2 },
        { Name: "Divorced", Id: 3 },
        { Name: "Widowed", Id: 4 },
        { Name: "Separated", Id: 5 },
    ]
    finalData.push(MaritalStatusList)
    return finalData;
}

export const GetEnumUnitStatus = () => {
    const EnumUntiStatus = {
        Dispatched: "Dispatched",
        Received: "Received",
        Enroute: "Enroute",
        Transporting: "Transporting",
        TransportingDestination: "Transport Destination",
        ClearedInService: "Cleared / In-Service",
        Dispatched: "Cleared",
        Arrived: "Arrived",
    }

    return EnumUntiStatus;
}

export const AutoLogin = async (deviceLicenceId) => {
    try {
        const source = "dispatch_mobile_web"
        const refresh_token = Cookies.get('refresh_token');
        if (refresh_token !== null && refresh_token !== undefined && refresh_token !== "") {

            const agencyCode = localStorage.getItem('agencyCode');
            const type = "Dispatch";
            const response = await axios.post(process.env.REACT_APP_LoginAPI_URL.concat('api/auth/autoLogin'), encrypt(JSON.stringify({
                refresh_token,
                agencyCode,
                type,
                deviceLicenceId,
                source,
                client: process.env.REACT_APP_CLIENT
            })), {
                headers: {
                    'Content-Type': 'application/json',
                    'X-Bypass-Interceptor': 'true'
                }
            })
            debugger;
            if (response.status === 200) {
                response.data = JSON.parse(decrypt(response.data));
                if (!response.data.user.doesNotUseOldRps) {
                    if (response.data.user.data.rpsUser.userName === "" && response.data.user.data.rpsUser.password === "") {
                        return false
                    }
                    else {
                        setDataStorage(response.data);
                        return true;
                    }
                } else {
                    setDataStorage(response.data);
                    return true;
                }
            }
            else {
                debugger;
                return false
            }
        }
        else {
            return false
        }
    } catch (e) {
        debugger
        return false
    }

}

export const setDataStorage = async (data) => {
    if (data.refresh_token) {

        if (data.isPermanentLogin) {
            Cookies.set('refresh_token', data.refresh_token, { expires: 365 })
        }
        else {
            Cookies.set('refresh_token', data.refresh_token)
        }
    }
    if (data.access_token != null) {
        Cookies.set('jwt_access_token', data.access_token)
        axios.defaults.headers.common.Authorization = `Bearer ${data.access_token}`;
    } else {
        Cookies.remove('jwt_access_token')
        delete axios.defaults.headers.common.Authorization;
    }

}

export const createSearchType = (searchType) => {
    let string = "";
    if (!isEmptyOrNull(searchType)) {
        switch (searchType) {
            case 'PersonSearchByName':
                string = "Search By Name";
                break;
            case 'PersonSearchByDL':
                string = "Search By DL";
                break;
            case 'VehicleSearchByVin':
                string = "Search by VIN Number";
                break;
            case 'VehicleSearchLicense':
                string = "Search by License Number";
                break;
            case 'QueryGunSearch':
                string = "Gun Search";
                break;
            case 'QueryArticleSearch':
                string = "Article Search";
                break;
            case 'QueryBoatSearch':
                string = "Boat Search";
                break;
            default:
                string = "";
        }
    }
    return string
}

export const checkNcicSession = async (sessionid) => {
    try {
        const response = await axios.get(`dispatch/api/ncic/CheckSession/${sessionid}`, {
            headers: { 'Content-Type': 'application/json', }
        });
        if (response.status === 200) {
            response.data = JSON.parse(decrypt(response.data));
            let res = {
                isSuccess: true,
                data: response.data
            }
            return res;
        } else {
            let res = {
                isSuccess: false,
                data: response.data
            }
            return res;
        }
    } catch (err) {
        let res = {
            isSuccess: false,
            data: err
        }
        return res;
    }
}

export const ncicLogin = async (data) => {
    try {
        const response = await axios.post(`dispatch/api/ncic/login`, encrypt(JSON.stringify(data)), {
            headers: { 'Content-Type': 'application/json', }
        })
        if (response.status === 200) {
            response.data = JSON.parse(decrypt(response.data));
            let res = {
                isSuccess: true,
                data: response.data
            }
            // const body = {
            //     SessionID: response.data.sessionID,
            //     RPSUserID: data.rmdUserID,
            //     SessionStartDate: "",
            //     MessageID: response.data.MessageID,
            //     MessageType: 1,
            //     SearchParameters: "",
            //     NCICAPIPasswordNew: data.Password,
            //     FromEntry: "NCICEntry",
            //     SearchType: 4,
            //     MobileWeb: "W",
            //     CallID: data.callId,
            // }
            // await axios.post(`dispatch/api/ncic/NCICSearch/AddSearchLog`, encrypt(JSON.stringify(body)))
            //     .then(async (res) => {
            //         if (res.status == 200) {
            //             res.data = JSON.parse(decrypt(res.data));
            //         }
            //         else {
            //             res = JSON.parse(decrypt(res.response.data));
            //         }
            //     }).catch(error => {
            //         return console.error(error);
            //     });
            return res;
        } else {
            let res = {
                isSuccess: false,
                data: response.data
            }
            return res;
        }
    } catch (err) {
        let res = {
            isSuccess: false,
            data: err
        }
        return res;
    }
}


export const ncicLoginNew = async (ncicUserName, ncicPassword, data, newPassword = "") => {
    try {
        const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));

        // Create the base payload object
        const payload = {
            "sessionID": "",
            "CSN_UserID": ncicUserName,
            "Password": ncicPassword,
            "DAC": "JBPA",
            "ORI": "AR01601A1",
            "Source": process.env.REACT_APP_NCIC_SOURCE,
            "Socket": process.env.REACT_APP_NCICSOURCE,
            AgencyCode: data?.defaultAgency,
            rmdUserID: currentRPSUserDetails?.RPSUserID?.toString() ?? "0",
            RMDUser: currentRPSUserDetails?.userName ?? "",
            callId: 0,
        };

        // Create a new object with optional NewPassword property
        const requestPayload = { ...payload };

        // Only add NewPassword property if a new password is provided
        if (newPassword) {
            requestPayload = { ...payload, NewPassword: newPassword }
        }

        const response = await axios.post(`dispatch/api/ncic/login`, encrypt(JSON.stringify(requestPayload)), {
            headers: { 'Content-Type': 'application/json', }
        });
        if (response.status === 200) {
            response.data = JSON.parse(decrypt(response.data));
            if (response.data.ResponseMessage.includes(
                "LOGON REJECTED - PASSWORD HAS EXPIRED"
            )) {
                const res = {
                    isSuccess: false,
                    isExpire: true,
                    data: response.data
                }
                return res;
            } else {
                const res = {
                    isSuccess: true,
                    data: response.data,
                    isExpire: false,
                }
                return res;
            }
        } else if (response.status === 500) {
            response.data = JSON.parse(decrypt(response.response.data));
            if (response.data.ResponseMessage.includes(
                "LOGON REJECTED - PASSWORD HAS EXPIRED"
            )) {
                const res = {
                    isSuccess: false,
                    isExpire: true,
                    data: response.data
                }
                return res;
            }
            const res = {
                isSuccess: false,
                data: response.data,
                isExpire: false,
            }
            return res;
        }
        else {
            const res = {
                isSuccess: false,
                data: response.data,
                isExpire: false,
            }
            return res;
        }
    } catch (error) {
        console.error("NCIC Login Error:", error);
        return {
            isSuccess: false,
            data: {
                ResponseMessage: "An error occurred during NCIC login"
            }
        };
    }
};

export const EnumForAutoSearch = () => {
    const Enumobj = {
        gun: "gun",
        art: "art",
        cal: "cal",
        email: "email",
        id: "id",
        phone: "phone",
        per: "per",
        inctype: "inctype",
        veh: "veh",
        PER: "PER",
        place: "place",
        driverPlace: "driverPlace",
        Per: "Per",
        callType: "callType",
        vehicleTag: "vehicleTag",
        associatedPerson: "associatedPerson",
        associatedVehicle: "associatedVehicle"
    };

    return Enumobj;
}

export const eACICSearchOptions = () => {
    const eACICSearchObj = {
        PersonName: 0,
        PersonDL: 1,
        VehicleVIN: 2,
        VehicleLicense: 3,
        LogonRequest: 4,
        LogoffRequest: 5,
        PWChangeRequest: 6,
        ArticleSearch: 7,
        BoatSearch: 8,
        GunSearch: 9,
        TerminalSearch: 10
    };
    return eACICSearchObj;
}

export const eNCICMessageType = () => {
    const eNCICMessageTypeObj = {
        Unknown: 0,
        Login: 1,
        Search: 2,
        Logoff: 3
    };
    return eNCICMessageTypeObj;
}

// Custom logic for marker rotation
export const calculateHeading = (start, end) => {
    let startLat = (Math.PI / 180) * start.lat;
    let startLng = (Math.PI / 180) * start.lng;
    let endLat = (Math.PI / 180) * end.lat;
    let endLng = (Math.PI / 180) * end.lng;

    let dLng = endLng - startLng;
    let y = Math.sin(dLng) * Math.cos(endLat);
    let x =
        Math.cos(startLat) * Math.sin(endLat) -
        Math.sin(startLat) * Math.cos(endLat) * Math.cos(dLng);

    let bearing = (Math.atan2(y, x) * 180) / Math.PI; // Convert to degrees
    return (bearing + 360) % 360; // Normalize to 0-360 degrees
}


export const isValidCoordinate = (lat, lng) => {
    return (
        lat && lng &&
        lat !== 0 && lng !== 0 &&
        lat !== "" && lng !== ""
    );
}

//#region.....Custom hook to handle window height adjustments dynamically. Added BY RD 13-Feb-2025
export const useWindowResizeHeight = (initialHeight, offset) => {
    const [height, setHeight] = React.useState(initialHeight - offset);
    useEffect(() => {
        const handleResize = () => {
            setHeight(window.innerHeight - offset);
        };

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [offset]);

    return height;
}
//#endregion


export const formatViolationSearchData = (data, violationMappingJson) => {
    if (!violationMappingJson) {
        throw new Error(`State configuration not found`);
    }

    // Ensure data is an array, if it's an object, wrap it in an array
    const dataArray = Array.isArray(data) ? data : [data];

    return dataArray.map((item) => {
        const fields = violationMappingJson.fields.reduce((acc, field) => {
            acc[field] = item[field] || null; // Include all configured fields
            return acc;
        }, {});

        const nibrs = item.extraData ? item.extraData[violationMappingJson.NIBRSCode] : item[violationMappingJson.NIBRSCode];
        const name = item.extraData ? item.extraData[violationMappingJson.Title] : item[violationMappingJson.Title];
        const statute = item.extraData ? item.extraData[violationMappingJson.Statute] : item[violationMappingJson.Statute];

        return {
            id: item._id, // Unique ID
            data: item, // Original data
            nibrs: nibrs, // Keep NIBRS separate if needed
            statute: statute,
            name: name,
            title: item.extraData ? item.extraData[violationMappingJson.Title] : item[violationMappingJson.Title],
            misdOrFelony: item.extraData ? item.extraData[violationMappingJson.misdOrFelony] : item[violationMappingJson.misdOrFelony],
            displayName: item.extraData ? item.extraData[violationMappingJson.Description] : item[violationMappingJson.Description],
            fields, // Include mapped fields for reference
        };
    });
};



//#region ...validation function to check whether a given input matches the provided list of NIBRS codes:
export const isValidNIBRSCode = (code) => {
    // Define the allowed NIBRS codes
    const validIBRSCodes = [
        "120", "210", "220", "23D", "23F", "23H", "240",
        "26A", "26B", "26C", "26E", "26F", "26G", "270", "510"
    ];

    // Check if the input code exists in the list
    return validIBRSCodes.includes(code);
}
//#endregion

//#region .... logic to check if the conditions apply and determine the number of hotel rooms or storage units affected:
export const shouldIncludePremisesCount = (object) => {
    if (!object || !object.nibrs || !object.locationType) return false;

    // Condition 1: NIBRS category on the offense is Burglary
    // Condition 2: Location Type must be 14 (Hotel/Motel) or 19 (Rental Storage Facility)
    return isBurglary(object.nibrs) && (object.locationType === "Hotel/Motel/Etc." || object.locationType === "Rental Storage Facility");
}
//#endregion

//This only applies if the NIBRS category on the offense is Burglary
export const methodOfEntryValidation = (object) => {
    if (!object || !object.nibrs) return false;
    return isBurglary(object.nibrs);
}


export const getFeetAndInches = (inches) => {
    // Ensure the input is a number and round it to nearest integer
    inches = Math.round(Number(inches));

    // Calculate feet and remaining inches
    const feet = Math.floor(inches / 12);
    const remainingInches = inches % 12;

    return { feet, inches: remainingInches };
}
//#endregion


//#region 
export const calculateReviewDate = (offenseType) => {
    const today = new Date();

    if (offenseType.toLowerCase() === 'felony') {
        today.setFullYear(today.getFullYear() + 1);
    } else {
        today.setDate(today.getDate() + 90);
    }

    return today.toISOString().split('T')[0]; // Return in YYYY-MM-DD format
}

// Example usage
//const offenseTypeExample = 'felony';
//console.log(calculateReviewDate(offenseTypeExample)); // Should print a date 1 year from today if felony, else 90 days from today
//#endregion

//#region 
//It should be precalculated based on the NIBRS category
//For example, if there is an 09A / Homicide offense, it should be checked automatically on a new item
export const evidencePermanatValidation = (violations) => {
    const hasHomicide = violations.some(({ nibrs }) => nibrs === "09A");
    return hasHomicide;
}
//#endregion

export const getHighlightStyle = (backgroundColor, color) => ({
    backgroundColor: backgroundColor || "#ffcc00", // Fallback color
    color: color === "primary" ? "black" : "white",  // Use dynamic color (black for light mode, white for dark mode)
    boxShadow: "0px 0px 8px 2px rgba(255, 204, 0, 0.8)",
    outline: "none",
    pointerEvents: "auto", // Ensure pointer events are enabled
});

export const isMultipleNIBRS = (nibrsCode) => {
    if (typeof nibrsCode !== "string") return false; // Handle invalid input
    return nibrsCode.includes(",");
}

export const checkHistory = (oldObject, newObject) => {
    let diff = Object.keys(newObject).reduce((diff, key) => {
        const oldValue = oldObject[key] instanceof Date ? oldObject[key].getTime() : oldObject[key];
        const newValue = newObject[key] instanceof Date ? newObject[key].getTime() : newObject[key];
        if (oldValue === newValue) return diff;
        return {
            ...diff,
            [key]: {
                oldValue: oldObject[key],
                newValue: newObject[key]
            }
        };
    }, {});
    Object.keys(diff).forEach((k) => diff[k] === "" && delete diff[k]);
    return diff;
};

export const checkDifferentObject = (oldObject, newObject) => {
    let diff = Object.keys(newObject).reduce((diff, key) => {
        if (oldObject[key] === newObject[key]) return diff
        return {
            ...diff,
            [key]: oldObject[key]
        }
    }, {})
    Object.keys(diff).forEach((k) => diff[k] === "" && diff[k] === undefined && delete diff[k]);
    if (diff.Address) {
        Object.keys(diff.Address).forEach((k) => diff.Address[k] === "" && delete diff.Address[k]);
    }
    return (diff);
}

export const convertObjectToStringValue = (obj) => {
    let output = '';
    for (let property in obj) {
        output += property + '- ' + obj[property] + ',  ';
    }
    output = output.replace(/,\s*$/, "");
    return output;
}

export const getNDXSelectMenuOptions = (dataArray) =>
    dataArray.map((option) => ({
        value: option.Code,
        label: option.Description,
    }));


export const isViolationAllowed = (violation, nibrsCodes) => {
    // Get the NIBRS code from the violation
    const nibrsCode = violation?.nibrs || violation?.extraData?.NIBRSCode;
    if (!nibrsCode) return false;

    // Find the corresponding NIBRS entry
    const nibrsEntry = nibrsCodes.find(n => n.code === nibrsCode);
    if (!nibrsEntry) return false;

    // Get the crimeAgainst value
    const crimeAgainst = nibrsEntry.crimeAgainst;

    // Crime Against Society - never valid
    if (crimeAgainst === "Society") return false;

    // Crime Against Person or Property - valid
    return true;
};

export const iconMap = {
    FacebookIcon: FacebookIcon,
    InstagramIcon: InstagramIcon,
    TwitterIcon: TwitterIcon,
    PublicIcon: PublicIcon,
    LinkedInIcon: LinkedInIcon,
    YouTubeIcon: YouTubeIcon,
    RedditIcon: RedditIcon,
    PinterestIcon: PinterestIcon,
    WhatsAppIcon: WhatsAppIcon,
    LanguageIcon: LanguageIcon,
};

export const getSortedList = ({ list, sortKey, filterFn = null, sortFn = null }) => {
    if (!Array.isArray(list) || list.length === 0) {
        return [];
    }

    let processedList = [...list];

    if (filterFn) {
        processedList = processedList.filter(filterFn);
    }

    if (sortFn) {
        return processedList.sort(sortFn);
    }

    return processedList.sort((a, b) =>
        (a?.[sortKey] || '').localeCompare(b?.[sortKey] || '')
    );
};

export const formatValues = (values, separator = ", ") => {
    return values.map((value) => (typeof value === "string" ? value.trim() : value))
        .filter(Boolean)
        .join(separator);
};




