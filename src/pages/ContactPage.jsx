import axios from 'axios';
import Swal from 'sweetalert2';
import { ArrowUpRight, Mail } from 'lucide-react';
import { useRef, useState } from 'react';
import { PageIntro } from '../components/PageIntro.jsx';
import { SubmitButton } from '../components/ui/Button.jsx';
import { Seo } from '../components/ui/Seo.jsx';
import { usePortfolio } from '../services/usePortfolio.js';
import { safeHttpsUrl } from '../services/safeUrls.js';

const blankForm = { name: '', email: '', message: '' };
const swalClasses = {
  popup: 'ajinot-swal-popup',
  title: 'ajinot-swal-title',
  htmlContainer: 'ajinot-swal-body',
  confirmButton: 'ajinot-swal-confirm',
};

export default function ContactPage() {
  const { portfolio } = usePortfolio();
  const socials = (portfolio.about.socials || []).map((social) => ({ ...social, url: safeHttpsUrl(social.url) })).filter((social) => social.url);
  const [values, setValues] = useState(blankForm);
  const [errors, setErrors] = useState({});
  const [submitState, setSubmitState] = useState('default');
  const inFlight = useRef(false);
  const contactEmail = import.meta.env.VITE_CONTACT_EMAIL || '';
  const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT || '';

  const update = (event) => {
    setValues({ ...values, [event.target.name]: event.target.value });
    if (errors[event.target.name]) setErrors({ ...errors, [event.target.name]: '' });
    if (submitState === 'error') setSubmitState('default');
  };

  const validate = () => {
    const nextErrors = {};
    if (!values.name.trim()) nextErrors.name = 'Please enter your name.';
    if (!values.email.trim()) nextErrors.email = 'Please enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) nextErrors.email = 'Enter a valid email address.';
    if (!values.message.trim()) nextErrors.message = 'Please add a short message.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (inFlight.current || !validate()) return;
    inFlight.current = true;
    setSubmitState('sending');
    if (!endpoint) {
      setSubmitState('error');
      inFlight.current = false;
      await Swal.fire({
        icon: 'info',
        title: 'Contact is not connected yet',
        text: 'The form is ready, but VITE_CONTACT_ENDPOINT has not been configured. Your message was not sent.',
        confirmButtonText: 'Understood',
        customClass: swalClasses,
        buttonsStyling: false,
      });
      return;
    }
    try {
      await axios.post(endpoint, values);
      setValues(blankForm);
      setErrors({});
      setSubmitState('sent');
      await Swal.fire({ icon: 'success', title: 'Message sent', text: 'Thanks for getting in touch.', confirmButtonText: 'Close', customClass: swalClasses, buttonsStyling: false });
    } catch {
      setSubmitState('error');
      await Swal.fire({ icon: 'error', title: 'Message not sent', text: 'The request could not be delivered. Please try again later.', confirmButtonText: 'Close', customClass: swalClasses, buttonsStyling: false });
    } finally {
      inFlight.current = false;
    }
  };

  return (
    <main id="top">
      <Seo title="Contact Me" description="Get in touch with Steven / Ajinot about photography and visual design." />
      <PageIntro index="04" label="CONTACT ME" title={<>Let’s talk<span className="accent-dot">.</span></>} lede="For photography, event coverage, and visual design inquiries." />
      <section className="content-wrap contact-layout" data-aos="fade-up">
        <form className="contact-form" onSubmit={submit} noValidate>
          <div className="contact-form-heading"><span className="eyebrow">01 / SEND A MESSAGE</span><span className="eyebrow">ALL FIELDS REQUIRED</span></div>
          <label className={`field ${errors.name ? 'field-error' : ''}`}><span>Name</span><input autoComplete="name" name="name" value={values.name} onChange={update} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'name-error' : undefined} placeholder="Your name" />{errors.name && <small id="name-error" className="field-message">{errors.name}</small>}</label>
          <label className={`field ${errors.email ? 'field-error' : ''}`}><span>Email</span><input autoComplete="email" type="email" name="email" value={values.email} onChange={update} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} placeholder="you@example.com" />{errors.email && <small id="email-error" className="field-message">{errors.email}</small>}</label>
          <label className={`field field-message-area ${errors.message ? 'field-error' : ''}`}><span>Message</span><textarea name="message" value={values.message} onChange={update} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'message-error' : undefined} placeholder="What would you like to discuss?" rows="4" />{errors.message && <small id="message-error" className="field-message">{errors.message}</small>}</label>
          <SubmitButton state={submitState} />
          <p className="form-note" role="status">{submitState === 'error' ? 'The message was not sent. Check the contact endpoint configuration.' : submitState === 'sent' ? 'Your message was sent.' : 'Form delivery requires an owner configured endpoint.'}</p>
        </form>
        <aside className="contact-channels">
          <div className="contact-form-heading"><span className="eyebrow">02 / DIRECT & SOCIAL</span><span className="eyebrow">OPEN CHANNELS</span></div>
          {contactEmail && <a className="contact-channel" href={`mailto:${contactEmail}`}><span className="channel-icon"><Mail size={18} /></span><span><small>EMAIL</small><strong>{contactEmail}</strong></span><ArrowUpRight size={16} /></a>}
          {socials.map((social) => <a className="contact-channel" href={social.url} key={social.name} target="_blank" rel="noopener noreferrer"><span className="channel-icon">{social.name === 'Instagram' ? <span aria-hidden="true">◎</span> : <ArrowUpRight size={18} />}</span><span><small>{social.label || social.name}</small><strong>{social.handle || social.name}</strong></span><ArrowUpRight size={16} /></a>)}
          {!contactEmail && !socials.length && <div className="channel-empty"><span className="channel-icon"><Mail size={18} /></span><p className="type-body">A direct contact channel will appear here when it is added to the profile.</p></div>}
          <p className="contact-side-note">The message form requires a delivery endpoint. Instagram is available for direct contact.</p>
        </aside>
      </section>
    </main>
  );
}
