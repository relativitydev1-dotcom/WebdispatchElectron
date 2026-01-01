import moment from 'moment';
import { useTranslation } from "react-i18next";



const DateOfBirthDisplay = ({ person }) => {
  const { t } = useTranslation("languageConfig");
  const ageDisplayMap = {
    "BB": t("baby"),
    "NB": t("newborn"),
    "NN": t("neonatal")
  };

  if ((person?.DateOfBirth || person?.DateOfBirth?.length > 0) && person.AgeType === "DB") {
    return <span>{`${t("dob")} -  ${moment(new Date(person.DateOfBirth)).format('MM/DD/YYYY')} ${t("age")}: ${person.Age}, `}</span>;
  }

  if (person?.AgeType === "RA" && person?.ageFrom && person?.ageTo) {
    return <span>{`${t("age")}: ${person.ageFrom}-${person.ageTo}, `}</span>;
  }

  if (person?.AgeType && Object.keys(ageDisplayMap).includes(person.AgeType)) {
    return <span>{`${ageDisplayMap[person.AgeType]}, `}</span>;
  }

  return <span>{`${t("age")}: ${t("unknown")}, `}</span>;
};

export default DateOfBirthDisplay;
