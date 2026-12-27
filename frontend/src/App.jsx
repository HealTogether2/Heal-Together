
import { useEffect, useState } from "react";
import {
  Heart, ShieldCheck, Users, HandHeart, ArrowRight,
  Menu, X, IndianRupee, Share2, Lock, ChevronRight,
  Copy, ChevronDown
} from "lucide-react";
import "./index.css";

const UPI_ID = "7997282641@ptsbi";
const GOOGLE_SHEETS_API =
  "https://script.google.com/macros/s/AKfycbw9BwHUSn5JrpGNTD3g_43bZsKoKA-4hLMwvSEjdLRJyq8VOp5LyGXNG9-EFGzwWFxNoQ/exec";



const ORGANIZER = "Karteek";
const RECIPIENT = "KARTEEK DOKALA";
const BENEFICIARY = "Reddy Sailaja";
const GOAL = 1000000;

const STORY = `Life can change in an instant. Reddy Sailaja recently met with a road accident, resulting in injuries that required hospitalisation.

She is currently receiving medical care and needs support during this difficult period. The accident has brought unexpected emotional and financial challenges for her and her family.

We are raising ₹10,00,000 to help support her medical treatment, hospital expenses, recovery, and related healthcare needs.

Every contribution, no matter how small, can make a difference. Your support can help ease the financial burden on her family and allow them to focus on her recovery.

If you are unable to donate, please consider sharing this fundraiser with your friends, family, and community.

Thank you for standing with Reddy Sailaja and supporting her journey towards recovery. Every donation and share means a lot.`;

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

// Loads only aggregate totals; Apps Script must support JSONP.
function loadPublicTotals() {
  return new Promise((resolve, reject) => {
    const callbackName = "htTotals_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
    const script = document.createElement("script");
    const cleanup = () => {
      delete window[callbackName];
      script.remove();
    };
    const timeout = window.setTimeout(() => {
      cleanup();
      reject(new Error("Could not load shared totals."));
    }, 12000);

    window[callbackName] = (data) => {
      window.clearTimeout(timeout);
      cleanup();
      resolve({
        total: Number(data?.total) || 0,
        supporters: Number(data?.supporters) || 0,
      });
    };
    script.onerror = () => {
      window.clearTimeout(timeout);
      cleanup();
      reject(new Error("Could not connect to shared totals."));
    };
    script.src = `${GOOGLE_SHEETS_API}?callback=${encodeURIComponent(callbackName)}&t=${Date.now()}`;
    document.body.appendChild(script);
  });
}

