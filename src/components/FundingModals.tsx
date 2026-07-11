/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useAuth } from "../context/AuthContext";
import { useState, useEffect, FormEvent } from 'react';
import { useTradeStore } from '../hooks/useTradeStore';
import { motion, AnimatePresence } from 'motion/react';
import { sound } from '../utils/sound';
import { 
  AlertTriangle, 
  X, 
  CreditCard, 
  PhoneCall, 
  ChevronDown, 
  Loader2, 
  CheckCircle2, 
  Wallet 
} from 'lucide-react';

export default function FundingModals() {
  const {
    showInsufficientFundsModal,
    showDepositModal,
    showWithdrawModal,
    setInsufficientFundsModal,
    setShowDepositModal,
    setWithdrawModal,
    deposit,
    withdraw,
    realBalance,
    demoBalance,
    setAccountType,
    setActiveTab,
    addNotification
  } = useTradeStore();

  const [hasDeposited, setHasDeposited] = useState(false);
  const [countryCode, setCountryCode] = useState("255");
  const { user } = useAuth();
  const [cardHolder, setCardHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [country, setCountry] = useState("United Kingdom");
  // Deposit form states
  const [method, setMethod] = useState<'stripe' | 'mobile_money'>('mobile_money');
  const provider = "M-Pesa";
  const [amount, setAmount] = useState('100');
  const [phone, setPhone] = useState('');
  const [depositStep, setDepositStep] = useState<'form' | 'confirming' | 'processing' | 'success'>('form');
  const [processingText, setProcessingText] = useState('Preparing payment...');
  const [prevBalance, setPrevBalance] = useState(0);
  const [displayBalance, setDisplayBalance] = useState(0);

  // Withdraw form states
  const [wAmount, setWAmount] = useState('100');
  const [wMethod, setWMethod] = useState<'stripe' | 'mobile_money'>('stripe');
  const [wProvider, setWProvider] = useState('M-Pesa');
  const [wPhone, setWPhone] = useState('');
  const [wCardNum, setWCardNum] = useState('');
  const [wWithdrawStep, setWWithdrawStep] = useState<'form' | 'summary' | 'processing' | 'success'>('form');
  const [wProcessingText, setWProcessingText] = useState('Verifying with bank network...');
  const [wPrevBalance, setWPrevBalance] = useState(0);
  const [wDisplayBalance, setWDisplayBalance] = useState(0);

  const PREDEFINED_DEPOSITS = [20, 50, 100, 200, 500, 1000, 2000, 5000];

  // Sync state when Deposit Modal opens
  useEffect(() => {
    if (showDepositModal) {
      setAmount('100');
      setDepositStep('form');
      setMethod('mobile_money');
    }
  }, [showDepositModal]);

  // Sync state when Withdraw Modal opens
  useEffect(() => {
    if (showWithdrawModal === 'form_and_summary') {
      setWAmount('100');
      setWWithdrawStep('form');
      setWMethod('stripe');
      setWPhone('');
      setWCardNum('');
    }
  }, [showWithdrawModal]);

  // Rolling count-down animation for balance on success step (withdraw)
  useEffect(() => {
    if (showWithdrawModal === 'success' || (showWithdrawModal === 'form_and_summary' && wWithdrawStep === 'success')) {
      const start = wPrevBalance;
      const end = wPrevBalance - parseFloat(wAmount);
      const duration = 1500; // ms
      const startTime = performance.now();
      
      let animId: number;
      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3); // easeOutCubic
        const current = start + (end - start) * ease;
        setWDisplayBalance(current);
        
        if (progress < 1) {
          animId = requestAnimationFrame(tick);
        } else {
          setWDisplayBalance(end);
        }
      };
      
      animId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(animId);
    }
  }, [wWithdrawStep, showWithdrawModal, wPrevBalance, wAmount]);

  // Rolling count-up animation for balance on success step
  useEffect(() => {
    if (showDepositModal && depositStep === 'success') {
      const start = prevBalance;
      const end = prevBalance + parseFloat(amount);
      const duration = 1500; // ms
      const startTime = performance.now();
      
      let animId: number;
      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3); // easeOutCubic
        const current = start + (end - start) * ease;
        setDisplayBalance(current);
        
        if (progress < 1) {
          animId = requestAnimationFrame(tick);
        } else {
          setDisplayBalance(end);
        }
      };
      
      animId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(animId);
    }
  }, [depositStep, showDepositModal, prevBalance, amount]);

  // Handler for opening Deposit modal from the Insufficient Funds modal
  const handleOpenDeposit = () => {
    sound.playClick();
    const currentRequired = showInsufficientFundsModal?.requiredAmount || 20;
    setInsufficientFundsModal(null);
    
    // Choose the best predefined deposit amount that satisfies the required amount (defaults to 100 or higher if needed)
    const matchingAmt = PREDEFINED_DEPOSITS.find(v => v >= currentRequired) || 20;
    setAmount(matchingAmt.toString());
    
    setShowDepositModal(true);
  };

  const handleDepositNext = (e: FormEvent) => {

    e.preventDefault();

    sound.playClick();

    const numAmt = parseFloat(amount);

    const MIN_DEPOSIT = 20;

    if (isNaN(numAmt) || numAmt < MIN_DEPOSIT) {
        return alert(`Minimum deposit is $${MIN_DEPOSIT}`);
    }

    if(method==="stripe"){

        if(cardHolder.trim()==="")
            return alert("Please enter card holder name.");

        if(cardNumber.replace(/\s/g,"").length < 16)
            return alert("Invalid card number.");

        if(expiry.trim()==="")
            return alert("Enter expiry date.");

        if(cvv.length < 3)
            return alert("Invalid CVV.");

    }

    if (method === "mobile_money") {

      if (!phone.trim()) {
          return alert("Please enter your Vodacom M-Pesa number.");
      }
  
      if (!/^\d{9}$/.test(phone)) {
          return alert(
              "Phone number must contain exactly 9 digits.\n\nExample:\n742123456"
          );
      }
  
      const prefix = phone.substring(0, 2);
  
      const vodacomPrefixes = ["74", "75", "76", "79"];
  
      if (!vodacomPrefixes.includes(prefix)) {
          return alert(
              "Only Vodacom Tanzania M-Pesa numbers are supported.\n\nSupported prefixes:\n\n074\n075\n076\n079"
          );
      }
  }

    setDepositStep("confirming");

  }

  const startDepositProcess = async () => {

    sound.playClick();

    setPrevBalance(realBalance);

    setDepositStep("processing");

    setProcessingText("Connecting to Stripe...");

    try {

      const token = await user.getIdToken();
  
      console.log("====== STARTING PAYMENT ======");
      console.log("Token:", token);
      console.log("Phone:", `${countryCode}${phone}`);
      console.log("Amount:", amount);
  
      const res = await fetch(
        "https://bongaapp.co.tz/api/trading/deposit/initiate",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
                firebase_uid: user.uid,
                phone: `${countryCode}${phone}`,
                provider,
                amount: Number(amount),
            })
        }
    );
    
    console.log("HTTP STATUS:", res.status);
    console.log("OK:", res.ok);
    
    const text = await res.text();
    
    console.log("RAW RESPONSE:", text);
    
    let data;
    
    try {
        data = JSON.parse(text);
    } catch {
        throw new Error(text);
    }
    
    console.log("PARSED RESPONSE:", data);
    
    if (!res.ok) {
        throw new Error(data.message || "Server error.");
    }
    
    if (!data.success) {
        throw new Error(data.message || "Payment failed.");
    }

        const transaction = data.transactionNumber;

    setProcessingText(
        "Waiting for mobile payment confirmation..."
    );

    const poll = setInterval(async () => {

        const res = await fetch(

            `https://bongaapp.co.tz/api/trading/deposit/status/${transaction}`,

        {
            headers:{
                Authorization:`Bearer ${token}`
            }
        });

        const status = await res.json();

        if(status.status==="success"){

            clearInterval(poll);

            deposit(parseFloat(amount), provider);
            setHasDeposited(true);

            sound.playDepositSuccess();

            setDepositStep("success");

        }

        if(status.status==="failed"){

            clearInterval(poll);

            alert("Payment failed.");

            setDepositStep("form");

        }

    },3000);

    }

    catch (error: any) {

    console.error(error);

    alert(error.message || "Payment failed.");

    setDepositStep("form");

    }

  }

  const handleDepositSuccessDone = () => {
    sound.playClick();
    setShowDepositModal(false);
    
    // Show success notification: "✅ Funds Added Successfully"
    addNotification(
      'success',
      '✅ Funds Added Successfully',
      `Successfully deposited $${parseFloat(amount).toFixed(2)} to your Real Account.`
    );

    // Automatically return the user to the Trade screen
    setActiveTab('trade');
  };

  const handleWithdrawNext = (e: FormEvent) => {

    e.preventDefault();
    sound.playClick();

    const numAmt = parseFloat(wAmount);

    const MIN_ACCOUNT_BALANCE = 100;
    const MIN_WITHDRAW = 10;

    // User has NEVER deposited
    if (!hasDeposited) {
        setWithdrawModal("no_funds");
        return;
    }

    // User deposited but balance is below $100
    if (realBalance < MIN_ACCOUNT_BALANCE) {
        setWithdrawModal("min_limit");
        return;
    }

    if (
        isNaN(numAmt) ||
        numAmt < MIN_WITHDRAW ||
        numAmt > realBalance
    ) {
        return;
    }

    setWWithdrawStep("summary");
  };

  const startWithdrawProcess = () => {
    sound.playClick();
    setWPrevBalance(realBalance);
    setWWithdrawStep('processing');
    setWProcessingText('Verifying account details...');
    
    setTimeout(() => {
      setWProcessingText('Routing through payment channel...');
    }, 750);
    
    setTimeout(() => {
      setWProcessingText('Awaiting bank settlement confirmation...');
    }, 1500);
    
    setTimeout(() => {
      setWProcessingText('Finalizing transaction...');
    }, 2250);

    setTimeout(() => {
      const numAmt = parseFloat(wAmount);
      withdraw(numAmt, wMethod === 'mobile_money' ? wProvider : undefined);
      sound.playDepositSuccess(); // reuse success chime
      setWWithdrawStep('success');
    }, 3000);
  };

  const handleWithdrawSuccessDone = () => {
    sound.playClick();
    setWithdrawModal(null);
    setWWithdrawStep('form');
  };

  return (
    <>
      {/* 1. INSUFFICIENT FUNDS MODAL */}
      <AnimatePresence>
        {showInsufficientFundsModal && (
          <div className="fixed inset-0 bg-bg-dark/90 backdrop-blur-xs flex items-center justify-center p-4 z-50 select-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="bg-card-dark border border-border-dark p-6 rounded-[3px] w-full max-w-sm relative shadow-2xl space-y-5"
            >
              {/* Close Button */}
              <button 
                onClick={() => { sound.playClick(); setInsufficientFundsModal(null); }}
                className="absolute top-4 right-4 text-gray-500 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Warning Icon & Header */}
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-red-accent/10 border border-red-accent/20 rounded-full flex items-center justify-center mx-auto">
                  <AlertTriangle className="w-6 h-6 text-red-accent" />
                </div>
                <h3 className="text-md font-bold text-white uppercase tracking-wider">
                  Insufficient Funds
                </h3>
              </div>

              {/* Message */}
              <p className="text-xs text-gray-400 text-center leading-relaxed font-sans">
                Your Real Account doesn't have enough funds to open this position. Please add funds to your account before trading.
              </p>

              {/* Balance Breakdown Stats Card */}
              <div className="bg-bg-dark border border-border-dark p-3.5 rounded-[2px] font-mono text-[11px] space-y-2">
                <div className="flex justify-between items-center text-gray-500">
                  <span>Current Balance:</span>
                  <span className="text-white font-bold">${showInsufficientFundsModal.currentBalance.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-gray-500">
                  <span>Required:</span>
                  <span className="text-red-accent font-bold">${showInsufficientFundsModal.requiredAmount.toFixed(2)}</span>
                </div>
                <div className="border-t border-border-dark/60 pt-2 flex justify-between items-center text-gray-500 font-bold">
                  <span>Available Balance:</span>
                  <span className="text-white">${showInsufficientFundsModal.currentBalance.toFixed(2)}</span>
                </div>
              </div>

              {/* Control Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px]">
                <button
                  onClick={() => { sound.playClick(); setInsufficientFundsModal(null); }}
                  className="bg-transparent border border-border-dark text-gray-400 py-2.5 rounded-[2px] hover:text-white uppercase tracking-wider cursor-pointer font-bold transition-all text-center"
                >
                  Cancel
                </button>
                <button
                  onClick={handleOpenDeposit}
                  className="bg-primary-blue text-white py-2.5 rounded-[2px] hover:opacity-90 uppercase tracking-wider cursor-pointer font-bold transition-all text-center shadow-lg shadow-primary-blue/10"
                >
                  Add Funds
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. DYNAMIC GLOBAL DEPOSIT MODAL */}
      <AnimatePresence>
        {showDepositModal && (
          <div className="fixed inset-0 bg-bg-dark/85 backdrop-blur-xs flex items-center justify-center p-4 z-50 select-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', damping: 20 }}
              className="bg-card-dark border border-border-dark rounded-[3px] p-5 w-full max-w-sm relative shadow-2xl"
            >
              {/* Close Button */}
              {depositStep !== 'processing' && depositStep !== 'success' && (
                <button 
                  onClick={() => { sound.playClick(); setShowDepositModal(false); }}
                  className="absolute top-4 right-4 text-gray-500 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              {/* Form Step */}
              {depositStep === 'form' && (
                <form onSubmit={handleDepositNext} className="space-y-4">
                  <div className="text-center space-y-1 pb-2 border-b border-border-dark">
                    <h4 className="text-xs font-bold text-white font-display uppercase tracking-widest flex items-center justify-center space-x-1.5">
                      <Wallet className="w-3.5 h-3.5 text-primary-blue" />
                      <span>Simulated Deposit Gateway</span>
                    </h4>
                  </div>

                  {/* Payment selection tabs */}
                  <div className="grid grid-cols-2 gap-2 bg-bg-dark border border-border-dark rounded-[4px] p-1">

                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setMethod("mobile_money");
                      }}
                      className={`flex items-center justify-center gap-2 py-3 rounded-[3px] text-[11px] font-bold transition-all duration-200 ${
                        method === "mobile_money"
                          ? "bg-orange-accent text-bg-dark shadow-lg"
                          : "text-gray-400 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <PhoneCall className="w-4 h-4" />
                      <span>Mobile Money</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setMethod("stripe");
                      }}
                      className={`flex items-center justify-center gap-2 py-3 rounded-[3px] text-[11px] font-bold transition-all duration-200 ${
                        method === "stripe"
                          ? "bg-primary-blue text-white shadow-lg"
                          : "text-gray-400 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Credit Card</span>
                    </button>

                  </div>

                  {method === "stripe" && (

                  <div className="space-y-3">

                      <div>

                          <label className="text-[9px] font-mono text-gray-500 uppercase">
                              Card Holder
                          </label>

                          <input
                              value={cardHolder}
                              onChange={(e)=>setCardHolder(e.target.value)}
                              className="w-full bg-bg-dark border border-border-dark rounded-[2px] p-2 text-xs text-white"
                              placeholder="John Smith"
                              required
                          />

                      </div>

                      <div>

                          <label className="text-[9px] font-mono text-gray-500 uppercase">
                              Card Number
                          </label>

                          <input
                              value={cardNumber}
                              onChange={(e)=>setCardNumber(e.target.value)}
                              className="w-full bg-bg-dark border border-border-dark rounded-[2px] p-2 text-xs text-white"
                              placeholder="4242 4242 4242 4242"
                              required
                          />

                      </div>

                      <div className="grid grid-cols-2 gap-2">

                          <div>

                              <label className="text-[9px] font-mono text-gray-500 uppercase">
                                  Expiry
                              </label>

                              <input
                                  value={expiry}
                                  onChange={(e)=>setExpiry(e.target.value)}
                                  className="w-full bg-bg-dark border border-border-dark rounded-[2px] p-2 text-xs text-white"
                                  placeholder="MM/YY"
                                  required
                              />

                          </div>

                          <div>

                              <label className="text-[9px] font-mono text-gray-500 uppercase">
                                  CVV
                              </label>

                              <input
                                  type="password"
                                  value={cvv}
                                  onChange={(e)=>setCvv(e.target.value)}
                                  className="w-full bg-bg-dark border border-border-dark rounded-[2px] p-2 text-xs text-white"
                                  placeholder="123"
                                  required
                              />

                          </div>

                      </div>

                      <div>

                          <label className="text-[9px] font-mono text-gray-500 uppercase">
                              Billing Country
                          </label>

                          <select
                              value={country}
                              onChange={(e)=>setCountry(e.target.value)}
                              className="w-full bg-bg-dark border border-border-dark rounded-[2px] p-2 text-xs text-white"
                          >
                              <option>United Kingdom</option>
                              <option>United States</option>
                              <option>Canada</option>
                              <option>Germany</option>
                              <option>France</option>
                              <option>Tanzania</option>
                              <option>Kenya</option>
                              <option>Uganda</option>
                          </select>

                      </div>

                  </div>

                  )}

                  {method === "mobile_money" && (
                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-gray-500 uppercase">
                        Mobile Number
                      </label>

                      <div className="flex gap-2">

                        <select
                          value={countryCode}
                          onChange={(e) => setCountryCode(e.target.value)}
                          className="w-28 bg-bg-dark border border-border-dark rounded-[2px] p-2 text-xs text-white"
                        >
                          <option value="255">🇹🇿 +255</option>
                          <option value="254">🇰🇪 +254</option>
                          <option value="256">🇺🇬 +256</option>
                          <option value="250">🇷🇼 +250</option>
                          <option value="257">🇧🇮 +257</option>
                        </select>

                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => {
                              const value = e.target.value
                                  .replace(/\D/g, "")
                                  .slice(0, 9);

                              setPhone(value);
                          }}
                          placeholder="742123456"
                          inputMode="numeric"
                          maxLength={9}
                          required
                          className="flex-1 bg-bg-dark border border-border-dark rounded-[2px] p-2 text-xs text-white"
                      />

                      </div>

                      <div className="bg-amber-500/10 border border-amber-500/30 rounded-[3px] p-2">
                          <p className="text-[10px] text-amber-300 font-semibold">
                              ⚠ This payment gateway currently supports Vodacom Tanzania M-Pesa only.
                          </p>

                          <p className="text-[9px] text-gray-300 mt-1 leading-relaxed">
                              Enter your mobile number without the leading <strong>0</strong>.
                              <br />
                              Supported prefixes:
                              <strong> 074, 075, 076 and 079</strong>.
                              <br />
                              Example:
                              <strong> 742123456</strong>
                          </p>

                          <p className="text-[9px] text-red-300 mt-2">
                              Airtel Money, Yas, Halotel, TTCL and other mobile networks are not supported.
                          </p>
                      </div>
                    </div>
                  )}

                  {/* Predefined Amounts */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-gray-500 uppercase block mb-0.5">
                      Select Predefined Amount (USD)
                    </label>
                    <div className="relative">
                      <select
                        id="deposit-predefined-select-global"
                        value={amount}
                        onChange={(e) => { sound.playClick(); setAmount(e.target.value); }}
                        className="w-full bg-bg-dark border border-border-dark font-mono text-xs text-white rounded-[2px] p-2 pr-8 appearance-none focus:outline-none focus:border-primary-blue font-bold cursor-pointer"
                      >
                        {PREDEFINED_DEPOSITS.map((val) => (
                          <option key={val} value={val}>${val.toLocaleString()}</option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-2.5 pointer-events-none" />
                    </div>

                    {/* Amount Selection Grid */}
                    <div className="grid grid-cols-4 gap-1 pt-1.5">
                      {PREDEFINED_DEPOSITS.map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => { sound.playClick(); setAmount(val.toString()); }}
                          className={`py-1.5 text-[10px] font-mono rounded-[2px] border transition-all cursor-pointer ${
                            amount === val.toString()
                              ? 'bg-primary-blue/15 border-primary-blue text-primary-blue font-bold animate-pulse'
                              : 'bg-bg-dark/40 border-border-dark text-gray-400 hover:border-gray-600 hover:text-white'
                          }`}
                        >
                          ${val}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Guideline */}
                  <div className="bg-primary-blue/5 border border-primary-blue/10 p-2.5 rounded-[2px] text-center">
                    <p className="text-[10px] font-mono text-primary-blue font-bold tracking-wider uppercase">
                      Minimum Deposit: $20
                    </p>
                    <p className="text-[8px] text-gray-400 font-sans mt-0.5 leading-normal">
                      Only predefined amounts are supported. Deposits below $20 are rejected.
                    </p>
                  </div>

                  {/* Form Control Buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px]">
                    <button
                      type="button"
                      onClick={() => { sound.playClick(); setShowDepositModal(false); }}
                      className="bg-transparent border border-border-dark text-gray-400 py-2 rounded-[2px] hover:text-white uppercase tracking-wider cursor-pointer font-bold transition-all text-center"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-primary-blue text-white py-2 rounded-[2px] hover:opacity-90 uppercase tracking-wider cursor-pointer font-bold transition-all text-center"
                    >
                      Next
                    </button>
                  </div>
                </form>
              )}

              {/* Confirm Step */}
              {depositStep === 'confirming' && (
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-white font-display uppercase tracking-widest text-center border-b border-border-dark pb-2 mb-2">
                    Confirm Deposit Order
                  </h4>

                  <div className="bg-bg-dark border border-border-dark rounded-[2px] p-3.5 space-y-2.5 font-mono text-xs">
                    <div className="flex justify-between items-center text-gray-400">
                      <span>Deposit Value:</span>
                      <span className="text-white font-bold">${parseFloat(amount).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center text-gray-400">
                      <span>Method:</span>
                      <span className="text-white uppercase">
                        {method === 'stripe' ? 'Credit Card (Stripe)' : `Mobile Money (${provider})`}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-gray-400">
                      <span>Processing Fee:</span>
                      <span className="text-green-accent font-semibold">$0.00 (FREE)</span>
                    </div>
                    <div className="border-t border-border-dark/60 pt-2 flex justify-between items-center text-sm font-bold text-white">
                      <span>Total to Pay:</span>
                      <span className="text-orange-accent">${parseFloat(amount).toFixed(2)}</span>
                    </div>
                  </div>

                  <p className="text-[9px] text-gray-400 leading-normal text-center">
                    🔒 Virtuality secured. Your real account will NOT be charged. Clicking below initiates simulated gateway communication.
                  </p>

                  <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px]">
                    <button
                      type="button"
                      onClick={() => { sound.playClick(); setDepositStep('form'); }}
                      className="bg-transparent border border-border-dark text-gray-400 py-2 rounded-[2px] hover:text-white uppercase tracking-wider cursor-pointer font-bold transition-all text-center"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={startDepositProcess}
                      className="bg-green-accent text-bg-dark py-2 rounded-[2px] hover:opacity-95 uppercase tracking-wider cursor-pointer font-bold transition-all text-center"
                    >
                      Confirm & Pay
                    </button>
                  </div>
                </div>
              )}

              {/* Processing Animation */}
              {depositStep === 'processing' && (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="relative w-14 h-14 flex items-center justify-center">
                    <Loader2 className="w-12 h-12 text-primary-blue animate-spin" />
                    <span className="absolute w-2 h-2 bg-green-accent rounded-full animate-ping" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-mono text-white tracking-widest uppercase font-bold animate-pulse">
                      {processingText}
                    </p>
                    <p className="text-[9px] text-gray-500 font-sans">Simulating electronic clearing...</p>
                  </div>
                </div>
              )}

              {/* Success Screen */}
              {depositStep === 'success' && (
                <div className="text-center space-y-5 py-4">
                  <div className="w-14 h-14 bg-green-accent/10 border border-green-accent/20 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8 text-green-accent" />
                  </div>

                  <div>
                    <h4 className="text-md font-bold text-green-accent font-display tracking-wide uppercase">
                      ✅ Deposit Successful
                    </h4>
                    <p className="text-2xl font-mono font-black text-white mt-1.5">
                      +${parseFloat(amount).toFixed(2)} Added
                    </p>
                  </div>

                  {/* Real Balance Animation Display */}
                  <div className="bg-bg-dark border border-border-dark rounded-[2px] p-3 text-center">
                    <span className="text-[9px] font-mono text-gray-500 uppercase block">Current Balance</span>
                    <span className="text-lg font-mono font-black text-orange-accent block mt-1">
                      ${displayBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleDepositSuccessDone}
                    className="w-full bg-primary-blue text-white text-xs font-bold py-2 rounded-[2px] hover:bg-primary-blue/90 uppercase tracking-widest font-mono cursor-pointer transition-all"
                  >
                    Done
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. WITHDRAWAL FLOW MODALS */}
      <AnimatePresence>
        {showWithdrawModal && (
          <div className="fixed inset-0 bg-bg-dark/90 backdrop-blur-xs flex items-center justify-center p-4 z-50 select-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="bg-card-dark border border-border-dark p-6 rounded-[3px] w-full max-w-sm relative shadow-2xl space-y-5"
            >
              {/* Close button (only hide if not processing) */}
              {(showWithdrawModal !== 'form_and_summary' || wWithdrawStep !== 'processing') && (
                <button
                  onClick={() => { sound.playClick(); setWithdrawModal(null); }}
                  className="absolute top-4 right-4 text-gray-500 hover:text-white cursor-pointer animate-fade-in"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              {/* A. Demo Account Restriction Modal */}
              {showWithdrawModal === 'demo_restriction' && (
                <div className="space-y-5">
                  <div className="text-center space-y-2">
                    <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-full flex items-center justify-center mx-auto">
                      <AlertTriangle className="w-6 h-6 text-amber-500" />
                    </div>
                    <h3 className="text-md font-bold text-white uppercase tracking-wider">
                      Demo Account Withdrawal
                    </h3>
                  </div>

                  <p className="text-xs text-gray-400 text-center leading-relaxed font-sans">
                    Demo funds are virtual simulation credits and cannot be withdrawn. Switch to your Real Account to deposit and withdraw real profits.
                  </p>

                  <div className="bg-bg-dark border border-border-dark rounded-[2px] p-3 text-center font-mono">
                    <span className="text-[9px] text-gray-500 uppercase block">Virtual Credit</span>
                    <span className="text-sm font-bold text-green-accent block mt-1">
                      ${demoBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px]">
                    <button
                      type="button"
                      onClick={() => { sound.playClick(); setWithdrawModal(null); }}
                      className="bg-transparent border border-border-dark text-gray-400 py-2 rounded-[2px] hover:text-white uppercase tracking-wider cursor-pointer font-bold transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setAccountType('real');
                        setWithdrawModal(null);
                        addNotification('info', 'Real Account Active', 'Switched to your Real Account.');
                      }}
                      className="bg-orange-accent text-bg-dark py-2 rounded-[2px] hover:opacity-95 uppercase tracking-wider cursor-pointer font-bold transition-all"
                    >
                      Switch to Real
                    </button>
                  </div>
                </div>
              )}

              {/* B. No Funds Available Modal */}
              {showWithdrawModal === 'no_funds' && (
                <div className="space-y-5">
                  <div className="text-center space-y-2">
                    <div className="w-12 h-12 bg-primary-blue/10 border border-primary-blue/20 rounded-full flex items-center justify-center mx-auto">
                      <Wallet className="w-6 h-6 text-primary-blue" />
                    </div>
                    <h3 className="text-md font-bold text-white uppercase tracking-wider">
                      No Funds Available
                    </h3>
                  </div>

                  <p className="text-xs text-gray-400 text-center leading-relaxed font-sans">
                    You haven't made your first deposit yet. Add funds to your Real Account to start trading and become eligible for withdrawals.
                  </p>

                  <div className="bg-bg-dark border border-border-dark rounded-[2px] p-3 text-center font-mono">
                    <span className="text-[9px] text-gray-500 uppercase block">Available Withdrawable Balance</span>
                    <span className="text-sm font-bold text-red-accent block mt-1">
                      $0.00
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px]">
                    <button
                      type="button"
                      onClick={() => { sound.playClick(); setWithdrawModal(null); }}
                      className="bg-transparent border border-border-dark text-gray-400 py-2 rounded-[2px] hover:text-white uppercase tracking-wider cursor-pointer font-bold transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setWithdrawModal(null);
                        setShowDepositModal(true);
                      }}
                      className="bg-primary-blue text-white py-2 rounded-[2px] hover:opacity-95 uppercase tracking-wider cursor-pointer font-bold transition-all"
                    >
                      Add Funds
                    </button>
                  </div>
                </div>
              )}

              {/* C. Minimum Withdrawal Limit Modal */}
              {showWithdrawModal === 'min_limit' && (
                <div className="space-y-5">
                  <div className="text-center space-y-2">
                    <div className="w-12 h-12 bg-red-accent/10 border border-red-accent/20 rounded-full flex items-center justify-center mx-auto">
                      <AlertTriangle className="w-6 h-6 text-red-accent" />
                    </div>
                    <h3 className="text-md font-bold text-white uppercase tracking-wider">
                    Withdrawal Locked
                    </h3>
                  </div>

                  <p className="text-xs text-gray-400 text-center leading-relaxed font-sans">
                    Your current balance is below the minimum withdrawal eligibility balance of <strong>$100</strong>.

                    Once your Real Account reaches <strong>$100</strong>, you'll be able to withdraw any amount from <strong>$10</strong> up to your available balance.
                  </p>

                  <div className="bg-bg-dark border border-border-dark rounded-[2px] p-3 grid grid-cols-2 gap-2 text-center font-mono text-xs">
                    <div>
                      <span className="text-[8px] text-gray-500 uppercase block">Your Balance</span>
                      <span className="text-xs font-bold text-orange-accent mt-0.5 block">
                        ${realBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="border-l border-border-dark">
                      <span className="text-[8px] text-gray-500 uppercase block">Minimum Req.</span>
                      <span className="text-xs font-bold text-white mt-0.5 block">
                        $100.00
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => { sound.playClick(); setWithdrawModal(null); }}
                    className="w-full bg-primary-blue text-white text-xs font-bold py-2 rounded-[2px] hover:opacity-95 uppercase tracking-widest font-mono cursor-pointer transition-all"
                  >
                    OK
                  </button>
                </div>
              )}

              {/* D. Form and Summary Withdrawal Flow */}
              {showWithdrawModal === 'form_and_summary' && (
                <div className="space-y-4">
                  {/* Step Form */}
                  {wWithdrawStep === 'form' && (
                    <form onSubmit={handleWithdrawNext} className="space-y-4">
                      <div className="text-center space-y-1">
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">
                          Request Withdrawal
                        </h3>
                        <p className="text-[10px] text-gray-500 font-sans">
                          Transfer funds from your Real Account back to your payment provider.
                        </p>
                      </div>

                      {/* Balance info card */}
                      <div className="bg-bg-dark border border-border-dark p-2 rounded-[2px] text-center font-mono">
                        <span className="text-[8px] text-gray-500 uppercase block">Available Balance</span>
                        <span className="text-sm font-bold text-orange-accent block mt-0.5">
                          ${realBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>

                      {/* Payment Method Selector */}
                      <div className="space-y-2">
                        <label className="text-[9px] text-gray-500 font-mono uppercase tracking-wider block">Payment Channel</label>
                        <div className="grid grid-cols-2 gap-1.5 p-0.5 bg-bg-dark border border-border-dark rounded-[2px]">
                        <button
                            type="button"
                            onClick={() => { sound.playClick(); setWMethod('mobile_money'); }}
                            className={`flex items-center justify-center space-x-1 py-1.5 rounded-[2px] cursor-pointer transition-all text-[10px] uppercase font-mono font-bold ${
                              wMethod === 'mobile_money'
                                ? 'bg-orange-accent text-bg-dark shadow-xs'
                                : 'text-gray-400 hover:text-white'
                            }`}
                          >
                            <PhoneCall className="w-3.5 h-3.5" />
                            <span>Mobile Money (Recommended)</span>
                          </button>
                          
                          <button
                            type="button"
                            onClick={() => { sound.playClick(); setWMethod('stripe'); }}
                            className={`flex items-center justify-center space-x-1 py-1.5 rounded-[2px] cursor-pointer transition-all text-[10px] uppercase font-mono font-bold ${
                              wMethod === 'stripe'
                                ? 'bg-primary-blue text-white shadow-xs'
                                : 'text-gray-400 hover:text-white'
                            }`}
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Credit Card</span>
                          </button>
                          
                        </div>
                      </div>

                      {/* Amount Input */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center text-[9px] font-mono uppercase tracking-wider text-gray-500">
                          <span>Amount (USD)</span>
                          <span className="text-[8px]">
                              Min Withdraw: $10
                          </span>
                        </div>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-gray-500">$</span>
                          <input
                            type="number"
                            value={wAmount}
                            onChange={(e) => setWAmount(e.target.value)}
                            min="10"
                            max={realBalance}
                            step="any"
                            required
                            className="w-full bg-bg-dark border border-border-dark rounded-[2px] pl-7 pr-3 py-1.5 text-xs font-mono font-black text-white focus:outline-none focus:border-primary-blue transition-colors"
                            placeholder="100.00"
                          />
                        </div>
                        {realBalance >= 100 && parseFloat(wAmount) < 10 && (
                            <p className="text-[8px] text-red-accent font-mono">
                                Minimum withdrawal amount is $10.00
                            </p>
                        )}
                        {parseFloat(wAmount) > realBalance && (
                          <p className="text-[8px] text-red-accent font-mono">Insufficient balance available</p>
                        )}
                      </div>

                      {/* Fields depending on selected method */}
                      {wMethod === 'stripe' ? (
                        <div className="space-y-1.5">
                          <label className="text-[9px] text-gray-500 font-mono uppercase tracking-wider block">Visa/Mastercard Number</label>
                          <input
                            type="text"
                            value={wCardNum}
                            onChange={(e) => setWCardNum(e.target.value)}
                            required
                            placeholder="•••• •••• •••• ••••"
                            className="w-full bg-bg-dark border border-border-dark rounded-[2px] px-3 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-primary-blue transition-colors"
                          />
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1.5">
                            <label className="text-[9px] text-gray-500 font-mono uppercase tracking-wider block">Carrier</label>
                            <div className="relative">
                              <select
                                value={wProvider}
                                onChange={(e) => setWProvider(e.target.value)}
                                className="w-full bg-bg-dark border border-border-dark rounded-[2px] px-3 py-1.5 text-xs font-mono text-white appearance-none focus:outline-none focus:border-primary-blue transition-colors cursor-pointer"
                              >
                                <option value="M-Pesa">M-Pesa</option>
                                <option value="MTN MoMo">MTN MoMo</option>
                                <option value="Orange Money">Orange Money</option>
                                <option value="Airtel Money">Airtel Money</option>
                              </select>
                              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500 pointer-events-none" />
                            </div>
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[9px] text-gray-500 font-mono uppercase tracking-wider block">Phone Number</label>
                            <input
                              type="tel"
                              value={wPhone}
                              onChange={(e) => setWPhone(e.target.value)}
                              required
                              placeholder="+254 700 000000"
                              className="w-full bg-bg-dark border border-border-dark rounded-[2px] px-3 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-primary-blue transition-colors"
                            />
                          </div>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={
                          parseFloat(wAmount) < 10 ||
                          parseFloat(wAmount) > realBalance
                      }
                        className="w-full bg-green-accent disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed text-bg-dark text-xs font-bold py-2 rounded-[2px] hover:opacity-95 uppercase tracking-widest font-mono cursor-pointer transition-all"
                      >
                        Review Request
                      </button>
                    </form>
                  )}

                  {/* Step Summary Breakdown */}
                  {wWithdrawStep === 'summary' && (
                    <div className="space-y-4 text-center">
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">
                          Withdrawal Confirmation
                        </h3>
                        <p className="text-[10px] text-gray-500 font-sans">
                          Review your settlement details and confirm the transaction.
                        </p>
                      </div>

                      {/* Calculations breakdown cards */}
                      <div className="bg-bg-dark border border-border-dark rounded-[2px] p-4 space-y-3 font-mono text-xs text-left">
                        <div className="flex justify-between items-center text-gray-400">
                          <span>Requested Withdrawal:</span>
                          <span className="text-white font-bold">${parseFloat(wAmount).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center text-red-accent/80">
                          <span>Platform Share (40%):</span>
                          <span>-${(parseFloat(wAmount) * 0.40).toFixed(2)}</span>
                        </div>
                        <div className="border-t border-border-dark pt-2.5 flex justify-between items-center text-green-accent">
                          <span className="font-bold">You Receive (60%):</span>
                          <span className="text-md font-black">${(parseFloat(wAmount) * 0.60).toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="bg-card-dark border border-border-dark p-2.5 rounded-[2px] text-left text-[9px] text-gray-500 leading-relaxed font-sans">
                        Settlements are processed electronically via <strong className="text-white">{wMethod === 'stripe' ? 'Stripe network' : wProvider}</strong>. Delivery usually settles in seconds but can take up to 24 bank hours.
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px]">
                        <button
                          type="button"
                          onClick={() => { sound.playClick(); setWWithdrawStep('form'); }}
                          className="bg-transparent border border-border-dark text-gray-400 py-2 rounded-[2px] hover:text-white uppercase tracking-wider cursor-pointer font-bold transition-all"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={startWithdrawProcess}
                          className="bg-green-accent text-bg-dark py-2 rounded-[2px] hover:opacity-95 uppercase tracking-wider cursor-pointer font-bold transition-all animate-pulse"
                        >
                          Confirm
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step Processing */}
                  {wWithdrawStep === 'processing' && (
                    <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                      <div className="relative w-14 h-14 flex items-center justify-center">
                        <Loader2 className="w-12 h-12 text-orange-accent animate-spin" />
                        <span className="absolute w-2 h-2 bg-green-accent rounded-full animate-ping" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-mono text-white tracking-widest uppercase font-bold animate-pulse">
                          {wProcessingText}
                        </p>
                        <p className="text-[9px] text-gray-500 font-sans">Securing payment gateway endpoint...</p>
                      </div>
                    </div>
                  )}

                  {/* Step Success */}
                  {wWithdrawStep === 'success' && (
                    <div className="text-center space-y-5 py-4">
                      <div className="w-14 h-14 bg-green-accent/10 border border-green-accent/20 rounded-full flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-8 h-8 text-green-accent" />
                      </div>

                      <div>
                        <h4 className="text-md font-bold text-green-accent font-display tracking-wide uppercase">
                          ✅ Settlement Dispatched
                        </h4>
                        <p className="text-2xl font-mono font-black text-white mt-1.5">
                          +${(parseFloat(wAmount) * 0.60).toFixed(2)} Dispatched
                        </p>
                        <p className="text-[10px] text-gray-400 font-sans mt-0.5">
                          Net receipt after 40% platform share.
                        </p>
                      </div>

                      {/* Real Balance Animation Display */}
                      <div className="bg-bg-dark border border-border-dark rounded-[2px] p-3 text-center">
                        <span className="text-[9px] font-mono text-gray-500 uppercase block">Current Balance</span>
                        <span className="text-lg font-mono font-black text-orange-accent block mt-1">
                          ${wDisplayBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={handleWithdrawSuccessDone}
                        className="w-full bg-primary-blue text-white text-xs font-bold py-2 rounded-[2px] hover:bg-primary-blue/90 uppercase tracking-widest font-mono cursor-pointer transition-all"
                      >
                        Done
                      </button>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
