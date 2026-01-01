import React, { useState, useEffect } from "react";
import {
  Grid,
  TextField,
  IconButton,
  Button,
  Typography,
  Link,
} from "@mui/material";
import { Delete, Edit, Visibility } from "@mui/icons-material";
import FuseSvgIcon from "@fuse/core/FuseSvgIcon";
import { iconMap } from "src/app/main/utils/utils";
import LanguageIcon from "@mui/icons-material/Language";
import CommonAutoComplete, {
  handleKeyDown,
} from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";

const SocialMediaTypes = ({
  socialMediaTypes,
  setSocialMediaTypes,
  t,
  socialMediaTypesOptions,
}) => {
  const [editIndexes, setEditIndexes] = useState([]);

  useEffect(() => {
    debugger;
    if (
      socialMediaTypes.length === 1 &&
      Object.values(socialMediaTypes[0]).every((v) => !v)
    ) {
      setEditIndexes([0]);
    } else if (
      socialMediaTypes.length > 0 &&
      !socialMediaTypes.some(
        (item) => !item.Platform && !item.Handle && !item.CustomUrl
      )
    ) {
      setSocialMediaTypes([
        ...socialMediaTypes,
        { Platform: null, Handle: null, CustomUrl: null },
      ]);
      setEditIndexes([socialMediaTypes.length]);
    } else {
      setSocialMediaTypes([
        ...socialMediaTypes,
        { Platform: null, Handle: null, CustomUrl: null },
      ]);
      setEditIndexes([socialMediaTypes.length]);
    }
  }, []);

  const handleChange = (index, field, val) => {
    const updated = [...socialMediaTypes];
    updated[index][field] = val;

    // If platform is "Other", initialize the CustomUrl field if it doesn't exist
    if (
      field === "Platform" &&
      val?.name === "Other" &&
      !updated[index].CustomUrl
    ) {
      updated[index].CustomUrl = "";
    }

    setSocialMediaTypes(updated);
  };

  const handleRemove = (index) => {
    const updated = socialMediaTypes.filter((_, i) => i !== index);
    setSocialMediaTypes(updated);
    setEditIndexes(editIndexes.filter((i) => i !== index));
  };

  const handleAdd = () => {
    const newIndex = socialMediaTypes.length;
    setSocialMediaTypes([
      ...socialMediaTypes,
      { Platform: null, Handle: "", CustomUrl: null },
    ]);
    setEditIndexes([newIndex]);
  };

  const toggleEdit = (index, isEditing) => {
    debugger;
    const lastIndex = socialMediaTypes.length - 1;
    const lastItem = socialMediaTypes[lastIndex];

    const isBlank = !lastItem?.Platform && !lastItem?.Handle;

    // If editing a non-last item and last item is blank → remove the blank row
    if (index !== lastIndex && isBlank) {
      const updated = socialMediaTypes.slice(0, lastIndex);
      setSocialMediaTypes(updated);
      setEditIndexes((prev) =>
        prev.filter((i) => i !== lastIndex).includes(index)
          ? prev.filter((i) => i !== lastIndex).filter((i) => i !== index)
          : [...prev.filter((i) => i !== lastIndex), index]
      );
      return;
    }

    // If isEditing is true and no blank row exists → add one
    if (isEditing && !isBlank) {
      const newSocialMediaTypes = [
        ...socialMediaTypes,
        { Platform: null, Handle: null, CustomUrl: null },
      ];
      setSocialMediaTypes(newSocialMediaTypes);
      setEditIndexes((prev) => [...prev, newSocialMediaTypes.length - 1]);
    }

    // Standard toggle logic
    setEditIndexes((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const getIcon = (platform) => {
    if (!platform) return LanguageIcon;
    return iconMap[platform.icon] || LanguageIcon;
  };

  const getFullUrl = (platformName, handle, customUrl) => {
    // If it's the "Other" platform type, use the custom URL
    if (platformName === "Other" && customUrl) {
      // Add https:// if not present
      if (customUrl.startsWith("http://") || customUrl.startsWith("https://")) {
        return customUrl;
      } else {
        return `https://${customUrl}`;
      }
    }

    // Otherwise use the standard URL format
    const platform = socialMediaTypesOptions.find(
      (p) => p.name === platformName
    );
    if (!platform || !handle) return "";
    return `${platform.urlPrefix}${handle}`;
  };

  return (
    <>
      {socialMediaTypes?.map((item, index) => {
        const isEditing = editIndexes.includes(index);
        const Icon = getIcon(item.Platform);
        const isOtherPlatform = item?.Platform?.name === "Other";

        return (
          <Grid
            container
            spacing={2}
            key={index}
            alignItems="center"
            sx={{ mb: 1 }}>
            <Grid item xs={3}>
              {isEditing ? (
                <CommonAutoComplete
                  parentCallback={(e, val) =>
                    handleChange(index, "Platform", val)
                  }
                  options={socialMediaTypesOptions}
                  value={item.Platform}
                  fieldName={t("platform")}
                  optionLabel="name"
                  onKeyDown={handleKeyDown}
                />
              ) : (
                <>
                  <Typography variant="caption" color="textSecondary">
                    {t("platform")}
                  </Typography>
                  <Typography variant="subtitle1" fontWeight={500}>
                    {item?.Platform?.name || ""}
                  </Typography>
                </>
              )}
            </Grid>

            <Grid item xs={5}>
              {isEditing ? (
                <TextField
                  label={t("userName")}
                  fullWidth
                  value={item.Handle || ""}
                  onChange={(e) =>
                    handleChange(index, "Handle", e.target.value)
                  }
                />
              ) : (
                <>
                  <Typography variant="caption" color="textSecondary">
                    {t("userName")}
                  </Typography>
                  <Typography variant="subtitle1" fontWeight={500}>
                    <Link
                      href={getFullUrl(
                        item?.Platform?.name,
                        item?.Handle,
                        item?.CustomUrl
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      underline="hover">
                      {item?.Handle}
                    </Link>
                  </Typography>
                </>
              )}
            </Grid>

            <Grid item xs={2}>
              <IconButton
                onClick={() => toggleEdit(index, isEditing)}
                title={isEditing ? t("save") : t("edit")}>
                {isEditing ? <Visibility /> : <Edit />}
              </IconButton>
              <IconButton
                onClick={() => handleRemove(index)}
                title={t("delete")}>
                <Delete />
              </IconButton>
            </Grid>

            {/* Custom URL field for "Other" platform type */}
            {isOtherPlatform && (
              <Grid item xs={4}>
                {isEditing ? (
                  <TextField
                    label={t("customPlatform")}
                    fullWidth
                    value={item.CustomUrl || ""}
                    onChange={(e) =>
                      handleChange(index, "CustomUrl", e.target.value)
                    }
                    placeholder="example.com"
                  />
                ) : (
                  <>
                    <Typography variant="caption" color="textSecondary">
                      {t("customUrl")}
                    </Typography>
                    <Typography variant="subtitle1" fontWeight={500}>
                      {item?.CustomUrl || ""}
                    </Typography>
                  </>
                )}
              </Grid>
            )}
          </Grid>
        );
      })}

      <Button onClick={handleAdd}>
        <FuseSvgIcon size={20}>heroicons-solid:plus-circle</FuseSvgIcon>
        <span className="ml-2 font-medium text-secondary group-hover:underline">
          {t("add")} {t("socialMedia")}
        </span>
      </Button>
    </>
  );
};

export default SocialMediaTypes;
