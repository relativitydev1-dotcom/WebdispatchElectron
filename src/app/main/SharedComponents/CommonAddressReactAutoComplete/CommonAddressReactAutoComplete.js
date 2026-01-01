import React, { useEffect, useState } from 'react';
import { ReactSearchAutocomplete } from 'react-search-autocomplete';
import axios from 'axios';
import { decrypt, encrypt } from "src/app/security";
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import { useSelector } from "react-redux";
import { useTranslation } from 'react-i18next';

const CommonAddressReactAutoComplete = ({
    onSelect,
    handleClear,
}) => {
    const [items, setItems] = useState([]);
    const { t } = useTranslation("languageConfig");
    const navbarTheme = useSelector(selectNavbarTheme);
    const user = useSelector(({ auth }) => auth.user);

    const search = (async (search) => {
        try {
            // Construct dynamic URL 
            const body = {
                searchText: search || "",
                stateCode: user?.data?.state?.toUpperCase() || "",
            };
            const dynamicUrl = `admin/api/masterAddressPointDetail/searchMasterAddress`;

            const response = await axios.post(dynamicUrl, encrypt(JSON.stringify(body)), {
                headers: {
                    "Content-Type": "application/json",
                },
            });
            if (response.status === 200) {
                const decryptedData = await JSON.parse(decrypt(response.data));
                const data = await decryptedData.map((item) => ({
                    ...item,
                    name: nameFormatter(item), // Use dynamic name formatter
                }));
                setItems(data);
            } else {
                const decryptedData = JSON.parse(decrypt(response.response.data));
                setItems([]);
            }
        } catch (error) {
            setItems([]);
            console.error("Error fetching data:", error);
        }
    });

    const nameFormatter = (item) => {
        try {
            console.log(JSON.stringify(item));
            switch (item.Type) {
                case 'Point':
                    return `${item.Add_Number ? item.Add_Number : ''} ${item.AddNum_Suf ? item.AddNum_Suf + ', ' : ''} ${item.St_PreDir ? item.St_PreDir + ', ' : ''} ${item.StNam_Full ? item.StNam_Full + ', ' : ''} ${item.St_PosDir ? item.St_PosDir + ', ' : ''} ${item.AddressBuilding ? item.AddressBuilding + ', ' : ''} ${item.UnitPreType ? item.UnitPreType : ''} ${item.Unit ? item.Unit + ', ' : ''} ${item.Post_Comm ? item.Post_Comm + ', ' : ''} ${item.County ? item.County + ', ' : ''} ${item.State ? item.State : ''} ${item.Post_Code ? item.Post_Code : ''}`;
                case 'Organization':
                    return `${item.BusinessName} ${item.Add_Number ? item.Add_Number : ''}  ${item.AddNum_Suf ? item.AddNum_Suf + ', ' : ''} ${item.St_PreDir ? item.St_PreDir + ', ' : ''} ${item.StNam_Full ? item.StNam_Full + ', ' : ''} ${item.St_PosDir ? item.St_PosDir + ', ' : ''} ${item.AddressBuilding ? item.AddressBuilding + ', ' : ''} ${item.UnitPreType ? item.UnitPreType : ''} ${item.Unit ? item.Unit + ', ' : ''} ${item.Post_Comm ? item.Post_Comm + ', ' : ''} ${item.County ? item.County + ', ' : ''} ${item.State ? item.State : ''} ${item.Post_Code ? item.Post_Code : ''}`;
                case 'Intersection':
                    return `${item.StNam_Full} ${item.Post_Comm ? item.Post_Comm + ', ' : ''} ${item.County ? item.County + ', ' : ''} ${item.State ? item.State : ''} ${item.Post_Code ? item.Post_Code : ''}`;
                default: return '';
            }
        } catch (error) {

        };


    };

    const handleOnSearch = (string) => {
        search(string);
    };

    const handleOnHover = (result) => {
        console.log(result);
    };

    const handleOnSelect = (item) => {
        onSelect(item);
    };

    const handleOnClear = () => {
        setItems([]);
        handleClear();
    };

    const formatResult = (item) => {
        return (
            <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
                <tbody>
                    <tr>
                        <td
                            style={{
                                fontWeight: "bold",
                                textAlign: "left",
                                padding: "8px",
                                width: "200px", // Set a fixed width
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                            }}
                        >
                            {item.name}
                        </td>
                    </tr>
                </tbody>
            </table>
        );
    };

    //For removing the auto suggestion
    const onFocus = (event) => {
        event.target.setAttribute('autocomplete', 'new-password');
    };

    return (
        <ReactSearchAutocomplete
            items={items}
            inputDebounce={700}
            onSearch={handleOnSearch}
            onClear={handleOnClear}
            onHover={handleOnHover}
            onSelect={handleOnSelect}
            autoFocus={true}
            onFocus={onFocus}
            formatResult={formatResult}
            maxResults={100}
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
                height: "40px",
            }}
            placeholder={t("searchForAddress")}
        />
    );
};

export default CommonAddressReactAutoComplete;