function App() {
  const [page, setPage] = useState("home");
  const [amount, setAmount] = useState("");
  const [donorName, setDonorName] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [totals, setTotals] = useState({ total: 0, supporters: 0 });
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [qrAvailable, setQrAvailable] = useState(true);
  const [currentDonation, setCurrentDonation] = useState(null);
  const [showFullStory, setShowFullStory] = useState(false);

  const collected = totals.total;
  const supporters = totals.supporters;
  const progress = Math.min((collected / GOAL) * 100, 100);

  async function refreshTotals() {
    try {
      setTotals(await loadPublicTotals());
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    refreshTotals();
    const interval = window.setInterval(refreshTotals, 30000);
    return () => window.clearInterval(interval);
  }, []);

  function goTo(target) {
    setPage(target);
    setMenuOpen(false);
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startDonation() {
    const value = Number(amount);

    if (!anonymous && !donorName.trim()) {
      setNotice("Please enter your name or select Donate anonymously.");
      return;
    }

    if (!Number.isFinite(value) || value <= 0 || value > GOAL) {
      setNotice("Please enter a valid donation amount.");
      return;
    }

    // Hold the entry until the donor confirms that they completed payment.
    const donation = {
      id: Date.now(),
      name: anonymous ? "Anonymous Supporter" : donorName.trim(),
      amount: value,
      date: new Date().toISOString(),
    };

    setCurrentDonation(donation);
    setNotice("");
    goTo("payment");
  }

  async function confirmPayment() {
    if (!currentDonation) {
      setNotice("Please return to the donation form and enter your details again.");
      return;
    }

    setNotice("Submitting your confirmation...");
    try {
      await fetch(GOOGLE_SHEETS_API, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          name: currentDonation.name,
          amount: currentDonation.amount,
          anonymous,
        }),
      });
      setNotice("");
      goTo("thankyou");
      window.setTimeout(refreshTotals, 2000);
      window.setTimeout(refreshTotals, 5000);
    } catch (error) {
      setNotice("We could not submit your confirmation. Please check your connection and try again.");
    }
  }

  async function copyUPI() {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setNotice("UPI ID copied successfully.");
    } catch {
      setNotice("Please copy the UPI ID manually: " + UPI_ID);
    }
  }

  async function shareFundraiser() {
    const shareData = {
      title: "Help Reddy Sailaja Recover",
      text: "Please support Reddy Sailaja's medical recovery fundraiser.",
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(
          `${shareData.text} ${shareData.url}`
        );
        setNotice("Fundraiser link copied.");
      }
    } catch {
      setNotice("Sharing was cancelled or unavailable.");
    }
  }

  return (
    <div className="app">
      <header className="navbar">
        <button className="brand" onClick={() => goTo("home")}>
          <span className="brand-icon">
            <Heart size={23} fill="white" />
          </span>
          <span>Heal<span className="brand-green">Together</span></span>
        </button>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <button onClick={() => goTo("home")}>Home</button>
          <button onClick={() => goTo("fundraiser")}>Fundraiser</button>
          <button onClick={() => goTo("about")}>About us</button>
          <button className="nav-donate" onClick={() => goTo("donate")}>
            Donate now <Heart size={16} />
          </button>
        </nav>

        <button
          className="menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>

      {page === "home" && (
        <main>
          <section className="hero">
            <div className="hero-content">
              <div className="eyebrow">
                <Heart size={15} /> EVERY CONTRIBUTION MATTERS
              </div>
              <h1>Together, we make <span>healing</span> possible.</h1>
              <p>
                A little kindness can make a big difference.
                Help someone get the medical care and support they need.
              </p>
              <div className="hero-actions">
                <button
                  className="primary-button"
                  onClick={() => goTo("fundraiser")}
                >
                  Support the fundraiser <ArrowRight size={18} />
                </button>
                <button className="secondary-button" onClick={shareFundraiser}>
                  <Share2 size={17} /> Share
                </button>
              </div>
              <div className="trust-note">
                <ShieldCheck size={18} /> Transparent fundraiser information
              </div>
            </div>

            <div className="hero-art">
              <div className="art-circle">
                <div className="art-heart">
                  <Heart size={92} fill="currentColor" />
                </div>
                <div className="art-cross">+</div>
                <div className="art-message">Care • Hope • Recovery</div>
              </div>
              <div className="floating-card">
                <HandHeart size={25} />
                <div>
                  <strong>Every act counts</strong>
                  <small>Be someone's hope today</small>
                </div>
              </div>
            </div>
          </section>

          <section className="trust-strip">
            <div><ShieldCheck /><span>Clear fundraiser details</span></div>
            <div><Heart /><span>Compassionate support</span></div>
            <div><Users /><span>Community powered</span></div>
          </section>

          <section className="section">
            <div className="section-heading">
              <span className="eyebrow">FEATURED FUNDRAISER</span>
              <h2>One family. One journey. A community of hope.</h2>
              <p>Your support can help make a meaningful difference.</p>
            </div>
            <FundraiserCard
              collected={collected}
              supporters={supporters}
              progress={progress}
              onDonate={() => goTo("donate")}
              onRead={() => goTo("fundraiser")}
            />
          </section>

          <section className="impact-section">
            <div>
              <span className="eyebrow">THE POWER OF TOGETHER</span>
              <h2>Small acts of kindness create lasting hope.</h2>
              <p>
                Every donation and every share can help a family focus
                on what matters most: recovery.
              </p>
            </div>
            <div className="impact-icon"><HandHeart size={78} /></div>
          </section>

          <section className="home-story-section">
            <div className="home-story-card">
              <div className="home-story-icon"><Heart size={28} fill="currentColor" /></div>
              <span className="eyebrow">A STORY OF HOPE</span>
              <h2>Every helping hand brings hope closer.</h2>
              <p className="home-story-intro">
                Reddy Sailaja recently met with a road accident and is receiving
                medical care. This fundraiser aims to support her treatment,
                hospital expenses and recovery during a difficult time.
              </p>
              {showFullStory && (
                <div className="home-story-full">
                  {STORY.split("\n\n").map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              )}
              <button
                className="primary-button home-story-button"
                onClick={() => setShowFullStory((current) => !current)}
                aria-expanded={showFullStory}
              >
                {showFullStory ? "Show less" : "Read More"}
                <ChevronDown
                  size={18}
                  style={{ transform: showFullStory ? "rotate(180deg)" : "none", transition: "transform .2s" }}
                />
              </button>
              <p className="home-story-signoff">Together, We Make Healing Possible.</p>
            </div>
          </section>
        </main>
      )}

      {page === "fundraiser" && (
        <main className="page-container">
          <button className="back-link" onClick={() => goTo("home")}>
            ← Back to home
          </button>
          <div className="fundraiser-layout">
            <div className="fundraiser-main">
              <div className="fundraiser-illustration">
                <div className="illustration-heart">
                  <Heart size={75} fill="currentColor" />
                </div>
                <div>
                  <span>STANDING TOGETHER</span>
                  <h2>Help bring hope and healing</h2>
                </div>
              </div>
              <div className="campaign-label">
                <span className="live-dot" /> MEDICAL FUNDRAISER
              </div>
              <h1>Help {BENEFICIARY} Recover After a Serious Road Accident</h1>
              <div className="organizer-line">
                Organized by <strong>{ORGANIZER}</strong> for{" "}
                <strong>{BENEFICIARY}</strong>
              </div>
              <div className="story">
                <h2>Our story</h2>
                {STORY.split("\n\n").map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
              <div className="notice-box">
                <ShieldCheck size={21} />
                <span>
                  Donations are collected by the organizer on the beneficiary's
                  behalf. Please confirm the recipient details in your UPI app
                  before paying.
                </span>
              </div>
            </div>
            <aside className="donation-card">
              <Progress
                collected={collected}
                supporters={supporters}
                progress={progress}
              />
              <button
                className="primary-button full"
                onClick={() => goTo("donate")}
              >
                Donate now <Heart size={18} />
              </button>
              <button
                className="secondary-button full"
                onClick={shareFundraiser}
              >
                <Share2 size={17} /> Share fundraiser
              </button>
            </aside>
          </div>
        </main>
      )}

      {page === "donate" && (
        <main className="page-container narrow">
          <button className="back-link" onClick={() => goTo("fundraiser")}>
            ← Back to fundraiser
          </button>
          <div className="form-card">
            <div className="form-icon"><Heart size={30} /></div>
            <span className="eyebrow">MAKE A DIFFERENCE</span>
            <h1>Enter your donation details</h1>
            <p className="muted">
              Your contribution supports {BENEFICIARY}'s medical recovery.
            </p>

            <label htmlFor="donorName">Your name</label>
            <input
              className="admin-input"
              id="donorName"
              type="text"
              placeholder="Enter your name"
              value={donorName}
              disabled={anonymous}
              onChange={(e) => setDonorName(e.target.value)}
            />

            <label className={`anonymous-option ${anonymous ? "selected" : ""}`}>
              <input
                className="anonymous-checkbox"
                type="checkbox"
                checked={anonymous}
                onChange={(e) => {
                  setAnonymous(e.target.checked);
                  if (e.target.checked) setDonorName("");
                }}
              />
              <span className="custom-check" aria-hidden="true">
                {anonymous ? "✓" : ""}
              </span>
              <span className="anonymous-copy">
                <strong>Donate anonymously</strong>
                <small>Your name will not be displayed publicly.</small>
              </span>
            </label>

            <label htmlFor="donationAmount">Donation amount (INR)</label>
            <div className="amount-input">
              <IndianRupee size={22} />
              <input
                id="donationAmount"
                type="number"
                min="1"
                max={GOAL}
                step="1"
                placeholder="Enter any amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            {amount && Number(amount) > 0 && (
              <div className="amount-preview">
                {money(Number(amount))}
              </div>
            )}

            {notice && <p className="notice-text">{notice}</p>}

            <button
              className="primary-button full"
              onClick={startDonation}
            >
              Continue to Payment <ArrowRight size={18} />
            </button>

            <div className="secure-note">
              <Lock size={15} /> Pay manually using UPI QR code or UPI ID.
            </div>
          </div>
        </main>
      )}

      {page === "payment" && (
        <main className="page-container narrow">
          <button className="back-link" onClick={() => goTo("home")}>
            ← Back to home
          </button>
          <div className="form-card payment-card">
            <div className="form-icon"><ShieldCheck size={31} /></div>
            <span className="eyebrow">MANUAL UPI PAYMENT</span>
            <h1>Complete your donation</h1>

            <div className="payment-amount">
              {money(currentDonation?.amount || Number(amount))}
            </div>

            <div className="payment-detail">
              <span>Donor</span>
              <strong>{currentDonation?.name || "Donor"}</strong>
            </div>
            <div className="payment-detail">
              <span>Beneficiary</span><strong>{BENEFICIARY}</strong>
            </div>
            <div className="payment-detail">
              <span>Recipient name</span><strong>{RECIPIENT}</strong>
            </div>

            <div
              style={{
                textAlign: "center",
                padding: "18px",
                margin: "18px 0",
                border: "1px solid #ccebe4",
                borderRadius: "18px",
                background: "linear-gradient(145deg, #f0fdfa, #ffffff)",
                boxShadow: "0 12px 30px rgba(13, 148, 136, 0.08)",
              }}
            >
              <h3>Scan QR code to pay</h3>
              {qrAvailable ? (
                <img
                  src="/upi-qr.png"
                  alt="UPI payment QR code"
                  onError={() => setQrAvailable(false)}
                  style={{
                    width: "220px",
                    height: "220px",
                    objectFit: "contain",
                    display: "block",
                    margin: "12px auto",
                  }}
                />
              ) : (
                <p className="muted">
                  Add your actual UPI QR image as{" "}
                  <strong>public/upi-qr.png</strong> in the frontend folder.
                </p>
              )}
              <p className="muted">
                Scan using Google Pay, PhonePe, Paytm or another UPI app.
              </p>
            </div>

            <div className="payment-detail">
              <span>UPI ID</span><strong>{UPI_ID}</strong>
            </div>
            <div className="qr-payment">
  <h3>Scan to pay</h3>
  <img
    src={`${import.meta.env.BASE_URL}upi-qr.png`}
    alt="HealTogether UPI payment QR code"
    className="upi-qr"
  />
  <p>Scan using any UPI app</p>
  <strong>KARTEEK DOKALA</strong>
</div>
            <button
              className="secondary-button full"
              onClick={copyUPI}
            >
              <Copy size={17} /> Copy UPI ID
            </button>

            <div className="notice-box payment-notice">
              <ShieldCheck size={20} />
              <span>
                Check that the payment recipient is {RECIPIENT} and enter
                the donation amount shown above in your UPI app.
              </span>
            </div>

            {notice && <p className="notice-text">{notice}</p>}

            <button
              className="primary-button full"
              onClick={confirmPayment}
            >
              <ShieldCheck size={18} /> I have completed the payment
            </button>

            <p className="fine-print">
              Click only after completing your UPI payment. Your confirmation
              submits the amount you report; this website
              does not independently verify the UPI transaction.
            </p>
          </div>
        </main>
      )}

      {page === "thankyou" && (
        <main className="page-container narrow">
          <div className="form-card thankyou-card">
            <div className="thankyou-heart">
              <Heart size={42} fill="currentColor" />
            </div>
            <span className="eyebrow">A HEARTFELT THANK YOU</span>
            <h1>Your kindness brings hope.</h1>
            <p className="thankyou-lead">
              Thank you for standing with Reddy Sailaja. Your generosity is
              a reminder that no family has to face a difficult moment alone.
            </p>

            <div className="thankyou-amount">
              <small>Your contribution</small>
              <strong>{money(currentDonation?.amount || 0)}</strong>
            </div>

            <p className="thankyou-message">
              Every act of kindness carries strength, comfort and hope.
              Your support can help lighten a family's burden and remind
              them that a caring community is beside them. From the bottom
              of our hearts, thank you for being part of this journey.
            </p>

            <div className="notice-box">
              <Heart size={20} />
              <span>
                Your supporter entry has been added to the HealTogether
                supporters list. Thank you for making a difference.
              </span>
            </div>

            <button className="primary-button full" onClick={() => {
              setAmount("");
              setDonorName("");
              setAnonymous(false);
              setCurrentDonation(null);
              goTo("home");
            }}>
              Return to HealTogether <Heart size={18} />
            </button>
            <p className="fine-print">
              This confirmation is based on your report that payment was
              completed. HealTogether does not automatically verify UPI
              transactions.
            </p>
          </div>
        </main>
      )}

      {page === "about" && (
        <main className="page-container narrow">
          <div className="form-card about-card">
            <div className="form-icon"><HandHeart size={32} /></div>
            <span className="eyebrow">ABOUT HEALTOGETHER</span>
            <h1>Together, We Make Healing Possible.</h1>
            <p>
              HealTogether is a medical crowdfunding initiative built around
              compassion, community support and transparent fundraiser details.
            </p>
            <p>
              We believe that people can make a difference when they come
              together to support someone through a difficult time.
            </p>
            <button
              className="primary-button full"
              onClick={() => goTo("fundraiser")}
            >
              View fundraiser <ArrowRight size={18} />
            </button>
          </div>
        </main>
      )}

      <footer className="footer">
        <button className="brand footer-brand" onClick={() => goTo("home")}>
          <span className="brand-icon">
            <Heart size={20} fill="white" />
          </span>
          <span>Heal<span className="brand-green">Together</span></span>
        </button>
        <p>Together, We Make Healing Possible.</p>
        <div className="footer-links">
          <button onClick={() => goTo("about")}>About</button>
          <button onClick={() => goTo("fundraiser")}>Fundraiser</button>
          <button onClick={shareFundraiser}>Share</button>
        </div>
        <div className="footer-contact">
          <h3>Contact Us</h3>
          <a href="mailto:heal.together2026@gmail.com">
            heal.together2026@gmail.com
          </a>
        </div>
        <small>© {new Date().getFullYear()} HealTogether. Built with care.</small>
      </footer>
    </div>
  );
}

