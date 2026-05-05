'use client';

import { useState, useEffect, useRef } from 'react';

export default function SpendingLimitPage() {
  // ========== STATE VARIABLES ==========
  const [monthlyLimit, setMonthlyLimit] = useState(10000);
  const [totalSpent, setTotalSpent] = useState(7000);
  const [currentYear, setCurrentYear] = useState(2025);
  const [currentMonth, setCurrentMonth] = useState(3);
  const [torchOn, setTorchOn] = useState(false);
  const [activeScreen, setActiveScreen] = useState('homeScreen');
  
  // Refs for camera
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  
  // Data for different months
  const monthData = {
    "April 2025": { total: 7000, limit: 10000, transactions: [
      { date: "Apr 02", desc: "Grocery Store", amount: 1200 },
      { date: "Apr 02", desc: "Online Shop", amount: 800 },
      { date: "Apr 02", desc: "Restaurant", amount: 950 },
      { date: "Apr 02", desc: "Electric Bill", amount: 1500 }
    ]},
    "March 2025": { total: 8500, limit: 10000, transactions: [
      { date: "Mar 05", desc: "Groceries", amount: 2500 },
      { date: "Mar 10", desc: "Internet Bill", amount: 1500 },
      { date: "Mar 15", desc: "Restaurant", amount: 1200 },
      { date: "Mar 20", desc: "Shopping", amount: 2000 },
      { date: "Mar 25", desc: "Pharmacy", amount: 1300 }
    ]},
    "February 2025": { total: 6200, limit: 10000, transactions: [
      { date: "Feb 05", desc: "Groceries", amount: 2000 },
      { date: "Feb 10", desc: "Electric Bill", amount: 1500 },
      { date: "Feb 15", desc: "Dining", amount: 1200 },
      { date: "Feb 20", desc: "Shopping", amount: 1500 }
    ]},
    "January 2025": { total: 9100, limit: 10000, transactions: [
      { date: "Jan 05", desc: "Groceries", amount: 3000 },
      { date: "Jan 10", desc: "Water Bill", amount: 800 },
      { date: "Jan 15", desc: "Restaurant", amount: 1500 },
      { date: "Jan 20", desc: "Shopping", amount: 2000 },
      { date: "Jan 25", desc: "Pharmacy", amount: 1800 }
    ]},
    "December 2024": { total: 7800, limit: 10000, transactions: [
      { date: "Dec 05", desc: "Christmas Groceries", amount: 3500 },
      { date: "Dec 10", desc: "Gifts", amount: 2500 },
      { date: "Dec 15", desc: "Restaurant", amount: 1800 }
    ]}
  };

  // ========== HELPER FUNCTIONS ==========
  const remaining = monthlyLimit - totalSpent;
  const percentage = (totalSpent / monthlyLimit) * 100;

  // ========== SCREEN NAVIGATION ==========
  const showScreen = (screenId) => {
    setActiveScreen(screenId);
    
    // Clean up camera when leaving QR screen
    if (screenId !== 'qrScreen' && streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    if (screenId === 'homeScreen') {
      checkAndShowLimitWarning();
    }
    if (screenId === 'historyScreen') {
      updateHistoryDisplay();
    }
  };

  // ========== DASHBOARD FUNCTIONS ==========
  const checkAndShowLimitWarning = () => {
    const remainingAmount = monthlyLimit - totalSpent;
    if (totalSpent > monthlyLimit) {
      setActiveScreen('limitReachedScreen');
    } else if (remainingAmount <= 1000 && remainingAmount > 0) {
      document.getElementById('warningModal')?.classList.add('active');
    }
  };

  const closeWarning = () => {
    document.getElementById('warningModal')?.classList.remove('active');
  };

  const closeWarningAndReview = () => {
    document.getElementById('warningModal')?.classList.remove('active');
    setActiveScreen('historyScreen');
  };

  const showEditLimit = () => {
    setActiveScreen('editLimitScreen');
  };

  const pauseLimit = () => {
    alert('Limit paused temporarily. You can continue spending without restrictions until you resume.');
  };

  // ========== LIMIT EDITING ==========
  const incrementAmount = () => {
    let currentAmount = parseInt(document.getElementById('sliderAmount')?.innerText.replace(/,/g, '') || monthlyLimit);
    let newAmount = currentAmount + 500;
    if (newAmount <= 50000) {
      document.getElementById('sliderAmount').innerText = newAmount.toLocaleString();
      document.getElementById('limitSlider').value = newAmount;
    }
  };

  const decrementAmount = () => {
    let currentAmount = parseInt(document.getElementById('sliderAmount')?.innerText.replace(/,/g, '') || monthlyLimit);
    let newAmount = currentAmount - 500;
    if (newAmount >= 1000) {
      document.getElementById('sliderAmount').innerText = newAmount.toLocaleString();
      document.getElementById('limitSlider').value = newAmount;
    }
  };

  const updateSliderAmount = (value) => {
    document.getElementById('sliderAmount').innerText = parseInt(value).toLocaleString();
  };

  const saveNewLimit = () => {
    const newLimit = parseInt(document.getElementById('limitSlider').value);
    setMonthlyLimit(newLimit);
    setActiveScreen('homeScreen');
  };

  const selectPeriod = (period, e) => {
    const tabs = document.querySelectorAll('.period-tab');
    tabs.forEach(tab => tab.classList.remove('active'));
    e.target.classList.add('active');
  };

  // ========== HISTORY FUNCTIONS ==========
  const updateHistoryDisplay = () => {
    const monthName = monthNames[currentMonth];
    const monthKey = `${monthName} ${currentYear}`;
    
    const monthHeader = document.getElementById('currentMonthYear');
    if (monthHeader) monthHeader.innerHTML = `${monthName} ${currentYear}`;
    
    let data = monthData[monthKey];
    
    const historyTotalSpan = document.getElementById('historyTotalSpent');
    const historyLimitSpan = document.getElementById('historyLimit');
    const transactionList = document.getElementById('transactionList');
    
    if (!data) {
      if (historyTotalSpan) historyTotalSpan.innerText = "0";
      if (historyLimitSpan) historyLimitSpan.innerText = monthlyLimit;
      if (transactionList) {
        transactionList.innerHTML = `
          <div style="text-align: center; padding: 40px; color: #8e8e93;">
            <i class="fa-regular fa-calendar" style="font-size: 48px; margin-bottom: 16px; display: block;"></i>
            <p>No transactions for ${monthName} ${currentYear}</p>
          </div>
        `;
      }
      return;
    }
    
    if (historyTotalSpan) historyTotalSpan.innerText = data.total.toLocaleString();
    if (historyLimitSpan) historyLimitSpan.innerText = data.limit.toLocaleString();
    
    if (transactionList) {
      transactionList.innerHTML = '';
      let lastDate = '';
      data.transactions.forEach(trans => {
        if (trans.date !== lastDate) {
          const dateDiv = document.createElement('div');
          dateDiv.className = 'transaction-date';
          dateDiv.innerText = trans.date;
          transactionList.appendChild(dateDiv);
          lastDate = trans.date;
        }
        const itemDiv = document.createElement('div');
        itemDiv.className = 'transaction-item';
        itemDiv.innerHTML = `<span>${trans.desc}</span><span>₱ ${trans.amount.toLocaleString()}</span>`;
        transactionList.appendChild(itemDiv);
      });
    }
  };

  const changeMonth = (direction) => {
    let newMonth = currentMonth + direction;
    let newYear = currentYear;
    
    if (newMonth > 11) {
      newMonth = 0;
      newYear++;
    } else if (newMonth < 0) {
      newMonth = 11;
      newYear--;
    }
    
    if (newYear < 2024) {
      newYear = 2024;
      newMonth = 0;
    }
    
    if (newYear > 2025) {
      newYear = 2025;
      newMonth = 3;
    }
    
    setCurrentYear(newYear);
    setCurrentMonth(newMonth);
    
    setTimeout(updateHistoryDisplay, 10);
  };

  // ========== QR SCANNER ==========
  const startQRScanner = async () => {
    setActiveScreen('qrScreen');
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      streamRef.current = stream;
    } catch (err) {
      console.error('Camera error:', err);
      alert('Unable to access camera. Please check permissions.');
    }
  };

  const toggleTorch = () => {
    if (streamRef.current) {
      const track = streamRef.current.getVideoTracks()[0];
      const capabilities = track.getCapabilities();
      
      if (capabilities.torch) {
        const newTorchState = !torchOn;
        setTorchOn(newTorchState);
        track.applyConstraints({ advanced: [{ torch: newTorchState }] });
      } else {
        alert('Torch not available on this device');
      }
    }
  };

  // ========== CHECKBOX INIT ==========
  const toggleCheckbox = (element) => {
    element.classList.toggle('checked');
    const checkbox = element.querySelector('input[type="checkbox"]');
    if (checkbox) {
      checkbox.checked = !checkbox.checked;
    }
  };

  // ========== RESET APP ==========
  const resetApp = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setMonthlyLimit(10000);
    setTotalSpent(7000);
    setActiveScreen('homeScreen');
  };

  // ========== UPDATE DASHBOARD DISPLAY (runs on changes) ==========
  useEffect(() => {
    const limitCard = document.querySelector('.limit-card');
    const statusText = document.querySelector('.status-text');
    const progressFill = document.getElementById('homeProgressFill');
    
    if (totalSpent > monthlyLimit) {
      if (limitCard) limitCard.style.border = '2px solid #FF3B30';
      if (statusText) {
        statusText.innerHTML = 'Limit Reached <i class="fa-regular fa-circle-exclamation"></i>';
        statusText.style.background = '#FF3B3020';
        statusText.style.color = '#FF3B30';
      }
      if (progressFill) progressFill.style.background = '#FF3B30';
    } else if (remaining <= monthlyLimit * 0.1) {
      if (limitCard) limitCard.style.border = '2px solid #FF9500';
      if (statusText) {
        statusText.innerHTML = 'Almost Reached ⚠️';
        statusText.style.background = '#FF950020';
        statusText.style.color = '#FF9500';
      }
      if (progressFill) progressFill.style.background = '#FF9500';
    } else {
      if (limitCard) limitCard.style.border = 'none';
      if (statusText) {
        statusText.innerHTML = 'Within Limit <i class="fa-regular fa-circle-check"></i>';
        statusText.style.background = '#34C75920';
        statusText.style.color = '#34C759';
      }
      if (progressFill) progressFill.style.background = '#007AFF';
    }
  }, [monthlyLimit, totalSpent, remaining]);

  // ========== INITIAL LOAD ==========
  useEffect(() => {
    updateHistoryDisplay();
  }, []);

  // ========== RENDER ==========
  return (
  <div className="spending-limit-app">
      {/* Main Content Area */}
      <div className="screen-container">
        {/* SCREEN 1: DASHBOARD (HOME) */}
        {activeScreen === 'homeScreen' && (
          <div id="homeScreen" className="screen active">
            <div className="screen-header">
              <div>
                <h1>Spending Limit Control</h1>
                <p className="header-subtitle">Take control of your expenses</p>
              </div>
              <i className="fa-regular fa-bell"></i>
            </div>

            <div className="limit-card">
              <div className="limit-status">
                <span className="status-text">Within Limit</span>
                <i className="fa-regular fa-circle-check"></i>
              </div>
              <div className="limit-amount">
                <span className="label">Monthly Limit</span>
                <h1>₱ <span id="displayLimit">{monthlyLimit.toLocaleString()}</span></h1>
              </div>
              <div className="progress-section">
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${Math.min(percentage, 100)}%` }}></div>
                </div>
                <div className="progress-numbers">
                  <span>₱ <span id="displaySpent">{totalSpent.toLocaleString()}</span> spent</span>
                  <span>₱ <span id="displayRemaining">{remaining.toLocaleString()}</span> remaining</span>
                </div>
              </div>
              <div className="card-buttons">
                <button className="card-btn" onClick={() => showEditLimit()}>
                  <i className="fa-solid fa-pen"></i>
                  <span>Edit Limit</span>
                </button>
                <button className="card-btn" onClick={() => pauseLimit()}>
                  <i className="fa-solid fa-pause"></i>
                  <span>Pause Limit</span>
                </button>
                <button className="card-btn" onClick={() => showScreen('historyScreen')}>
                  <i className="fa-solid fa-clock-rotate-left"></i>
                  <span>View History</span>
                </button>
              </div>
            </div>

            <div className="spending-section">
              <div className="section-header">
                <h3>Spending This Month</h3>
                <span>April 1 - April 30</span>
              </div>
              
              <div className="category-list">
                <div className="category-item">
                  <div className="category-info">
                    <i className="fa-solid fa-utensils"></i>
                    <span>Food</span>
                  </div>
                  <div className="category-stats">
                    <span className="amount">₱ 2,500</span>
                    <span className="percentage">25%</span>
                  </div>
                </div>
                <div className="progress-bar-small">
                  <div className="progress-fill-small" style={{ width: '25%', background: '#FF6B35' }}></div>
                </div>

                <div className="category-item">
                  <div className="category-info">
                    <i className="fa-solid fa-bag-shopping"></i>
                    <span>Shopping</span>
                  </div>
                  <div className="category-stats">
                    <span className="amount">₱ 3,000</span>
                    <span className="percentage">30%</span>
                  </div>
                </div>
                <div className="progress-bar-small">
                  <div className="progress-fill-small" style={{ width: '30%', background: '#007AFF' }}></div>
                </div>

                <div className="category-item">
                  <div className="category-info">
                    <i className="fa-solid fa-bolt"></i>
                    <span>Bills & Utilities</span>
                  </div>
                  <div className="category-stats">
                    <span className="amount">₱ 1,500</span>
                    <span className="percentage">15%</span>
                  </div>
                </div>
                <div className="progress-bar-small">
                  <div className="progress-fill-small" style={{ width: '15%', background: '#34C759' }}></div>
                </div>
              </div>
              
              <button className="view-all-link" onClick={() => showScreen('historyScreen')}>View All Transactions →</button>
            </div>
          </div>
        )}

        {/* SCREEN 2: SET/EDIT LIMIT */}
        {activeScreen === 'editLimitScreen' && (
          <div id="editLimitScreen" className="screen active">
            <div className="screen-header">
              <button className="back-btn" onClick={() => showScreen('homeScreen')}>←</button>
              <h1>Set Spending Limit</h1>
              <div style={{ width: '30px' }}></div>
            </div>

            <div className="form-card">
              <label className="form-label">Choose Period</label>
              <div className="period-tabs">
                <button className="period-tab" onClick={(e) => selectPeriod('day', e)}>Day</button>
                <button className="period-tab" onClick={(e) => selectPeriod('week', e)}>Week</button>
                <button className="period-tab active" onClick={(e) => selectPeriod('month', e)}>Month</button>
              </div>

              <label className="form-label">Set Amount</label>
              <div className="amount-control">
                <button className="amount-minus" onClick={() => decrementAmount()}>−</button>
                <div className="amount-display">
                  <span>₱</span>
                  <span id="sliderAmount">{monthlyLimit.toLocaleString()}</span>
                </div>
                <button className="amount-plus" onClick={() => incrementAmount()}>+</button>
              </div>
              <input 
                type="range" 
                id="limitSlider" 
                min="1000" 
                max="50000" 
                step="500" 
                defaultValue={monthlyLimit} 
                onChange={(e) => updateSliderAmount(e.target.value)} 
              />
              <div className="slider-labels">
                <span>₱1,000</span>
                <span>₱50,000</span>
              </div>

              <p className="note-text">This limit will reset every <strong>1st of the month</strong>.</p>

              <label className="form-label">Apply Limit To (Optional)</label>
              <div className="checkbox-group" id="checkboxGroup">
                <label className="checkbox-item" onClick={(e) => toggleCheckbox(e.currentTarget)}>
                  <input type="checkbox" defaultChecked readOnly />
                  <span className="checkmark"></span>
                  <span>All Spending</span>
                </label>
                <label className="checkbox-item" onClick={(e) => toggleCheckbox(e.currentTarget)}>
                  <input type="checkbox" readOnly />
                  <span className="checkmark"></span>
                  <span>Send Money</span>
                </label>
                <label className="checkbox-item" onClick={(e) => toggleCheckbox(e.currentTarget)}>
                  <input type="checkbox" readOnly />
                  <span className="checkmark"></span>
                  <span>QR Payments</span>
                </label>
                <label className="checkbox-item" onClick={(e) => toggleCheckbox(e.currentTarget)}>
                  <input type="checkbox" readOnly />
                  <span className="checkmark"></span>
                  <span>Online Purchases</span>
                </label>
                <label className="checkbox-item" onClick={(e) => toggleCheckbox(e.currentTarget)}>
                  <input type="checkbox" readOnly />
                  <span className="checkmark"></span>
                  <span>Bills Payment</span>
                </label>
                <label className="checkbox-item" onClick={(e) => toggleCheckbox(e.currentTarget)}>
                  <input type="checkbox" readOnly />
                  <span className="checkmark"></span>
                  <span>Load</span>
                </label>
              </div>
              <button className="save-btn" onClick={() => saveNewLimit()}>Save Spending Limit</button>
            </div>
          </div>
        )}

        {/* SCREEN 3: WARNING MODAL */}
        <div id="warningModal" className="modal">
          <div className="modal-content warning-modal">
            <div className="warning-icon">⚠️</div>
            <h3>You're almost there!</h3>
            <p>You have ₱ <span id="warningRemaining">{remaining}</span> remaining for this month.</p>
            <div className="modal-buttons">
              <button className="modal-btn review" onClick={() => closeWarningAndReview()}>Review Spending</button>
              <button className="modal-btn ignore" onClick={() => closeWarning()}>Ignore</button>
            </div>
          </div>
        </div>

        {/* SCREEN 4: LIMIT REACHED */}
        {activeScreen === 'limitReachedScreen' && (
          <div id="limitReachedScreen" className="screen limit-reached active">
            <div className="screen-header white-text">
              <button className="back-btn white-btn" onClick={() => showScreen('homeScreen')}>←</button>
              <h1>Limit Reached</h1>
              <div style={{ width: '30px' }}></div>
            </div>

            <div className="limit-reached-content">
              <div className="alert-icon">⚠️</div>
              <h2>Spending Limit Reached</h2>
              <p>You've exceeded your ₱ <span id="exceedLimit">{monthlyLimit.toLocaleString()}</span> monthly limit.</p>

              <div className="action-buttons">
                <button className="action-btn primary" onClick={() => showEditLimit()}>Increase Limit</button>
                <button className="action-btn secondary">Wait Until May 1</button>
                <p className="reset-note">Limit will reset on your next billing period</p>
              </div>

              <div className="usage-card-red">
                <h4>Current Usage</h4>
                <div className="usage-circle">100%</div>
                <div className="usage-stats-red">
                  <div>₱ <span id="exceedSpent">{totalSpent.toLocaleString()}</span> Spent</div>
                  <div>₱ 0 Remaining</div>
                </div>
                <button className="history-link" onClick={() => showScreen('historyScreen')}>View History →</button>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 5: SPENDING HISTORY */}
        {activeScreen === 'historyScreen' && (
          <div id="historyScreen" className="screen active">
            <div className="screen-header">
              <button className="back-btn" onClick={() => showScreen('homeScreen')}>←</button>
              <h1>Spending History</h1>
              <i className="fa-regular fa-calendar"></i>
            </div>

            <div className="month-selector">
              <button className="month-arrow" onClick={() => changeMonth(-1)}>
                <i className="fa-solid fa-chevron-left"></i>
              </button>
              <div className="current-month">
                <h3 id="currentMonthYear">{monthNames[currentMonth]} {currentYear}</h3>
              </div>
              <button className="month-arrow" onClick={() => changeMonth(1)}>
                <i className="fa-solid fa-chevron-right"></i>
              </button>
            </div>

            <div className="history-tabs">
              <button className="history-tab active">Day</button>
              <button className="history-tab">Week</button>
              <button className="history-tab">Month</button>
            </div>

            <div className="summary-cards">
              <div className="summary-card">
                <span>Total Spent</span>
                <h3>₱ <span id="historyTotalSpent">7,000</span></h3>
              </div>
              <div className="summary-card">
                <span>Limit</span>
                <h3>₱ <span id="historyLimit">10,000</span></h3>
              </div>
            </div>

            <div className="transaction-list" id="transactionList">
              <div className="transaction-date">Apr 02</div>
              <div className="transaction-item">
                <span>Grocery Store</span>
                <span>₱ 1,200</span>
              </div>
              <div className="transaction-item">
                <span>Online Shop</span>
                <span>₱ 800</span>
              </div>
              <div className="transaction-item">
                <span>Restaurant</span>
                <span>₱ 950</span>
              </div>
              <div className="transaction-item">
                <span>Electric Bill</span>
                <span>₱ 1,500</span>
              </div>
            </div>

            <button className="view-full-btn">View Full History</button>
          </div>
        )}

        {/* SCREEN 6: INBOX */}
        {activeScreen === 'inboxScreen' && (
          <div id="inboxScreen" className="screen active">
            <div className="screen-header">
              <h1>Inbox</h1>
              <i className="fa-regular fa-envelope"></i>
            </div>
            <div className="placeholder-content">
              <i className="fa-regular fa-inbox"></i>
              <p>No new notifications</p>
            </div>
          </div>
        )}

        {/* SCREEN 7: QR SCANNER */}
        {activeScreen === 'qrScreen' && (
          <div id="qrScreen" className="screen active">
            <div className="screen-header">
              <button className="back-btn" onClick={() => showScreen('homeScreen')}>←</button>
              <h1>Scan QR Code</h1>
              <div style={{ width: '30px' }}></div>
            </div>
            <div className="scanner-container">
              <div className="camera-preview">
                <video ref={videoRef} id="camera" autoPlay playsInline></video>
                <div className="scan-frame"></div>
              </div>
              <p className="scanner-text">Align QR code within the frame</p>
              <button className="torch-btn" onClick={() => toggleTorch()}>🔦 Torch</button>
            </div>
          </div>
        )}

        {/* SCREEN 8: PROFILE */}
        {activeScreen === 'profileScreen' && (
          <div id="profileScreen" className="screen active">
            <div className="screen-header">
              <h1>Profile</h1>
              <div className="gcash-icon-header">
                <i className="fa-solid fa-circle-dollar-to-slot"></i>
                <span>GCash</span>
              </div>
            </div>
            <div className="profile-card">
              <div className="avatar">
                <i className="fa-regular fa-user"></i>
              </div>
              <h3>John Doe</h3>
              <p>+63 912 345 6789</p>
              <div className="profile-stats">
                <div className="profile-stat">
                  <span>Total Spent</span>
                  <strong>₱ {totalSpent.toLocaleString()}</strong>
                </div>
                <div className="profile-stat">
                  <span>Monthly Limit</span>
                  <strong>₱ {monthlyLimit.toLocaleString()}</strong>
                </div>
              </div>
              <button className="logout-btn" onClick={() => resetApp()}>Logout</button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation Bar */}
      <div className="bottom-nav">
        <div className={`nav-item ${activeScreen === 'homeScreen' ? 'active' : ''}`} onClick={() => showScreen('homeScreen')}>
          <i className="fa-solid fa-house"></i>
          <span>Home</span>
        </div>
        <div className={`nav-item ${activeScreen === 'inboxScreen' ? 'active' : ''}`} onClick={() => showScreen('inboxScreen')}>
          <i className="fa-regular fa-envelope"></i>
          <span>Inbox</span>
        </div>
        <div className="nav-item qr-nav" onClick={() => startQRScanner()}>
          <i className="fa-solid fa-qrcode"></i>
          <span>QR</span>
        </div>
        <div className={`nav-item ${activeScreen === 'historyScreen' ? 'active' : ''}`} onClick={() => showScreen('historyScreen')}>
          <i className="fa-solid fa-receipt"></i>
          <span>Transactions</span>
        </div>
        <div className={`nav-item ${activeScreen === 'profileScreen' ? 'active' : ''}`} onClick={() => showScreen('profileScreen')}>
          <i className="fa-regular fa-user"></i>
          <span>Profile</span>
        </div>
      </div>
    </div>
  );
}