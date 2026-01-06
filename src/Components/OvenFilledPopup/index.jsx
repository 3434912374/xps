import React from 'react';
import './index.scss';

const OvenFilledPopup = ({ duration = 0, durationLabel = '' }) => {
  return (
    <div className="oven-filled-popup">
      <div className="info-box">
        {durationLabel}: {duration} min
      </div>
    </div>
  );
};

export default OvenFilledPopup;