import React, { useState, useEffect } from 'react';

const DateTimeComponent = () => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 格式化日期和时间
  const formatDate = (date) => {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div style={styles.container}>
      <div style={styles.date}>{formatDate(currentTime)}</div>
      <div style={styles.time}>{formatTime(currentTime)}</div>
    </div>
  );
};

const styles = {
  container: {
    paddingTop:"40px",
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    color:"#fff",
    borderRadius: '10px',
    fontFamily: 'Arial, sans-serif'
  },
  date: {
    fontWeight: 'bold',
    color:"#fff",
    width:"350px",
    fontSize:"32px",
    marginBottom: '10px'
  },
  time: {
    fontSize: '32px',
    fontWeight: 'bold',
    color:"#fff",

  }
};

export default DateTimeComponent;