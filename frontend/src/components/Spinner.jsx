const Spinner = ({ size = "md", text = "Loading..." }) => {
  const sizes = { sm: "24px", md: "40px", lg: "60px" };
  return (
    <div className="spinner-container">
      <div className="spinner" style={{ width: sizes[size], height: sizes[size] }} />
      {text && <p className="spinner-text">{text}</p>}
    </div>
  );
};

export default Spinner;