function Progress({ collected, supporters, progress }) {
  return (
    <div className="progress-block">
      <div className="collected">{money(collected)}</div>
      <div className="goal-text">donor-reported of {money(GOAL)} goal</div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="progress-meta">
        <strong>{progress.toFixed(1)}%</strong>
        <span>{supporters} supporters</span>
      </div>
    </div>
  );
}

function FundraiserCard({
  collected,
  supporters,
  progress,
  onDonate,
  onRead,
}) {
  return (
    <div className="campaign-card">
      <div className="campaign-visual">
        <div className="visual-heart">
          <Heart size={70} fill="currentColor" />
        </div>
        <span>HOPE STARTS WITH US</span>
      </div>
      <div className="campaign-info">
        <div className="campaign-label">
          <span className="live-dot" /> MEDICAL SUPPORT
        </div>
        <h3>Help {BENEFICIARY} Recover After a Serious Road Accident</h3>
        <p>Organized by {ORGANIZER} for {BENEFICIARY}</p>
        <Progress
          collected={collected}
          supporters={supporters}
          progress={progress}
        />
        <div className="campaign-actions">
          <button className="primary-button" onClick={onDonate}>
            Donate now <ArrowRight size={17} />
          </button>
          <button className="text-button" onClick={onRead}>
            Read story <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
