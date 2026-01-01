import { Autocomplete, TextField } from "@mui/material";
import { makeStyles } from "@mui/styles";
import { forwardRef } from "react";

const useStyles = makeStyles((theme) => ({
  paperHeight: {
    maxHeight: "none",
    overflowY: "visible",
  },
  listbox: {
    maxHeight: 230,
    overflowY: "auto",
  },
}));

export const handleKeyDown = (event, data, optionLabel, handleChange) => {
  if (event.key === "Tab") {
    const listboxNode = document.querySelector('[role="listbox"]');
    if (listboxNode) {
      const activeOption = listboxNode.querySelector(
        '[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]'
      );
      if (activeOption) {
        const selectedItem = data.find(
          (option) => option[optionLabel] === activeOption.innerText
        );
        if (selectedItem) {
          handleChange(null, selectedItem);
        }
      }
    }
  }
};

const CommonAutoComplete = forwardRef((props, ref) => {
  const classes = useStyles();

  const handleChange = (event, newValue) => {
    if (props.onChange) {
      props.onChange(newValue); // Standard onChange for react-hook-form
    }
    if (props.parentCallback) {
      props.parentCallback(event, newValue); // Legacy callback
    }
  };

  const handleInputChange = (event, inputValue) => {
    if (!inputValue) return;

    const inputStr = inputValue.toString().toLowerCase();
    const matchedOptions = props.options.filter((option) => {
      const optionLabel = option[props.optionLabel];
      return optionLabel.toString().toLowerCase().startsWith(inputStr);
    });

    if (Array.isArray(matchedOptions) && matchedOptions.length === 1) {
      handleChange(null, matchedOptions[0]);
    }
  };

  return (
    <Autocomplete
      autoComplete="new-password"
      disablePortal={false}
      disabled={props.disabled}
      id="commonAutocomplete"
      onChange={handleChange}
      onInputChange={handleInputChange}
      filterOptions={(options, { inputValue }) =>
        options
          .filter((option) => {
            const label = option[props.optionLabel];
            if (typeof label === "string") {
              return label.toLowerCase().includes(inputValue.toLowerCase());
            } else if (typeof label === "number") {
              return label.toString().includes(inputValue);
            }
            return false;
          })
          .slice(0, 100)
      }
      options={props.options || []} // Ensure default empty array
      value={props.value || null} // Safeguard for null value
      classes={{ paper: classes.paperHeight, listbox: classes.listbox }}
      getOptionLabel={(option) => option[props.optionLabel] || ""}
      onKeyDown={(event) =>
        props.onKeyDown(event, props.options, props.optionLabel, handleChange)
      }
      renderInput={(params) => (
        <TextField
          {...params}
          label={props.fieldName}
          InputProps={{
            ...params.InputProps,
            disableUnderline: true,
          }}
          inputRef={ref}
        />
      )}
    />
  );
});

export default CommonAutoComplete;
