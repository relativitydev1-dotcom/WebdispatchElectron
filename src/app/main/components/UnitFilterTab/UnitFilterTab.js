import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import Button from "@mui/material/Button";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Checkbox from "@mui/material/Checkbox";
import ButtonGroup from "@mui/material/ButtonGroup";
import { useEffect, useState } from "react";
import "./UnitFilterTab.css";

const fw_40 = {
    fontWeight: '400',
    fontSize: '12px'
};
const fw_4 = {
    fontWeight: '400',
    fontSize: '10px'
};

function UnitFilter(props) {
    const { t } = useTranslation('languageConfig');
    const branchList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.branchList);

    const [windowWidth, setWindowWidth] = useState(window.innerWidth);

    useEffect(() => {
        const handleResize = () => setWindowWidth(window.innerWidth);

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <>
            <div className={props.classes.buttonGroupRoot}>
                <ButtonGroup
                    className="unitFilterbtn"
                    size="small"
                    color="secondary"
                    variant="contained"
                    fullWidth={true}
                    aria-label="small contained  secondary  button group"
                >
                    {branchList.length === props.checked.length ? (
                        <Button
                            style={{ margin: "1px" }}
                            onClick={() => props.setChecked([])}
                            className={window.innerWidth < 1612
                                ? "unitlabel1366"
                                : "unitlabel"}
                        >
                            {t("deselectAll")}
                        </Button>
                    ) : (
                        <Button
                            style={{ margin: "1px" }}
                            onClick={() => props.setChecked(branchList)}
                            className={window.innerWidth < 1612
                                ? "unitlabel1366"
                                : "unitlabel"}
                        >
                            {t("selectAll")}
                        </Button>
                    )}
                    <Button
                        style={{ margin: "1px" }}
                        onClick={() => props.saveBranchFilter()}
                        className={window.innerWidth < 1612
                            ? "unitlabel1366"
                            : "unitlabel"}
                    >
                        {t("applyFilter")}
                    </Button>
                </ButtonGroup>
            </div>
            <List
                className={props.classes.branchListroot}
            >
                {branchList.slice().sort((a, b) => a.branchName.localeCompare(b.branchName))
                    .map((value) => {
                        const labelId = `checkbox-list-label-${value.branchID}`;
                        return (
                            <ListItem
                                key={value.branchID}
                                role={undefined}
                                dense
                                button
                                className={window.innerWidth < 1612
                                    ? "unitlabel1366"
                                    : "unitlabel"}
                                onClick={props.handleToggle(value)}
                            >
                                <ListItemText
                                    primaryTypographyProps={window.innerWidth < 1612 ? { fontSize: "12px" } : { fontSize: "14px" }}
                                    id={labelId} primary={value.branchName} />
                                <ListItemIcon>
                                    <Checkbox
                                        edge="end"
                                        checked={props.checked.indexOf(value) !== -1}
                                        tabIndex={-1}
                                        disableRipple
                                        inputProps={{ "aria-labelledby": labelId }}
                                    />
                                </ListItemIcon>
                            </ListItem>
                        );
                    })}
            </List>
        </>
    );
}

export default UnitFilter;