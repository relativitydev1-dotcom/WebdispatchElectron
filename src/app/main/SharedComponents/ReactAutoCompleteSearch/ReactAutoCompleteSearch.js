import { ReactSearchAutocomplete } from 'react-search-autocomplete'
import { useDispatch } from 'react-redux';
import "./ReactAutoCompleteSearch.css"
import axios from 'axios';
import { encrypt, decrypt } from "src/app/security";
import React, { useRef, useEffect, } from "react";
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import Cookies from 'js-cookie';
import { EnumForAutoSearch } from '../../utils/utils';
import { setSearchData } from '../../store/dispatchCallSlice';
import { useSelector } from "react-redux";
import CircularProgressLoader from '../CircularProgressLoader/CircularProgressLoader';

function ReactAutoCompleteSearch(props) {
    const dispatch = useDispatch();
    const EnumForSerach = EnumForAutoSearch();
    const [loading, setLoading] = React.useState(false);
    const [items, setItems] = React.useState([]);
    const navbarTheme = useSelector(selectNavbarTheme);
    const searchInputRef = useRef(null);

    useEffect(() => {
        if (loading)
            setLoading(false);
    }, [items]);

    const handleOnSearch = async (value) => {
        if (value !== "") {
            const data = await getDataFromApi(value, props.url);
            let newArray = await data.map(obj => {
                return { ...obj, [props.keys]: getOptionLabelString(obj) };
            });
            setItems(newArray);
            // dispatch(setSearchData(newArray));
        }
    };

    useEffect(() => {
        // Delay the focus to ensure everything is mounted and accessible
        setTimeout(() => {
            if (searchInputRef.current) {
                const inputElement = searchInputRef.current.querySelector('input'); // Find the input element inside the container
                if (inputElement) {
                    inputElement.focus(); // Focus on the input element
                }
            }
        }, 100);
    }, []);

    const getDataFromApi = async (search, url) => {
        let searchUrl = await getSearchUrl(url, search)
        const data = await axios.get(searchUrl, {
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${Cookies.get('jwt_access_token')}`
            }
        })
        let finalData = await JSON.parse(decrypt(data.data));
        return finalData;
    }

    const getSearchUrl = async (url, search) => {
        let searchUrl;
        switch (props.type) {
            case EnumForSerach.veh:
                return searchUrl = `admin/api/${url}/${search}/${props.code}`
            case EnumForSerach.PER: case EnumForSerach.per: case EnumForSerach.Per:
                return searchUrl = `admin/api/${url}/${search}/${props.code}`
            case EnumForSerach.inctype:
                return searchUrl = `admin/api/${url}/${search}/${props.code}`
            case EnumForSerach.place:
                return searchUrl = `admin/api/${url}/${search}`
            case EnumForSerach.driverPlace:
                return searchUrl = `admin/api/${url}/${search}`
        }
    }

    const handleOnHover = (result) => {
    };

    const handleOnSelect = (item) => {
        props.passChildSelectData(item);
    };

    const handleOnFocus = () => {
    };

    const handleOnClear = () => {
        setItems([]);
        dispatch(setSearchData([]));
        props.clear();
    };

    const getOptionLabelString = (option) => {
        let stringvalue = "";
        switch (props.type) {
            case EnumForSerach.PER: case EnumForSerach.per: case EnumForSerach.Per:
                stringvalue = `${option.FullName}, ${new Date(option.DateOfBirth).toLocaleDateString('en-US')}`
                break;
            case EnumForSerach.veh:
                stringvalue = `${option.TagNumber}, ${option.TagState !== "NULL" ? option.TagState : ""}, ${option.TagYear !== "NULL" && option.TagYear !== undefined ? option.TagYear : option.ModelYear}, ${option.makedesc !== "NULL" ? option.makedesc : ""}`
                break;
            case EnumForSerach.place: case EnumForSerach.driverPlace:
                stringvalue = `${option.StNam_Full !== undefined ? option.StNam_Full : ""}, ${option.Add_Number !== undefined ? option.Add_Number : ""}, ${option.State !== undefined ? option.State : ""}, ${option.County !== undefined ? option.County : ""}, ${option.Nbrhd_Comm !== undefined ? option.Nbrhd_Comm : ""}, ${option.Zip_Code !== undefined ? option.Zip_Code : ""}, ${option.St_PosTyp !== undefined ? option.St_PosTyp : ""}, ${option.Post_City !== undefined ? option.Post_City : ""}`
                break;
            case EnumForSerach.inctype:
                stringvalue = `${option.OffenseDescription !== undefined ? option.OffenseDescription : ""}`
                break;
            case EnumForSerach.callType:
                stringvalue = `${option.CallTypeName}`
                break;
            case "associatedPerson":
                stringvalue = `${option.searchName}`
                break;
            default:
                stringvalue = "";
        }
        return stringvalue;
    }

    return (
        <div ref={searchInputRef}>
            {loading && <CircularProgressLoader loading={loading} />}
            <ReactSearchAutocomplete
                items={items}
                fuseOptions={{ keys: [props.keys] }}
                resultStringKeyName={props.resultStringKeyName}
                onSearch={handleOnSearch}
                onHover={handleOnHover}
                onSelect={handleOnSelect}
                onFocus={handleOnFocus}
                onClear={handleOnClear}
                showIcon={false}
                placeholder={props.placeholder}
                showNoResultsText="Gathering Results"
                maxResults={200}
                autoFocus={true}
                styling={{
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                    backgroundColor: navbarTheme.palette.mode === 'light' ? 'white' : 'black',
                    boxShadow: "none",
                    hoverBackgroundColor: navbarTheme.palette.secondary.main,
                    color: navbarTheme.palette.mode === 'light' ? 'black' : 'white',
                    fontSize: "15px",
                    iconColor: "grey",
                    lineColor: "grey",
                    placeholderColor: navbarTheme.palette.primary.light,
                    clearIconMargin: "3px 8px 0 0",
                    zIndex: 4,
                    cursor: 'text',
                }}
            />
        </div>
    );
}

export default ReactAutoCompleteSearch;
