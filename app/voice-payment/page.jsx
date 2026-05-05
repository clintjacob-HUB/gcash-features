'use client';

import { useState, useEffect } from 'react';

export default function VoicePaymentPage() {
  // ========== STATE VARIABLES ==========
  const [currentScreen, setCurrentScreen] = useState(1);
  const [voiceTimeout, setVoiceTimeout] = useState(null);

  // ========== NAVIGATION FUNCTION ==========
  const nav = (screenNumber) => {
    setCurrentScreen(screenNumber);

    // Auto-progress from speaking screen (screen 2)
    if (screenNumber === 2) {
      const timeout = setTimeout(() => {
        nav(3);
      }, 3000);
      setVoiceTimeout(timeout);
    }
  };

  // ========== PROCESS PAYMENT ==========
  const processPayment = () => {
    nav(4);
  };

  // ========== CLEANUP TIMEOUT ==========
  useEffect(() => {
    return () => {
      if (voiceTimeout) clearTimeout(voiceTimeout);
    };
  }, [voiceTimeout]);

  // ========== RENDER ==========
  return (
    <div className="voice-payment-app">
      <div className="phone-container">
        
        {/* SCREEN 1: DASHBOARD */}
        {currentScreen === 1 && (
          <section className="screen active">
            <header className="header">
              <i className="fa-solid fa-circle-user"></i>
              <span className="logo">GCash</span>
              <i className="fa-solid fa-bell"></i>
            </header>
            
            <div className="user-greeting">
              <p>Hello, <strong>Juan!</strong></p>
            </div>

            <div className="balance-card">
              <div className="label">AVAILABLE BALANCE</div>
              <div className="balance">₱ 5,000.00 <span className="cash-in">+ Cash In</span></div>
            </div>

            <div className="icon-grid">
              <div className="icon-item"><i className="fa-solid fa-paper-plane"></i>Send</div>
              <div className="icon-item"><i className="fa-solid fa-mobile-screen"></i>Load</div>
              <div className="icon-item"><i className="fa-solid fa-university"></i>Transfer</div>
              <div className="icon-item"><i className="fa-solid fa-file-invoice"></i>Bills</div>
              <div className="icon-item"><i className="fa-solid fa-hand-holding-dollar"></i>Borrow</div>
              <div className="icon-item"><i className="fa-solid fa-piggy-bank"></i>GSave</div>
              <div className="icon-item"><i className="fa-solid fa-shield-halved"></i>GInsure</div>
              <div className="icon-item"><i className="fa-solid fa-th"></i>View All</div>
            </div>

            <div className="voice-promo-banner" onClick={() => nav(2)}>
              <div className="promo-text">
                <strong>New! Try Voice Payment</strong><br />
                <small>Just speak to pay. It's that easy!</small>
              </div>
              <div className="promo-mic">
                <i className="fa-solid fa-microphone"></i>
              </div>
            </div>
          </section>
        )}

        {/* SCREEN 2: SPEAKING */}
        {currentScreen === 2 && (
          <section className="screen active">
            <header className="header-inner">
              <i className="fa-solid fa-arrow-left" onClick={() => nav(1)}></i>
              <span>Voice Payment</span>
            </header>
            <div className="voice-ui-center">
              <div className="pulse-container">
                <div className="pulse-ring"></div>
                <div className="mic-circle"><i className="fa-solid fa-microphone"></i></div>
              </div>
              <h3>Listening...</h3>
              <p className="voice-transcript">"Send 500 pesos to Maria Santos"</p>
            </div>
            <button className="btn-cancel" onClick={() => nav(1)}>Cancel</button>
          </section>
        )}

        {/* SCREEN 3: CONFIRMATION */}
        {currentScreen === 3 && (
          <section className="screen active">
            <header className="header-inner">
              <i className="fa-solid fa-arrow-left" onClick={() => nav(2)}></i>
              <span>Voice Payment</span>
            </header>
            <div className="ai-header">
              <i className="fa-solid fa-robot"></i>
              <p>Please confirm your payment:</p>
            </div>
            <div className="payment-details-card">
              <div className="detail-group">
                <label>Recipient</label>
                <div className="val-bold">Maria Santos</div>
                <div className="val-sub">0917 123 4567</div>
              </div>
              <div className="detail-group">
                <label>Amount</label>
                <div className="val-price">₱ 500.00</div>
              </div>
              <div className="detail-group">
                <label>Source</label>
                <div className="val-bold">GCash Balance (₱ 5,000.00)</div>
              </div>
            </div>
            <div className="voice-feedback">
              <p>Say <strong>"Confirm"</strong> to proceed<br />or <strong>"Cancel"</strong> to stop.</p>
              <div className="waveform">
                <div className="bar"></div><div className="bar"></div><div className="bar"></div><div className="bar"></div><div className="bar"></div>
              </div>
            </div>
            <button className="btn-primary" onClick={() => processPayment()}>Confirm Vocally</button>
          </section>
        )}

        {/* SCREEN 4: SUCCESS */}
        {currentScreen === 4 && (
          <section className="screen active">
            <header className="header-inner center">
              <span>Payment Successful</span>
            </header>
            <div className="success-state">
              <div className="success-icon"><i className="fa-solid fa-check"></i></div>
              <p>Payment Confirmed!</p>
              <small>"Processing your payment..."</small>
              
              <div className="receipt-summary">
                <span className="muted">You've Paid</span>
                <h2>₱ 500.00</h2>
                <span>to <strong>Maria Santos</strong></span>
              </div>
              
              <div className="ref-info">
                Ref. No. 1234 5678 9101<br />
                Today • 10:45 AM
              </div>
            </div>
            <div className="footer-actions">
              <button className="btn-secondary">View Receipt</button>
              <button className="btn-primary" onClick={() => nav(1)}>Done</button>
            </div>
          </section>
        )}

      </div>
    </div>
  );
}