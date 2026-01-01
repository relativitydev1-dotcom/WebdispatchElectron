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

const EmailTypes = ({
    emailTypes = [],
    setEmailTypes,
    t,
    emailTypesOptions
}) => {
    const [editIndexes, setEditIndexes] = useState([]);

    // On mount: if initial emailTypes is 1 null record, set edit mode
    useEffect(() => {
        if (
            emailTypes.length === 1 &&
            Object.values(emailTypes[0]).every((v) => v === null || v === "")
        ) {
            setEditIndexes([0]);
        } else if (emailTypes.length >= 0) {
            setEmailTypes([
                ...emailTypes,
                { Type: null, Value: null }
            ]);
            setEditIndexes([emailTypes.length]); // always keep last editable
        }
    }, []);

    const handleChange = (index, field, value) => {
        const updated = [...emailTypes];
        updated[index][field] = value;
        setEmailTypes(updated);
    };

    const handleAdd = () => {
        const newIndex = emailTypes.length;
        setEmailTypes([
            ...emailTypes,
            { Type: null, Value: null }
        ]);
        setEditIndexes([newIndex]); // Make the new one editable only
    };

    const handleRemove = (index) => {
        const updated = emailTypes.filter((_, i) => i !== index);
        setEmailTypes(updated);
    };


    const toggleEdit = (index, isEditing) => {
        debugger;
        const lastIndex = emailTypes.length - 1;
        const lastItem = emailTypes[lastIndex];

        const isBlank =
            !lastItem?.Type &&
            !lastItem?.Value;

        // If editing a non-last item and last item is blank → remove the blank row
        if (index !== lastIndex && isBlank) {
            const updated = emailTypes.slice(0, lastIndex);
            setEmailTypes(updated);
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
            const newEmailTypes = [
                ...emailTypes,
                { Type: null, Value: null }
            ];
            setEmailTypes(newEmailTypes);
            setEditIndexes((prev) => [...prev, newEmailTypes.length - 1]);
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
            {emailTypes?.map((item, index) => {
                const isEditing = editIndexes.includes(index);

                return (
                    <Grid container spacing={2} key={index} alignItems="center" sx={{ mb: 1 }}>
                        <Grid item xs={3}>
                            {isEditing ? (
                                <CommonAutoComplete
                                    parentCallback={(e, val) => handleChange(index, "Type", val)}
                                    options={emailTypesOptions}
                                    value={item.Type}
                                    fieldName={t("emailType")}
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
                                    label={t("email")}
                                    fullWidth
                                    value={item.Value || ""}
                                    onChange={(e) => handleChange(index, "Value", e.target.value)}
                                />
                            ) : (
                                <>
                                    <Typography variant="caption" color="textSecondary">
                                        {t("email")}
                                    </Typography>
                                    <Typography variant="subtitle1" fontWeight={500}>
                                        {item?.Value || ""}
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
                    {t("add")} {t("email")}
                </span>
            </Button>
        </>
    );
};

export default EmailTypes;
