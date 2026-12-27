
import { useState } from "react";
import {
  Heart, ShieldCheck, Users, HandHeart, ArrowRight,
  Menu, X, IndianRupee, CheckCircle2, Share2,
  Stethoscope, Lock, ChevronRight
} from "lucide-react";
import "./index.css";

const UPI_ID = "7997282641@ptsbi";
const ORGANIZER = "Karteek";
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

function App() {
  const [page, setPage] = useState("home");
  const [amount, setAmount] = useState("");
  const [collected, setCollected] = useState(() => {
    return Number(localStorage.getItem("ht_collected") || 0);
  });
  const [supporters, setSupporters] = useState(() => {
    return Number(localStorage.getItem("ht_supporters") || 0);
  });
  const [adminAmount, setAdminAmount] = useState("");
  const [adminSupporters, setAdminSupporters] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const progress = Math.min((collected / GOAL) * 100, 100);

  function goTo(target) {
    setPage(target);
    setMenuOpen(false);
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startDonation() {
    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0) {
      setNotice("Please enter a valid donation amount.");
      return;
    }

    if (value > GOAL) {
      setNotice("The maximum donation amount is ₹10,00,000.");
      return;
    }

    setNotice("");
    setPage("payment");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  
function payWithUPI() {
  const value = Number(amount);

  if (!Number.isFinite(value) || value <= 0 || value > GOAL) {
    setNotice("Please enter a valid donation amount.");
    return;
  }

  const params = new URLSearchParams({
    pa: UPI_ID,
    pn: "KARTEEK DOKALA",
    am: value.toFixed(2),
    cu: "INR"
  });

  const upiLink = `upi://pay?${params.toString()}`;

  window.location.href = upiLink;
}


  function updateDashboard() {
    const newAmount = Number(adminAmount);
    const newSupporters = Number(adminSupporters);

    if (
      !Number.isFinite(newAmount) ||
      !Number.isInteger(newSupporters) ||
      newAmount < 0 ||
      newAmount > GOAL ||
      newSupporters < 0
    ) {
      setNotice("Enter valid collected amount and supporter count.");
      return;
    }

    setCollected(newAmount);
    setSupporters(newSupporters);
    localStorage.setItem("ht_collected", String(newAmount));
    localStorage.setItem("ht_supporters", String(newSupporters));
    setNotice("Dashboard updated in this browser.");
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
          <span className="brand-icon"><Heart size={23} fill="white" /></span>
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
        <>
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
                  <button className="primary-button" onClick={() => goTo("fundraiser")}>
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
                  <div className="art-heart"><Heart size={92} fill="currentColor" /></div>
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
          </main>
        </>
      )}

      {page === "fundraiser" && (
        <main className="page-container">
          <button className="back-link" onClick={() => goTo("home")}>
            ← Back to home
          </button>
          <div className="fundraiser-layout">
            <div className="fundraiser-main">
              <div className="fundraiser-illustration">
                <div className="illustration-heart"><Heart size={75} fill="currentColor" /></div>
                <div>
                  <span>STANDING TOGETHER</span>
                  <h2>Help bring hope and healing</h2>
                </div>
              </div>
              <div className="campaign-label"><span className="live-dot" /> MEDICAL FUNDRAISER</div>
              <h1>Help {BENEFICIARY} Recover After a Serious Road Accident</h1>
              <div className="organizer-line">
                Organized by <strong>{ORGANIZER}</strong> for <strong>{BENEFICIARY}</strong>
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
              <button className="primary-button full" onClick={() => goTo("donate")}>
                Donate now <Heart size={18} />
              </button>
              <button className="secondary-button full" onClick={shareFundraiser}>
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
            <h1>Choose your donation</h1>
            <p className="muted">
              Your contribution supports {BENEFICIARY}'s medical recovery.
            </p>
            <label htmlFor="donationAmount">Enter donation amount (INR)</label>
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
              <div className="amount-preview">{money(Number(amount))}</div>
            )}
            {notice && <p className="notice-text">{notice}</p>}
            <button className="primary-button full" onClick={startDonation}>
              Continue <ArrowRight size={18} />
            </button>
            <div className="secure-note">
              <Lock size={15} /> Payment takes place in your UPI app.
            </div>
          </div>
        </main>
      )}

      {page === "payment" && (
        <main className="page-container narrow">
          <button className="back-link" onClick={() => goTo("donate")}>
            ← Change amount
          </button>
          <div className="form-card payment-card">
            <div className="form-icon"><ShieldCheck size={31} /></div>
            <span className="eyebrow">UPI PAYMENT</span>
            <h1>Review your donation</h1>
            <div className="payment-amount">{money(Number(amount))}</div>
            <div className="payment-detail">
              <span>Beneficiary</span><strong>{BENEFICIARY}</strong>
            </div>
            <div className="payment-detail">
              <span>Organizer</span><strong>{ORGANIZER}</strong>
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
            <div className="notice-box payment-notice">
              <ShieldCheck size={20} />
              <span>
                Your UPI app will show the recipient and amount.
                Check both carefully before entering your UPI PIN.
              </span>
            </div>
            {notice && <p className="notice-text">{notice}</p>}
            <button className="primary-button full" onClick={payWithUPI}>
              Continue to pay with UPI <ArrowRight size={18} />
            </button>
            <p className="fine-print">
              Opening your UPI app does not confirm payment. The fundraiser
              total is updated manually by the organizer after checking
              received payments.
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
            <button className="primary-button full" onClick={() => goTo("fundraiser")}>
              View fundraiser <ArrowRight size={18} />
            </button>
          </div>
        </main>
      )}

      {page === "admin" && (
        <main className="page-container narrow">
          <button className="back-link" onClick={() => goTo("home")}>
            ← Back to website
          </button>
          <div className="form-card">
            <span className="eyebrow">ORGANIZER TOOLS</span>
            <h1>Fundraiser dashboard</h1>
            <p className="muted">
              Manually enter verified totals after checking your UPI/bank
              transaction history.
            </p>
            <div className="admin-current">
              <div><small>Collected</small><strong>{money(collected)}</strong></div>
              <div><small>Supporters</small><strong>{supporters}</strong></div>
            </div>
            <label htmlFor="collected">Total amount collected (₹)</label>
            <input
              className="admin-input"
              id="collected"
              type="number"
              min="0"
              max={GOAL}
              value={adminAmount}
              onChange={(e) => setAdminAmount(e.target.value)}
              placeholder="Enter total collected"
            />
            <label htmlFor="supporters">Total verified supporters</label>
            <input
              className="admin-input"
              id="supporters"
              type="number"
              min="0"
              step="1"
              value={adminSupporters}
              onChange={(e) => setAdminSupporters(e.target.value)}
              placeholder="Enter supporter count"
            />
            {notice && <p className="notice-text">{notice}</p>}
            <button className="primary-button full" onClick={updateDashboard}>
              Save dashboard totals
            </button>
            <p className="fine-print">
              Prototype only: these values are stored in this browser.
              This dashboard has no secure login and is not suitable for
              public production use.
            </p>
          </div>
        </main>
      )}

      <footer className="footer">
        <button className="brand footer-brand" onClick={() => goTo("home")}>
          <span className="brand-icon"><Heart size={20} fill="white" /></span>
          <span>Heal<span className="brand-green">Together</span></span>
        </button>
        <p>Together, We Make Healing Possible.</p>
        <div className="footer-links">
          <button onClick={() => goTo("about")}>About</button>
          <button onClick={() => goTo("fundraiser")}>Fundraiser</button>
          <button onClick={shareFundraiser}>Share</button>
          <button onClick={() => goTo("admin")}>Organizer tools</button>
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
      <div className="goal-text">raised of {money(GOAL)} goal</div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="progress-meta">
        <strong>{progress.toFixed(1)}%</strong>
        <span>{supporters} verified supporters</span>
      </div>
    </div>
  );
}

function FundraiserCard({ collected, supporters, progress, onDonate, onRead }) {
  return (
    <div className="campaign-card">
      <div className="campaign-visual">
        <div className="visual-heart"><Heart size={70} fill="currentColor" /></div>
        <span>HOPE STARTS WITH US</span>
      </div>
      <div className="campaign-info">
        <div className="campaign-label"><span className="live-dot" /> MEDICAL SUPPORT</div>
        <h3>Help {BENEFICIARY} Recover After a Serious Road Accident</h3>
        <p>Organized by {ORGANIZER} for {BENEFICIARY}</p>
        <Progress collected={collected} supporters={supporters} progress={progress} />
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
