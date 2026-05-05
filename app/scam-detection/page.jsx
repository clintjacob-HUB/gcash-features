'use client';

import { useState, useEffect, useRef } from 'react';

export default function ScamDetectionPage() {
  // ========== STATE VARIABLES ==========
  const [currentScreen, setCurrentScreen] = useState(1);
  const [mobileNumber, setMobileNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [checkingTimeout, setCheckingTimeout] = useState(null);

  // ========== NAVIGATION ==========
  const goToScreen = (screenNumber) => {
    setCurrentScreen(screenNumber);

    // Auto-progress from checking screen (screen 2)
    if (screenNumber === 2) {
      const timeout = setTimeout(() => {
        goToScreen(3);
      }, 3000);
      setCheckingTimeout(timeout);
    }
  };

  // ========== NUMPAD HANDLERS ==========
  const handleNumpadClick = (value) => {
    // Determine which input is active
    let targetInput = 'mobile';
    
    if (mobileNumber.length >= 11 && !amount) {
      targetInput = 'amount';
    } else if (mobileNumber.length > 0 && !amount) {
      // If mobile has something but amount is empty, check if we should switch
      if (mobileNumber.length >= 11) {
        targetInput = 'amount';
      } else {
        targetInput = 'mobile';
      }
    } else if (amount) {
      targetInput = 'amount';
    }

    if (value === '⌫') {
      // Backspace
      if (targetInput === 'mobile') {
        setMobileNumber(prev => prev.slice(0, -1));
      } else {
        setAmount(prev => prev.slice(0, -1));
      }
    } else if (value === '•') {
      // Decimal point
      if (targetInput === 'amount' && !amount.includes('.')) {
        setAmount(prev => prev + '.');
      }
    } else {
      // Number
      if (targetInput === 'amount') {
        let newValue = amount + value;
        if (newValue.length <= 10) {
          setAmount(newValue);
        }
      } else {
        let newValue = mobileNumber + value;
        if (newValue.length <= 11) {
          setMobileNumber(newValue);
        }
      }
    }
  };

  // Format mobile number for display
  const getFormattedMobile = () => {
    const cleanValue = mobileNumber.replace(/\D/g, '');
    if (cleanValue.length <= 4) {
      return cleanValue;
    } else if (cleanValue.length <= 7) {
      return cleanValue.slice(0, 4) + ' ' + cleanValue.slice(4);
    } else {
      return cleanValue.slice(0, 4) + ' ' + cleanValue.slice(4, 7) + ' ' + cleanValue.slice(7, 11);
    }
  };

  // Format amount for display
  const getFormattedAmount = () => {
    const cleanValue = amount.replace(/[^\d.]/g, '');
    if (cleanValue === '') return '';
    const num = parseFloat(cleanValue);
    if (isNaN(num)) return '';
    return num.toFixed(2);
  };

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (checkingTimeout) clearTimeout(checkingTimeout);
    };
  }, [checkingTimeout]);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key >= '0' && event.key <= '9') {
        handleNumpadClick(event.key);
      } else if (event.key === 'Backspace') {
        handleNumpadClick('⌫');
      } else if (event.key === 'Enter') {
        if (currentScreen === 1) {
          goToScreen(2);
        } else if (currentScreen === 5) {
          goToScreen(1);
        }
      } else if (event.key === 'ArrowLeft') {
        if (currentScreen === 2 || currentScreen === 3 || currentScreen === 4 || currentScreen === 5) {
          goToScreen(1);
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [currentScreen, mobileNumber, amount]);

  // ========== RENDER ==========
  return (
    <div className="scam-detection-app">
      <div className="phone">
        <div className="status-bar">9:41</div>

        {/* SCREEN 1: Send Money */}
        {currentScreen === 1 && (
          <div className="screen active">
            <div className="screen-header blue">
              <button className="back-btn" onClick={() => {}}>←</button>
              <h1>Send Money</h1>
            </div>
            <div className="screen-content">
              <div className="form-section">
                <label>Enter Recipient Details</label>
                <div className="input-group">
                  <span className="label-text">Mobile Number</span>
                  <div className="input-field">
                    <input 
                      type="text" 
                      placeholder="0917 123 4567" 
                      value={getFormattedMobile()}
                      onChange={(e) => {}}
                      readOnly
                    />
                    <span className="icon">👤</span>
                  </div>
                </div>
                <div className="input-group">
                  <span className="label-text">Enter Amount</span>
                  <div className="input-field">
                    <span className="currency">₱</span>
                    <input 
                      type="text" 
                      placeholder="500.00" 
                      value={getFormattedAmount()}
                      onChange={(e) => {}}
                      readOnly
                    />
                  </div>
                </div>
              </div>
              <button className="btn-primary" onClick={() => goToScreen(2)}>Next</button>
              <div className="numpad">
                <button onClick={() => handleNumpadClick('1')}>1</button>
                <button onClick={() => handleNumpadClick('2')}>2</button>
                <button onClick={() => handleNumpadClick('3')}>3</button>
                <button onClick={() => handleNumpadClick('4')}>4</button>
                <button onClick={() => handleNumpadClick('5')}>5</button>
                <button onClick={() => handleNumpadClick('6')}>6</button>
                <button onClick={() => handleNumpadClick('7')}>7</button>
                <button onClick={() => handleNumpadClick('8')}>8</button>
                <button onClick={() => handleNumpadClick('9')}>9</button>
                <button onClick={() => handleNumpadClick('•')}>•</button>
                <button onClick={() => handleNumpadClick('0')}>0</button>
                <button onClick={() => handleNumpadClick('⌫')}>⌫</button>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 2: Scam Checking */}
        {currentScreen === 2 && (
          <div className="screen active">
            <div className="screen-header blue">
              <button className="back-btn" onClick={() => goToScreen(1)}>←</button>
              <h1>Send Money</h1>
            </div>
            <div className="screen-content">
              <div className="checking-container">
                <div className="checking-icon">
                  <svg width="80" height="80" viewBox="0 0 80 80">
                    <defs>
                      <style>
                        {`
                          @keyframes pulse-animation {
                            0%, 100% { opacity: 1; }
                            50% { opacity: 0.5; }
                          }
                          .pulse { animation: pulse-animation 1.5s infinite; }
                        `}
                      </style>
                    </defs>
                    <rect x="15" y="15" width="50" height="50" rx="8" fill="#1E88E5" className="pulse"/>
                    <circle cx="50" cy="35" r="8" fill="white"/>
                    <path d="M 50 45 Q 45 55 40 50" stroke="white" strokeWidth="2" fill="none"/>
                    <circle cx="65" cy="50" r="12" fill="none" stroke="white" strokeWidth="2" opacity="0.5"/>
                  </svg>
                </div>
                <h2>Checking Recipient...</h2>
                <p>We're checking for any scam or reported issues.</p>
                <div className="progress-bar">
                  <div className="progress-fill"></div>
                </div>
                <p className="loading-text">Please wait...</p>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 3: Scam Alert */}
        {currentScreen === 3 && (
          <div className="screen active">
            <div className="screen-header blue">
              <button className="back-btn" onClick={() => goToScreen(1)}>←</button>
              <h1>Scam Detection</h1>
            </div>
            <div className="screen-content">
              <div className="alert-container">
                <div className="alert-icon">
                  <svg width="60" height="60" viewBox="0 0 60 60">
                    <path d="M 30 5 L 55 50 L 5 50 Z" fill="#EF5350" stroke="#C62828" strokeWidth="2"/>
                    <text x="30" y="40" fontSize="28" fill="white" textAnchor="middle">!</text>
                  </svg>
                </div>
                <h2 className="alert-title">Potential Scam Alert!</h2>
                <p className="alert-text">This number has received multiple complaints from other GCash users.</p>
                
                <div className="reports-summary">
                  <div className="report-item">
                    <span className="report-icon">🚨</span> 12 Users Reported
                  </div>
                  <div className="report-item">
                    <span className="report-icon">🚨</span> Recent Reports: Today
                  </div>
                  <div className="report-item">
                    <span className="report-icon">📍</span> Common Issue: Didn't Receive Item / Payment
                  </div>
                </div>

                <div className="tip-box">
                  <span className="tip-icon">✓</span>
                  <div>
                    <h3>Stay Safe Tip</h3>
                    <p>Only send money to people you trust. Scammers often ask for advance payments.</p>
                  </div>
                </div>
              </div>
              <button className="btn-secondary" onClick={() => goToScreen(1)}>Go Back</button>
              <button className="btn-link" onClick={() => goToScreen(4)}>Proceed Anyway</button>
            </div>
          </div>
        )}

        {/* SCREEN 4: Proceed Anyway (Confirmation) */}
        {currentScreen === 4 && (
          <div className="screen active">
            <div className="screen-header dark">
              <button className="back-btn" onClick={() => goToScreen(3)}>←</button>
              <h1>Scam Detection</h1>
            </div>
            <div className="screen-content dark-content">
              <div className="modal-overlay">
                <div className="modal">
                  <button className="modal-close" onClick={() => goToScreen(3)}>✕</button>
                  <div className="modal-icon">
                    <svg width="60" height="60" viewBox="0 0 60 60">
                      <circle cx="30" cy="30" r="28" fill="#FFC107" stroke="none"/>
                      <text x="30" y="40" fontSize="32" fill="white" textAnchor="middle" fontWeight="bold">!</text>
                    </svg>
                  </div>
                  <h2 className="modal-title">Are you sure you want to continue?</h2>
                  <p className="modal-text">You're about to send money to a number with reported issues.</p>
                  <button className="btn-primary" onClick={() => goToScreen(5)}>Yes, Proceed</button>
                  <button className="btn-text" onClick={() => goToScreen(3)}>Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 5: Safe to Send */}
        {currentScreen === 5 && (
          <div className="screen active">
            <div className="screen-header blue">
              <button className="back-btn" onClick={() => goToScreen(1)}>←</button>
              <h1>Scam Detection</h1>
            </div>
            <div className="screen-content">
              <div className="success-container">
                <div className="success-icon">
                  <svg width="80" height="80" viewBox="0 0 80 80">
                    <path d="M 10 40 L 30 60 L 70 20" stroke="#4CAF50" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M 15 20 L 45 20 L 65 40 L 45 60 L 15 60 Z" fill="none" stroke="#4CAF50" strokeWidth="2"/>
                  </svg>
                </div>
                <h2 className="success-title">Looks Safe!</h2>
                <p className="success-text">No scam reports found. You can send with confidence.</p>
                
                <div className="recipient-box">
                  <span className="recipient-avatar">👤</span>
                  <div className="recipient-info">
                    <h3>Recipient</h3>
                    <p>Juan Dela Cruz</p>
                    <p className="phone-number">{getFormattedMobile() || '0917 123 4567'}</p>
                  </div>
                </div>
              </div>
              <button className="btn-primary" onClick={() => goToScreen(1)}>Continue to Send</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}