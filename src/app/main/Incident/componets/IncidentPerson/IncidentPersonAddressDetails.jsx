import React, { memo } from "react";
import PropTypes from "prop-types";
import { formatValues } from "src/app/main/utils/utils";

// Component to display formatted address details
const IncidentPersonAddressDetails = ({ address }) => {
  if (!address) return null;

  // Check if address is in basic format (has Address1 or Address2)
  const isNewFormat = address.Address1 || address.Address2;

  if (isNewFormat) {
    // Handle basic address format (Address1, Address2, City, State, Post_Code)
    const tertiaryAddress = formatValues([
      address.City,
      address.State,
      address.Post_Code,
    ]);

    return (
      <div className="flex flex-col gap-0">
        {address.Address1 && (
          <div className="callAddress leading-none m-0">{address.Address1}</div>
        )}
        {address.Address2 && (
          <div className="callAddress leading-none m-0">{address.Address2}</div>
        )}
        {tertiaryAddress && (
          <div className="callAddress leading-none m-0">{tertiaryAddress}</div>
        )}
      </div>
    );
  }

  // Handle original address format
  const primaryAddress = formatValues([
    address.Add_Number,
    address.AddNum_Suf,
    address.St_PreDir,
    address.St_Name,
    address.St_PosTyp,
    address.St_PosDir,
  ]);

  const secondaryAddress = formatValues([
    address.Post_Comm,
    address.State,
    address.Post_Code,
    address.PostCodeEx,
  ]);

  return (
    <div className="flex flex-col gap-0">
      {primaryAddress && (
        <div className="callAddress leading-none m-0">{primaryAddress}</div>
      )}
      {secondaryAddress && (
        <div className="callAddress leading-none m-0">{secondaryAddress}</div>
      )}
    </div>
  );
};

// PropTypes for type checking both address formats
IncidentPersonAddressDetails.propTypes = {
  address: PropTypes.oneOfType([
    PropTypes.shape({
      Add_Number: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      AddNum_Suf: PropTypes.string,
      St_PreDir: PropTypes.string,
      St_Name: PropTypes.string,
      St_PosTyp: PropTypes.string,
      St_PosDir: PropTypes.string,
      Post_Comm: PropTypes.string,
      State: PropTypes.string,
      Post_Code: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      PostCodeEx: PropTypes.string,
    }),
    PropTypes.shape({
      Address1: PropTypes.string,
      Address2: PropTypes.string,
      City: PropTypes.string,
      State: PropTypes.string,
      Post_Code: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    }),
  ]),
};

// Memoize component to prevent unnecessary re-renders
export default memo(IncidentPersonAddressDetails);
