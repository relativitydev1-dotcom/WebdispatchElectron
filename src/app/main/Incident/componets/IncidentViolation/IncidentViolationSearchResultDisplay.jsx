const IncidentViolationSearchResultDisplay = ({ item }) => {
  return (
    <div className="flex">
      <div className="p-4 truncate font-bold w-[150px]">{item.statute}</div>
      <div className="p-4 truncate font-bold w-[100px]">{item.nibrs}</div>
      <div className="p-4 truncate">{item.name}</div>
    </div>
  );
};

export default IncidentViolationSearchResultDisplay;
