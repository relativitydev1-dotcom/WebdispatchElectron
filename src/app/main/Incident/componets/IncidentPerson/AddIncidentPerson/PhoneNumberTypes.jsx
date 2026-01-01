import React, { useState, useEffect } from "react";
import {
    Grid,
    TextField,
    IconButton,
    Button,
    Typography
} from "@mui/material";
import { Delete, Edit, Visibility } from "@mui/icons-material";
import FuseSvgIcon from "@fuse/core/FuseSvgIcon";
import CommonAutoComplete, { handleKeyDown } from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";

const PhoneNumberTypes = ({
    phoneNumbers = [],
    setPhoneNumbers,
    t,
    phoneNumberOptions
}) => {
    const [editIndexes, setEditIndexes] = useState([]);

    // On mount: if initial phoneNumbers is 1 null record, set edit mode
    useEffect(() => {
        if (
            phoneNumbers.length === 1 &&
            Object.values(phoneNumbers[0]).every((v) => v === null || v === "")
        ) {
            setEditIndexes([0]);
        } else if (phoneNumbers.length >= 0) {
            setPhoneNumbers([
                ...phoneNumbers,
                { Type: null, Value: null, Extension: null }
            ]);
            setEditIndexes([phoneNumbers.length]); // always keep last editable
        }
    }, []);

    const handleChange = (index, field, value) => {
        const updated = [...phoneNumbers];
        updated[index][field] = value;
        setPhoneNumbers(updated);
    };

    const handleAdd = () => {
        const newIndex = phoneNumbers.length;
        setPhoneNumbers([
            ...phoneNumbers,
            { Type: null, Value: null, Extension: null }
        ]);
        setEditIndexes([newIndex]); // Make the new one editable only
    };

    const handleRemove = (index) => {
        const updated = phoneNumbers.filter((_, i) => i !== index);
        setPhoneNumbers(updated);
    };



    const toggleEdit = (index, isEditing) => {
        const lastIndex = phoneNumbers.length - 1;
        const lastItem = phoneNumbers[lastIndex];

        const isBlank =
            !lastItem?.Type &&
            !lastItem?.Value &&
            !lastItem?.Extension;

        // If editing a non-last item and last item is blank → remove the blank row
        if (index !== lastIndex && isBlank) {
            const updated = phoneNumbers.slice(0, lastIndex);
            setPhoneNumbers(updated);
            setEditIndexes((prev) =>
                prev
                    .filter((i) => i !== lastIndex)
                    .includes(index)
                    ? prev.filter((i) => i !== lastIndex).filter((i) => i !== index)
                    : [...prev.filter((i) => i !== lastIndex), index]
            );
            return;
        }

        // If isEditing is true and no blank row exists → add one
        if (isEditing && !isBlank) {
            const newPhoneNumbers = [
                ...phoneNumbers,
                { Type: null, Value: null, Extension: null }
            ];
            setPhoneNumbers(newPhoneNumbers);
            setEditIndexes((prev) => [...prev, newPhoneNumbers.length - 1]);
        }

        // Standard toggle logic
        setEditIndexes((prev) =>
            prev.includes(index)
                ? prev.filter((i) => i !== index)
                : [...prev, index]
        );
    };




    return (
        <>
            {phoneNumbers?.map((item, index) => {
                const isEditing = editIndexes.includes(index);

                return (
                    <Grid container spacing={2} key={index} alignItems="center" sx={{ mb: 1 }}>
                        <Grid item xs={3}>
                            {isEditing ? (
                                <CommonAutoComplete
                                    parentCallback={(e, val) => handleChange(index, "Type", val)}
                                    options={phoneNumberOptions}
                                    value={item.Type}
                                    fieldName={t("phoneType")}
                                    optionLabel="name"
                                    onKeyDown={handleKeyDown}
                                />
                            ) : (

                                <>
                                    <Typography variant="caption" color="textSecondary">
                                        {t("type")}
                                    </Typography>
                                    <Typography variant="subtitle1" fontWeight={500}>
                                        {item?.Type?.name || ""}
                                    </Typography>
                                </>
                            )}
                        </Grid>

                        <Grid item xs={4}>
                            {isEditing ? (
                                <TextField
                                    label={t("phoneNumber")}
                                    fullWidth
                                    value={item.Value || ""}
                                    onChange={(e) => handleChange(index, "Value", e.target.value)}
                                />
                            ) : (
                                <>
                                    <Typography variant="caption" color="textSecondary">
                                        {t("Number")}
                                    </Typography>
                                    <Typography variant="subtitle1" fontWeight={500}>
                                        {item?.Value || ""}
                                    </Typography>
                                </>
                            )}
                        </Grid>

                        <Grid item xs={3}>
                            {isEditing ? (
                                <TextField
                                    label={t("extension")}
                                    fullWidth
                                    value={item.Extension || ""}
                                    onChange={(e) => handleChange(index, "Extension", e.target.value)}
                                />
                            ) : (
                                <>
                                    <Typography variant="caption" color="textSecondary">
                                        {t("Extension")}
                                    </Typography>
                                    <Typography variant="subtitle1" fontWeight={500}>
                                        {item?.Extension || ""}
                                    </Typography>
                                </>
                            )}
                        </Grid>

                        <Grid item xs={2}>
                            <IconButton onClick={() => toggleEdit(index, isEditing)} title={isEditing ? t("save") : t("edit")}>
                                {isEditing ? <Visibility /> : <Edit />}
                            </IconButton>
                            <IconButton onClick={() => handleRemove(index)} title={t("delete")}>
                                <Delete />
                            </IconButton>
                        </Grid>
                    </Grid>
                );
            })}

            <Button onClick={handleAdd}>
                <FuseSvgIcon size={20}>heroicons-solid:plus-circle</FuseSvgIcon>
                <span className="ml-2 font-medium text-secondary group-hover:underline">
                    {t("add")} {t("phoneNumber")}
                </span>
            </Button>
        </>
    );
};

export default PhoneNumberTypes;
