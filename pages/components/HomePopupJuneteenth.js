"use client";
import { useRouter } from "next/router";
import { Fragment, useEffect, useState } from "react";
import useHubspotForm from "/hooks/hubspot";

const CHRISTMAS_OFFER_END = new Date("2026-12-25T00:00:00-08:00").getTime();
const getRemainingOfferSeconds = () =>
  Math.max(0, Math.floor((CHRISTMAS_OFFER_END - Date.now()) / 1000));

export default function HomePopupJuneteenth() {
  const router = useRouter();
  const pathname = router.pathname;
  const { submitMainContactForm } = useHubspotForm();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    message: "",
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const [countdownSeconds, setCountdownSeconds] = useState(0);

  useEffect(() => {
    setIsMounted(true);
    setCountdownSeconds(getRemainingOfferSeconds());

    const timer = setInterval(() => {
      setCountdownSeconds(getRemainingOfferSeconds());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const countdownParts = [
    Math.floor(countdownSeconds / 86400),
    Math.floor((countdownSeconds % 86400) / 3600),
    Math.floor((countdownSeconds % 3600) / 60),
    countdownSeconds % 60,
  ].map((part) => String(part).padStart(2, "0"));

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (!Object.prototype.hasOwnProperty.call(form, name)) return;

    if (name === "phoneNumber") {
      const phoneRegex = /^\d{0,}$/;
      if (phoneRegex.test(value)) {
        setForm((prev) => ({ ...prev, [name]: value }));
        if (value.length > 0 && value.length < 9) {
          setPhoneError("Phone number must be at least 9 digits");
        } else {
          setPhoneError("");
        }
      } else {
        setPhoneError("Invalid phone number format");
      }
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.phoneNumber.length < 9) {
      setPhoneError("Phone number must be at least 9 digits");
      return;
    }

    setIsSubmitting(true);

    try {
      const hubspotResponse = await submitMainContactForm(
        form.fullName,
        form.email,
        form.phoneNumber,
        form.message
      );

      if (hubspotResponse) {
        setShowSuccess(true);
        setTimeout(() => {
          router.push("/thank-you");
        }, 1500);

        setTimeout(() => {
          setShowSuccess(false);
          setForm({ fullName: "", email: "", phoneNumber: "", message: "" });
        }, 3000);
      } else {
        console.error("HubSpot submission failed");
        alert("There was an error submitting your form. Please try again.");
      }
    } catch (error) {
      console.error("Form submission error:", error);
      alert("There was an error submitting your form. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isMounted || pathname === "/thank-you") return null;
  if (countdownSeconds <= 0) return null;

  return (
    <>
      <button type="button" className="christmas-offer-widget" onClick={() => setIsOpen(true)} aria-label="Open Christmas offer: 50 percent off" aria-haspopup="dialog">
        <span className="christmas-offer-lights" aria-hidden="true" />
        <span className="christmas-offer-badge"><strong>50%</strong><small>OFF</small></span>
        <img className="christmas-offer-hat" src="/brand-img/christmas-cap.png" alt="" aria-hidden="true" />
        <span className="christmas-offer-details">
          <strong>Christmas Offer</strong>
          <span className="christmas-offer-timer" aria-live="off">{countdownParts[0]}D : {countdownParts[1]}H : {countdownParts[2]}M : {countdownParts[3]}S</span>
        </span>
        <img className="christmas-offer-tree" src="/brand-img/crishtmis-img.png" alt="" aria-hidden="true" />
      </button>
      {isOpen && (
        <section className="hnlp-overlay" role="dialog" aria-modal="true" aria-labelledby="hnlp-title">
          <div className="hnlp-modal">
            <div className="hnlp-form-column">
              <div className="hnlp-content">
                <h2 id="hnlp-title">Got a Book in Mind? We’ve Got a Little <span className="hnlp-title-highlight">Christmas</span> Surprise for You!</h2>
                <p className="hnlp-copy">That book you’ve been thinking about writing might be closer than you think. Whether you’re starting with an idea or already have a few chapters written, you can enjoy <strong>50% OFF</strong> our book writing services this Christmas. Consider it our little holiday treat!</p>
                <div className="hnlp-countdown" role="timer" aria-live="off" aria-label="Limited time offer countdown">
                  <span className="hnlp-countdown-label">OFFER ENDS</span>
                  <div className="hnlp-countdown-digits">
                    {[["days", "Days"], ["hours", "Hours"], ["minutes", "Mins"], ["seconds", "Secs"]].map(([key, label], index) => (
                      <Fragment key={key}>
                        {index > 0 && <span className="hnlp-countdown-colon" aria-hidden="true">:</span>}
                        <span className="hnlp-countdown-unit"><strong>{countdownParts[["days", "hours", "minutes", "seconds"].indexOf(key)]}</strong><small>{label}</small></span>
                      </Fragment>
                    ))}
                  </div>
                </div>
                <form className="hnlp-form" onSubmit={handleSubmit}>
                  <label className="hnlp-field">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="4" /><path d="M3 22v-2a9 7 0 0 1 18 0v2Z" /></svg>
                    <input aria-label="Full Name" name="fullName" value={form.fullName} onChange={handleChange} placeholder="Full Name*" required />
                  </label>
                  <label className="hnlp-field">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="1" /><path d="m2 5 10 8L22 5" /></svg>
                    <input aria-label="Email Address" type="text" name="email" value={form.email} onChange={handleChange} placeholder="Email Address*" required />
                  </label>
                  <div className="hnlp-phone">
                    <input type="text" className="hnlp-phone-input" aria-label="Phone Number" name="phoneNumber" value={form.phoneNumber} onChange={handleChange} placeholder="Phone Number" required />
                    {phoneError && <p className="hnlp-error" role="alert">{phoneError}</p>}
                  </div>
                  <label className="hnlp-field hnlp-message">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5C9 2 5 2 2 4v17c3-2 7-2 10 0 3-2 7-2 10 0V4c-3-2-7-2-10 1Zm0 0v16" /></svg>
                    <textarea aria-label="Manuscript / Project Details" name="message" value={form.message} onChange={handleChange} placeholder="Manuscript / Project Details*" rows={3} required />
                  </label>
                  <button className="hnlp-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? "Submitting..." : "CLAIM MY 50% DISCOUNT"} <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 5 7 7-7 7M3 12h13" /></svg></button>
                  {showSuccess && (
                    <div className="hnlp-success" role="status" aria-live="polite"><strong>Thank you!</strong> Your request has been submitted successfully.</div>
                  )}
                </form>
              </div>
            </div>
            <div className="hnlp-art"><img src="/images/CHRISTMAS-POPUP.jpg" width="468" height="666" alt="Christmas special: get 50% off book writing services" fetchPriority="high" /></div>
            <button type="button" className="hnlp-close" onClick={() => setIsOpen(false)} aria-label="Close popup"><span /><span /></button>
          </div>
          <button type="button" className="hnlp-mobile-close" onClick={() => setIsOpen(false)} aria-label="Close popup">&times;</button>
        </section>
      )}
      <style jsx>{`
        .christmas-offer-widget { position: fixed; bottom: 18px; left: 15px; z-index: 1000; display: flex; align-items: center; gap: 12px; width: 310px; max-width: calc(100vw - 30px); height: 82px; padding: 12px 78px 10px 12px; border: 1px solid #c9b86e; border-radius: 16px; background: linear-gradient(110deg, #244c3b, #103a2f); box-shadow: inset 0 0 0 4px #ffffff12, 0 6px 24px #0006; text-align: left; cursor: pointer; }
        .christmas-offer-widget:hover { filter: brightness(1.1); }
        .christmas-offer-widget:focus-visible { outline: 3px solid #ffe18a; outline-offset: 5px; }
        .christmas-offer-lights { position: absolute; top: 5px; left: 54px; right: 16px; height: 3px; background: repeating-linear-gradient(90deg, transparent 0 16px, #f9c967 16px 19px, transparent 19px 32px, #ed8167 32px 35px); filter: drop-shadow(0 0 3px #ffe18a); }
        .christmas-offer-badge { flex: 0 0 54px; height: 54px; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 1px solid #ffdbbc; border-radius: 9px; background: linear-gradient(140deg, #c52336, #9b1325); color: #fff; }
        .christmas-offer-badge strong { font: 800 23px/1.1 Arial, sans-serif; }
        .christmas-offer-badge small { margin-top: 3px; font: 800 12px/1 Arial, sans-serif; }
        .christmas-offer-hat { position: absolute; left: -4px; top: -15px; width: 49px; height: auto; pointer-events: none; }
        .christmas-offer-details { display: flex; flex-direction: column; gap: 8px; white-space: nowrap; }
        .christmas-offer-details > strong { color: #ffe18a; font: 700 14px/1.2 Arial, sans-serif; }
        .christmas-offer-timer { color: #fff; font: 700 13px/1.2 monospace; font-variant-numeric: tabular-nums; }
        .christmas-offer-tree { position: absolute; right: 5px; bottom: 6px; width: 73px; height: 104px; object-fit: contain; pointer-events: none; }
        @media (max-width: 380px) { .christmas-offer-widget { bottom: 12px; left: 10px; transform: scale(.9); transform-origin: bottom left; } }
        .hnlp-overlay { position: fixed; inset: 0; z-index: 2147483647; display: flex; align-items: center; justify-content: center; padding: 24px; overflow-y: auto; background: rgba(7, 16, 29, .72); backdrop-filter: blur(7px); }
        .hnlp-modal { position: relative; isolation: isolate; container-type: inline-size; display: grid; grid-template-columns: 1.1fr 1fr; width: min(1100px, 100%); margin: auto; border-radius: 24px; background: #dcfff2; box-shadow: 0 22px 70px #07101d66; }
        .hnlp-form-column { min-width: 0; padding: 28px; background: #fff; border-radius: 24px 0 0 24px; }
        .hnlp-art { display: flex; align-items: center; min-width: 0; overflow: hidden; border-radius: 0 24px 24px 0; }
        .hnlp-art img { display: block; width: 100%; height: auto; }
        .hnlp-countdown { position: relative; margin: 0 0 20px; padding: 12px; border-radius: 10px; background: #f1f3f5; text-align: center; color: #000000; }
        .hnlp-countdown-label { display: block; margin-bottom: .35cqw; font: 700 .8cqw/1.2 Arial, sans-serif; letter-spacing: .12em; }
        .hnlp-countdown-digits { display: flex; align-items: center; justify-content: center; gap: .6cqw; }
        .hnlp-countdown-unit { display: flex; flex-direction: column; align-items: center; min-width: 3.5cqw; padding: .3cqw .5cqw; border: 1px solid #299081; border-radius: .5cqw; background: #ffffff; box-shadow: 0 2px 6px #0f113d22; }
        .hnlp-countdown-unit strong { color: #000000; font: 700 1.8cqw/1.05 'Courier New', monospace; font-variant-numeric: tabular-nums; }
        .hnlp-countdown-unit small { margin-top: .15cqw; color: #000000; font: 700 .6cqw/1.2 Arial, sans-serif; text-transform: uppercase; letter-spacing: .06em; }
        .hnlp-countdown-colon { font: 700 1.7cqw/1 monospace; }
        .hnlp-content { position: relative; color: #172033; text-align: center; }
        .hnlp-content h2 { margin: 0 0 1cqw; font: 400 2.5cqw/1.12 Georgia, 'Times New Roman', serif; letter-spacing: -.03cqw; color: #172033; text-wrap: balance; }
        .hnlp-title-highlight { padding: 0 .15em; border-radius: .12em; background: linear-gradient(115deg, #299081, #1a8273 40%, #147d6e 85%); color: #ffffff; white-space: nowrap; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
        .hnlp-copy { margin: 0 0 1.3cqw; color: #172033; font: 400 1.1cqw/1.5 Arial, sans-serif; }
        .hnlp-copy strong { display: inline-block; padding: 2px 6px; border-radius: 4px; background: #ffe18a; color: #10163d; font-weight: 800; animation: hnlp-discount-blink 1.2s ease-in-out infinite; }
        @keyframes hnlp-discount-blink {
          0%, 100% { background: #ffe18a; color: #10163d; box-shadow: 0 0 0 transparent; }
          50% { background: #ffffff; color: #126b60; box-shadow: 0 0 10px #ffe18a99; }
        }
        @media (prefers-reduced-motion: reduce) {
          .hnlp-copy strong { animation: none; }
        }
        .hnlp-form { display: flex; flex-direction: column; gap: .85cqw; }
        .hnlp-field { display: flex; align-items: center; gap: 1.5cqw; width: 100%; height: 3.9cqw; margin: 0; padding: 0 1.75cqw; border: 1px solid #fff; border-radius: 1cqw; background: linear-gradient(115deg, #f7f7f7, #f4f4f4); box-shadow: 0 5px 10px #0f113d18; box-sizing: border-box; }
        .hnlp-field svg { flex: 0 0 2.2cqw; width: 2.2cqw; height: 2.2cqw; fill: none; stroke: #585858; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
        .hnlp-field input, .hnlp-field textarea { width: 100%; min-width: 0; height: 100%; padding: 0; border: 0; outline: 0; border-radius: 0; background: transparent; color: #444; font: 400 1.55cqw/1.4 Arial, sans-serif; box-shadow: none; }
        .hnlp-field input::placeholder, .hnlp-field textarea::placeholder { font-size: 1.2cqw; opacity: 1; color: #555; }
        .hnlp-field:focus-within, .hnlp-phone:focus-within { outline: 3px solid #63b5a7; outline-offset: 2px; }
        .hnlp-message { height: 10cqw; padding-top: 1cqw; padding-bottom: .5cqw; align-items: flex-start; }
        .hnlp-message textarea { resize: vertical; min-height: 100%; max-height: 10cqw; }
        .hnlp-phone { position: relative; border-radius: 1cqw; }
        .hnlp-phone-input { box-sizing: border-box; width: 100%; height: 3.9cqw; padding: 0 1.75cqw; border: 1px solid #fff; border-radius: 1cqw; background: #f5f5f5; color: #444; font: 400 1.2cqw Arial, sans-serif; }
        .hnlp-error { position: absolute; z-index: 2; top: 100%; left: 0; margin: 0; padding: 3px 7px; border-radius: 4px; background: #fff1e7; color: #9b1b0e; font: 12px/1.3 Arial, sans-serif; }
        .hnlp-submit { display: flex; justify-content: center; align-items: center; gap: .65cqw; margin: .35cqw -.35cqw 0; min-height: 4.7cqw; border: .13cqw solid #63b5a7; border-radius: 1.35cqw; background: linear-gradient(115deg, #299081, #1a8273 40%, #147d6e 85%); box-shadow: inset 0 2px 2px #59ac9d, 0 7px 14px #07101d44; color: #ffffff; font: 700 2.08cqw/1 Arial, sans-serif; cursor: pointer; }
        .hnlp-submit svg { flex: 0 0 auto; width: 1em; height: 1em; fill: none; stroke: currentColor; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
        .hnlp-submit:hover { filter: brightness(1.06); }
        .hnlp-submit:disabled { opacity: .65; cursor: wait; }
        .hnlp-success { position: static; margin-top: 4px; padding: 12px; border: 1px solid #63b5a7; border-radius: 8px; background: #edf7f4; color: #0f113d; font: 14px/1.4 Arial, sans-serif; box-shadow: 0 4px 18px #0f113d44; }
        .hnlp-close { position: absolute; right: -.1%; top: -1.2%; z-index: 5; width: 40px; height: 40px; border: 0; border-radius: 50%; background: #fff; box-shadow: 0 3px 7px #0f113d33; cursor: pointer; }
        .hnlp-close span { position: absolute; left: 27%; top: 48%; width: 46%; height: 2px; border-radius: 2px; background: #121212; transform: rotate(45deg); }
        .hnlp-close span:last-child { transform: rotate(-45deg); }
        .hnlp-mobile-close { display: none; }
        button:focus-visible { outline: 3px solid #63b5a7; outline-offset: 4px; }
        @media (max-width: 700px) {
          .hnlp-phone-input { height: 54px; padding: 0 14px; border-radius: 10px; font-size: 16px; }
          .hnlp-overlay { padding: 16px 12px; align-items: flex-start; }
          .hnlp-modal { width: min(460px, 100%); grid-template-columns: 1fr; border-radius: 22px; overflow: hidden; }
          .hnlp-form-column { padding: 28px 20px 24px; border-radius: 0; }
          .hnlp-art { border-radius: 0; }
          .hnlp-countdown-label { font-size: 10px; margin-bottom: 5px; }
          .hnlp-countdown-digits { gap: 6px; }
          .hnlp-countdown-unit { min-width: 42px; padding: 4px 7px; border-radius: 5px; }
          .hnlp-countdown-unit strong { font-size: 22px; }
          .hnlp-countdown-unit small { font-size: 8px; }
          .hnlp-countdown-colon { font-size: 18px; }
          .hnlp-content h2 { margin-bottom: 16px; font-size: 8.8cqw; letter-spacing: -.1cqw; }
          .hnlp-copy { margin-bottom: 22px; font-size: 3.8cqw; }
          .hnlp-form { gap: 12px; }
          .hnlp-field { height: 54px; padding: 0 14px; gap: 12px; border-radius: 10px; }
          .hnlp-field svg { flex-basis: 24px; width: 24px; height: 24px; }
          .hnlp-field input, .hnlp-field textarea { font-size: 16px; }
          .hnlp-message { height: 150px; padding-top: 14px; padding-bottom: 8px; }
          .hnlp-message textarea { max-height: 180px; }
          .hnlp-submit { margin: 4px 0 0; min-height: 57px; gap: 7px; border-width: 1px; border-radius: 13px; font-size: 4.25cqw; }
          .hnlp-leaves { display: none; }
          .hnlp-close { display: none; }
          .hnlp-mobile-close { display: block; position: fixed; z-index: 6; right: max(18px, calc((100vw - 460px) / 2 + 8px)); top: 16px; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: #fff; color: #111; font: 36px/1 Arial, sans-serif; box-shadow: 0 3px 7px #0f113d33; cursor: pointer; }
        }
      `}</style>
    </>
  );
}
