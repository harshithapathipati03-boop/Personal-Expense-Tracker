import React from "react";
import "./CustomAlert.css";

function CustomAlert({ message, type, onClose }) {
  return (
    <div className="overlay">
      <div className={`popup ${type}`}>
        <h3>{type === "success" ? "Success ✅" : "Error ❌"}</h3>
        <p>{message}</p>
        <button onClick={onClose}>OK</button>
      </div>
    </div>
  );
}

export default CustomAlert;